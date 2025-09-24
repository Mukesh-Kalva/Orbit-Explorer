import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GUI } from 'dat.gui';
import { createPlanet } from './planets.js';

// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 40, 100);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Lights
const sunLight = new THREE.PointLight(0xffffff, 3, 1000);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x000000, 0.3);
scene.add(hemiLight);

// Sun
const sunTexture = new THREE.TextureLoader().load('/textures/sun.jpg');
const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture });
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

// Starfield
const starGeometry = new THREE.SphereGeometry(500, 64, 64);
const starMaterial = new THREE.MeshBasicMaterial({
  map: new THREE.TextureLoader().load('/textures/stars.jpg'),
  side: THREE.BackSide
});
const starMesh = new THREE.Mesh(starGeometry, starMaterial);
scene.add(starMesh);

// Planets
const planets = [
  createPlanet(0.8, 8, 0.04, 'mercury.jpg'),
  createPlanet(1.2, 12, 0.03, 'venus.jpg'),
  createPlanet(2, 16, 0.02, 'earth.jpg'),
  createPlanet(0.5, 3, 0.08, 'moon.jpg'),
  createPlanet(1.5, 22, 0.015, 'mars.jpg'),
  createPlanet(3.5, 30, 0.008, 'jupiter.jpg'),
  createPlanet(3, 38, 0.007, 'saturn.jpg', { ringTexture: 'saturn_ring.png', ringInnerRadius: 3.5, ringOuterRadius: 5 }),
  createPlanet(2.5, 44, 0.005, 'uranus.jpg'),
  createPlanet(2.3, 50, 0.004, 'neptune.jpg')
];

// Add planets to scene
planets.forEach(p => scene.add(p.mesh));

// Optional: Planet labels
const labels = [];
const loader = new THREE.TextureLoader();
planets.forEach((p, i) => {
  const nameList = ['Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune'];
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  const context = canvas.getContext('2d');
  context.fillStyle = 'white';
  context.font = '20px Arial';
  context.fillText(nameList[i], 0, 20);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(5, 1.5, 1);
  p.mesh.add(sprite);
  labels.push(sprite);
});

// Controls
const controls = new OrbitControls(camera, renderer.domElement);

// GUI
const gui = new GUI();
const folderPlanets = gui.addFolder('Planets');
planets.forEach((p, i) => {
  const planetName = ['Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune'][i];
  folderPlanets.add(p.mesh, 'visible').name(planetName);
});
folderPlanets.open();

const settings = { speedMultiplier: 1 };
gui.add(settings, 'speedMultiplier', 0, 5, 0.01).name('Orbit Speed');

// Animation
let moonAngle = 0;
function animate() {
  requestAnimationFrame(animate);

  planets.forEach((p, i) => {
    if (i === 3) return; // skip moon
    p.angle += p.speed * settings.speedMultiplier;
    p.mesh.position.x = Math.cos(p.angle) * p.distance;
    p.mesh.position.z = Math.sin(p.angle) * p.distance;
  });

  // Moon orbit
  const earth = planets[2].mesh;
  const moon = planets[3].mesh;
  moonAngle += 0.05 * settings.speedMultiplier;
  moon.position.x = earth.position.x + Math.cos(moonAngle) * 3;
  moon.position.z = earth.position.z + Math.sin(moonAngle) * 3;
  moon.position.y = 0;

  controls.update();
  renderer.render(scene, camera);
}
animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
