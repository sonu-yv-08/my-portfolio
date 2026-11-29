import * as THREE from 'three';

const canvas = document.getElementById('warp-canvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x08090c, 0.022);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 18;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const ringGroup = new THREE.Group();
scene.add(ringGroup);

const rings = [];
const ringCount = 16;

for (let i = 0; i < ringCount; i++) {
  const geo = new THREE.RingGeometry(6.5, 6.56, 6);
  const mat = new THREE.MeshBasicMaterial({
    color: i % 3 === 0 ? 0xeab308 : 0x272a34,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.position.z = -i * 6;
  ring.rotation.z = i * 0.25;
  ringGroup.add(ring);
  rings.push(ring);
}

const starCount = 1400;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPositions[i * 3] = (Math.random() - 0.5) * 65;
  starPositions[i * 3 + 1] = (Math.random() - 0.5) * 65;
  starPositions[i * 3 + 2] = -Math.random() * 100;
}

const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

const starMat = new THREE.PointsMaterial({
  color: 0xeab308,
  size: 0.14,
  transparent: true,
  opacity: 0.65
});

const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

let targetX = 0;
let targetY = 0;
let lastScroll = window.scrollY;
let scrollVelocity = 0;

window.addEventListener('pointermove', (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetY = (e.clientY / window.innerHeight - 0.5) * 2;
});

window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;
  scrollVelocity = Math.min(Math.abs(currentScroll - lastScroll) * 0.02, 1.4);
  lastScroll = currentScroll;
});

const cards = document.querySelectorAll('.spotlight-card');
cards.forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

function animate() {
  requestAnimationFrame(animate);

  const speed = 0.08 + scrollVelocity;
  scrollVelocity *= 0.92;

  rings.forEach((ring) => {
    ring.position.z += speed;
    ring.rotation.z += 0.002;
    if (ring.position.z > 14) {
      ring.position.z = -((ringCount - 1) * 6) + 14;
    }
  });

  const pos = starGeo.attributes.position.array;
  for (let i = 0; i < starCount; i++) {
    pos[i * 3 + 2] += speed * 1.8;
    if (pos[i * 3 + 2] > 18) {
      pos[i * 3 + 2] = -82;
    }
  }
  starGeo.attributes.position.needsUpdate = true;

  camera.position.x += (targetX * 2.2 - camera.position.x) * 0.05;
  camera.position.y += (-targetY * 1.6 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, -25);

  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});