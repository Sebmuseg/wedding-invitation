import * as THREE from 'three';
import { gsap } from 'gsap';
import './style.css';

const canvas = document.querySelector('.atmosphere');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;

try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 8;
  const count = window.innerWidth < 700 ? 360 : 850;
  const positions = new Float32Array(count * 3);
  const drifts = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 13;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    drifts[i] = Math.random() * Math.PI * 2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x9b806d, size: 0.018, transparent: true, opacity: 0.52, sizeAttenuation: true });
  const dust = new THREE.Points(geometry, material);
  scene.add(dust);
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (event) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.16;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 0.12;
  }, { passive: true });
  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', resize, { passive: true });
  let frame = 0;
  const render = () => {
    frame += 1;
    if (!reducedMotion) {
      dust.rotation.y += 0.00035;
      dust.rotation.x += 0.00012;
      dust.position.x += (pointer.x - dust.position.x) * 0.012;
      dust.position.y += (-pointer.y - dust.position.y) * 0.012;
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < count; i++) pos[i * 3 + 1] += Math.sin(frame * 0.003 + drifts[i]) * 0.00012;
      geometry.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  render();
} catch (error) {
  canvas.hidden = true;
  console.info('WebGL unavailable; showing the graceful static design.', error);
}

if (!reducedMotion) {
  gsap.from('.reveal', { y: 22, opacity: 0, duration: 1.15, stagger: 0.11, ease: 'power2.out', delay: 0.15 });
}

document.querySelector('#year').textContent = new Date().getFullYear();
const button = document.querySelector('#open-invite');
button.addEventListener('click', () => {
  const details = document.querySelector('#details');
  button.setAttribute('aria-expanded', 'true');
  details.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
});
