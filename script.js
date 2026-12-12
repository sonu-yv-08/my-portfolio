import * as THREE from 'three';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mobile Navigation Drawer */
const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');

if (menuToggle && primaryNav) {
  const closeMenu = () => {
    primaryNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = primaryNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (!primaryNav.contains(e.target) && !menuToggle.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      closeMenu();
    }
  });
}

/* Rotating Kinetic Role Type */
const rotatorEl = document.getElementById('rotator-word');
const roles = [
  'ONCAMPUSFOOD LIVE',
  '10-MIN HOSTEL DELIVERY',
  'FULL-STACK WEB APPS',
  'GEMINI AI ASSISTANTS',
  'KOTLIN ANDROID TOOLS'
];

if (rotatorEl && !prefersReducedMotion) {
  let roleIndex = 0;
  setInterval(() => {
    rotatorEl.classList.add('is-swapping');
    setTimeout(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      rotatorEl.textContent = roles[roleIndex];
      rotatorEl.classList.remove('is-swapping');
    }, 220);
  }, 2600);
}

/* Subtle Hero Title Drift on Pointer Move (Desktop) */
const displayTitle = document.querySelector('.display-title');
if (displayTitle && !prefersReducedMotion) {
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    displayTitle.style.setProperty('--drift-x', normX.toFixed(3));
  }, { passive: true });
}

/* Scroll Reveal for Kinetic Items */
const kineticItems = document.querySelectorAll('.kinetic-item');
if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  kineticItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );
  kineticItems.forEach((el) => observer.observe(el));
}

/* Card Spotlight Hover & Subtle 3D Tilt */
const cards = document.querySelectorAll('.spotlight-card');
cards.forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);

    if (card.classList.contains('tilt-card') && !prefersReducedMotion) {
      const rotateY = ((x / rect.width) - 0.5) * 8;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    }
  }, { passive: true });

  card.addEventListener('pointerleave', () => {
    if (card.classList.contains('tilt-card')) {
      card.style.transform = '';
    }
  });
});

/* Three.js Background Tunnel */
const canvas = document.getElementById('warp-canvas');

if (canvas) {
  const isMobile = window.innerWidth < 768;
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
    antialias: !isMobile,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

  const ringGroup = new THREE.Group();
  scene.add(ringGroup);

  const rings = [];
  const ringCount = isMobile ? 12 : 16;
  const ringSpacing = 6;
  const wrapThresholdZ = 14;

  const sharedRingGeo = new THREE.RingGeometry(6.5, 6.56, 6);
  const accentRingMat = new THREE.MeshBasicMaterial({
    color: 0xeab308,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42
  });
  const baseRingMat = new THREE.MeshBasicMaterial({
    color: 0x272a34,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.42
  });

  for (let i = 0; i < ringCount; i++) {
    const ring = new THREE.Mesh(
      sharedRingGeo,
      i % 3 === 0 ? accentRingMat : baseRingMat
    );
    ring.position.z = -i * ringSpacing;
    ring.rotation.z = i * 0.25;
    ringGroup.add(ring);
    rings.push(ring);
  }

  const starCount = isMobile ? 700 : 1400;
  const starDepth = 100;
  const starMaxZ = 18;
  const starPositions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 65;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 65;
    starPositions[i * 3 + 2] = starMaxZ - Math.random() * starDepth;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

  const starMat = new THREE.PointsMaterial({
    color: 0xeab308,
    size: isMobile ? 0.17 : 0.14,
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
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    scrollVelocity = Math.min(Math.abs(currentScroll - lastScroll) * 0.02, 1.4);
    lastScroll = currentScroll;
  }, { passive: true });

  function animate() {
    requestAnimationFrame(animate);

    if (document.hidden) return;

    const baseSpeed = prefersReducedMotion ? 0.015 : 0.08;
    const speed = baseSpeed + (prefersReducedMotion ? 0 : scrollVelocity);
    scrollVelocity *= 0.92;

    for (let i = 0; i < rings.length; i++) {
      const ring = rings[i];
      ring.position.z += speed;
      ring.rotation.z += prefersReducedMotion ? 0.0005 : 0.002;
      if (ring.position.z > wrapThresholdZ) {
        ring.position.z -= ringCount * ringSpacing;
      }
    }

    const pos = starGeo.attributes.position.array;
    for (let i = 0; i < starCount; i++) {
      pos[i * 3 + 2] += speed * 1.8;
      if (pos[i * 3 + 2] > starMaxZ) {
        pos[i * 3 + 2] -= starDepth;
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
    const mobileView = window.innerWidth < 768;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileView ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}