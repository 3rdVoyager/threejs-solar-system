import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color("#000000");

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 10, 50);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.display = "block";
renderer.shadowMap.enabled = true;

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.update();

document.body.replaceChildren(renderer.domElement);
renderer.render(scene, camera);

window.addEventListener("resize", () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.render(scene, camera);
});

// Configuration
const planetSize = 0.25;
const moonSize = 0.25;
const sunSize = 109 / 50;
const planetOrbitDistance = 8;
const moonOrbitDistance = 200;
const orbitSpeed = Math.PI / 16;
const planetData = {
  mercury: {
    size: 0.383,
    orbit: 0.387,
    speed: 1.59,
    color: "#808080",
    roughness: 0.75,
  },
  venus: {
    size: 0.949,
    orbit: 0.723,
    speed: 1.18,
    color: "#FFA500",
    roughness: 0.75,
  },
  earth: {
    size: 1,
    orbit: 1,
    speed: 1,
    color: "#0088ff",
    roughness: 0.75,
    moons: [
      {
        name: "luna",
        size: 0.273,
        orbit: 0.00257,
        speed: 0.0343,
        color: "#FFFFFF",
        roughness: 0.75,
      },
    ],
  },
  mars: {
    size: 1.52,
    orbit: 1.52,
    speed: 0.808,
    color: "#FF1500",
    roughness: 0.75,
  },
  jupiter: {
    size: 11.21,
    orbit: 5.2,
    speed: 0.439,
    color: "#FFA500",
    roughness: 0.75,
  },
  saturn: {
    size: 9.45,
    orbit: 9.58,
    speed: 0.34,
    color: "#FFFF00",
    roughness: 0.75,
  },
  uranus: {
    size: 4.01,
    orbit: 19.22,
    speed: 0.28,
    color: "#00FFFF",
    roughness: 0.75,
  },
  neptune: {
    size: 3.88,
    orbit: 30.07,
    speed: 0.23,
    color: "#0000FF",
    roughness: 0.75,
  },
};

// Starfield
const starCount = 1000;
const positions = new Float32Array(starCount * 3);
const minStarDistance = 250;
const maxStarDistance = 500;

for (let i = 0; i < starCount; i++) {
  const i3 = i * 3;
  let x, y, z, distance;

  do {
    x = (Math.random() * 2 - 1) * maxStarDistance;
    y = (Math.random() * 2 - 1) * maxStarDistance;
    z = (Math.random() * 2 - 1) * maxStarDistance;
    distance = Math.hypot(x, y, z);
  } while (distance < minStarDistance || distance > maxStarDistance);

  positions[i3] = x;
  positions[i3 + 1] = y;
  positions[i3 + 2] = z;
}

const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const starMaterial = new THREE.PointsMaterial({
  color: "#BDBDBD",
  size: 1.25,
  sizeAttenuation: false,
});

const starfield = new THREE.Points(starGeometry, starMaterial);
scene.add(starfield);

// Objects
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(sunSize, 100, 100),
  new THREE.MeshBasicMaterial({ color: "#FFEA00" }),
);
sun.position.set(0, 0, 0);
scene.add(sun);

const asteroidBelt = new THREE.Mesh(
  new THREE.RingGeometry(
    2.1 * planetOrbitDistance,
    3.3 * planetOrbitDistance,
    32,
    0,
    Math.PI * 2,
  ),
  new THREE.MeshBasicMaterial({ color: "#303030", side: THREE.DoubleSide }),
);
asteroidBelt.position.set(0, 0, 0);
asteroidBelt.rotation.x = Math.PI / 2;
scene.add(asteroidBelt);

const planetOrbits = new THREE.Group();
for (const planet in planetData) {
  const planetMesh = new THREE.Mesh(
    new THREE.SphereGeometry(planetData[planet].size * planetSize, 32, 24),
    new THREE.MeshStandardMaterial({
      color: planetData[planet].color,
      roughness: planetData[planet].roughness,
    }),
  );
  planetMesh.castShadow = true;
  // planetMesh.receiveShadow = true;
  const planetOrbit = new THREE.Group();
  planetOrbit.name = planet;

  // Moons
  if (planetData[planet].moons) {
    for (const moon of planetData[planet].moons) {
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(moon.size * moonSize, 32, 24),
        new THREE.MeshStandardMaterial({
          color: moon.color,
          roughness: moon.roughness,
        }),
      );
      const moonOrbit = new THREE.Group();
      moonOrbit.position.set(planetData[planet].orbit * planetOrbitDistance, 0, 0);
      planetOrbit.add(moonOrbit);

      moonOrbit.name = moon.name;
      moonOrbit.add(moonMesh);
      moonMesh.position.set(moon.orbit * moonOrbitDistance, 0, 0);
    }
  }

  planetOrbit.add(planetMesh);
  planetOrbits.add(planetOrbit);
  planetMesh.position.set(planetData[planet].orbit * planetOrbitDistance, 0, 0);
}

scene.add(planetOrbits);

// Lights
const pointLight = new THREE.PointLight("#ffffff", 200, 0, 0.5);
pointLight.position.set(0, 0, 0);
pointLight.castShadow = true;
scene.add(pointLight);

const ambientLight = new THREE.AmbientLight("#ffffff", 0.1);
scene.add(ambientLight);

// Animation
const startTime = performance.now();

function animate(now) {
  const elapsedSeconds = (now - startTime) / 1000;

  planetOrbits.children.forEach((planetOrbit) => {
    planetOrbit.rotation.y =
      orbitSpeed * elapsedSeconds * planetData[planetOrbit.name].speed;
  });

  controls.update();

  renderer.render(scene, camera);

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
