import * as THREE from 'three';
import { gsap } from 'gsap';
import './style.css';

/* The garden is a tiny, repeatable ecosystem: a branching grammar for stems,
   paired phyllotactic leaves, terminal blooms, and pollinators on slow orbits. */
const canvas = document.querySelector('.atmosphere');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const palette = {
  stems: [0x526548, 0x68764d, 0x7d8151],
  leaves: [0x64734e, 0x85905c, 0x9b9a65],
  petals: [0xc65e4d, 0xe19568, 0xd8ad56, 0xa95348, 0xe7bd76],
  pollen: 0xe8c973,
};
let renderer;
let garden;
let insects;
const pointer = { x: 0, y: 0 };
const fullScale = new THREE.Vector3(1, 1, 1);
const seeded = (seed) => () => {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const random = seeded(4261988);

function makeLeaf(length, color) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(length * 0.19, length * 0.23, length * 0.76, length * 0.25, length, 0);
  shape.bezierCurveTo(length * 0.72, -length * 0.18, length * 0.2, -length * 0.13, 0, 0);
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 8), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.93 }));
  mesh.userData.swing = (random() - 0.5) * 0.06;
  return mesh;
}

function addFlower(group, x, y, size, color, phase) {
  const bloom = new THREE.Group();
  bloom.position.set(x, y, 0.05);
  const petalMaterial = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(size * 0.33, size * 0.12, size * 0.38, size * 0.62, 0, size * 0.76);
  petalShape.bezierCurveTo(-size * 0.35, size * 0.57, -size * 0.27, size * 0.14, 0, 0);
  const petalGeometry = new THREE.ShapeGeometry(petalShape, 8);
  const petals = 5 + Math.floor(random() * 3);
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2 + phase;
    const petal = new THREE.Mesh(petalGeometry, petalMaterial);
    petal.rotation.z = angle;
    petal.position.set(Math.cos(angle) * size * 0.2, Math.sin(angle) * size * 0.2, 0);
    bloom.add(petal);
  }
  const center = new THREE.Mesh(new THREE.CircleGeometry(size * 0.16, 12), new THREE.MeshBasicMaterial({ color: palette.pollen }));
  center.position.z = 0.02;
  bloom.add(center);
  bloom.scale.setScalar(0.001);
  bloom.userData.bloom = true;
  bloom.userData.delay = random() * 1.6;
  group.add(bloom);
}

function growStem(group, x, y, angle, length, depth, width, side) {
  const bend = (random() - 0.5) * length * 0.24;
  const end = new THREE.Vector3(x + Math.cos(angle) * length + bend, y + Math.sin(angle) * length, 0);
  const mid = new THREE.Vector3(x + Math.cos(angle) * length * 0.52 + bend * 0.35, y + Math.sin(angle) * length * 0.52, 0);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y, 0), mid, end);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, width, 4, false), new THREE.MeshBasicMaterial({ color: palette.stems[Math.floor(random() * palette.stems.length)] }));
  group.add(stem);

  const leavesOnStem = depth > 1 ? 2 : 1;
  for (let i = 0; i < leavesOnStem; i++) {
    const t = 0.38 + i * 0.25 + random() * 0.07;
    const point = curve.getPoint(t);
    const tangent = Math.atan2(curve.getTangent(t).y, curve.getTangent(t).x);
    const leafSize = length * (0.18 + random() * 0.08);
    for (const flip of [-1, 1]) {
      const leaf = makeLeaf(leafSize, palette.leaves[Math.floor(random() * palette.leaves.length)]);
      leaf.position.set(point.x, point.y, 0.015);
      leaf.rotation.z = tangent + flip * (0.78 + random() * 0.2);
      leaf.userData.baseRotation = leaf.rotation.z;
      group.add(leaf);
    }
  }
  if (depth <= 0 || length < 0.42) {
    addFlower(group, end.x, end.y, 0.12 + random() * 0.1, palette.petals[Math.floor(random() * palette.petals.length)], random() * 6.28);
    return;
  }
  const split = 0.34 + random() * 0.18;
  const splitPoint = curve.getPoint(split);
  const spread = 0.38 + random() * 0.18;
  growStem(group, splitPoint.x, splitPoint.y, angle + spread * side, length * (0.68 + random() * 0.09), depth - 1, width * 0.69, side);
  growStem(group, end.x, end.y, angle - spread * 0.72 * side, length * (0.64 + random() * 0.1), depth - 1, width * 0.67, -side);
}

try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const viewHeight = 12;
  let aspect = window.innerWidth / window.innerHeight;
  const camera = new THREE.OrthographicCamera(-viewHeight * aspect / 2, viewHeight * aspect / 2, viewHeight / 2, -viewHeight / 2, 0.1, 100);
  camera.position.z = 20;
  garden = new THREE.Group();
  scene.add(garden);
  const viewWidth = viewHeight * aspect;
  const baseY = -viewHeight * 0.62;
  const rootOffset = Math.min(viewWidth * 0.4, 5.3);
  const depth = window.innerWidth < 700 ? 3 : 4;
  for (const side of [-1, 1]) {
    const rootX = side * rootOffset;
    growStem(garden, rootX, baseY, Math.PI / 2 - side * 0.13, 3.8, depth, 0.035, side);
    growStem(garden, rootX, baseY + 0.1, Math.PI / 2 + side * 0.38, 2.45, Math.max(2, depth - 1), 0.026, side);
  }
  // Tiny pollen motes double as pollinators, gently orbiting the nearest blooms.
  const moteCount = window.innerWidth < 700 ? 14 : 24;
  const motePositions = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    moteSeeds.push({ phase: random() * Math.PI * 2, radius: 0.5 + random() * 3, speed: 0.12 + random() * 0.22, side: random() < 0.5 ? -1 : 1, height: random() * 7 - 2 });
  }
  const moteGeometry = new THREE.BufferGeometry();
  moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMaterial = new THREE.PointsMaterial({ color: palette.pollen, size: 0.055, transparent: true, opacity: 0.92, sizeAttenuation: true });
  insects = new THREE.Points(moteGeometry, moteMaterial);
  scene.add(insects);
  const butterflies = [];
  const wingGeometry = new THREE.SphereGeometry(1, 12, 8);
  const bodyGeometry = new THREE.SphereGeometry(1, 8, 8);
  for (let i = 0; i < 4; i++) {
    const butterfly = new THREE.Group();
    const wingMaterial = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xb85949 : 0x66734f, side: THREE.DoubleSide });
    const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
    const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
    leftWing.position.x = -0.07;
    rightWing.position.x = 0.07;
    for (const wing of [leftWing, rightWing]) wing.scale.set(0.13, 0.085, 0.025);
    butterfly.add(leftWing, rightWing);
    const body = new THREE.Mesh(bodyGeometry, new THREE.MeshBasicMaterial({ color: palette.pollen }));
    body.scale.set(0.026, 0.13, 0.03);
    butterfly.add(body);
    scene.add(butterfly);
    butterflies.push({ group: butterfly, leftWing, rightWing, phase: i * 1.57, side: i < 2 ? -1 : 1, speed: 0.34 + i * 0.045 });
  }

  const resize = () => {
    aspect = window.innerWidth / window.innerHeight;
    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (event) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 0.12;
    pointer.y = -(event.clientY / window.innerHeight - 0.5) * 0.08;
  }, { passive: true });
  let time = 0;
  let staticFrames = 0;
  const draw = () => {
    if (!reducedMotion) time += 0.012;
    else staticFrames += 1;
    garden.rotation.z += ((reducedMotion ? 0 : pointer.x * 0.025) - garden.rotation.z) * 0.018;
    garden.position.y += ((reducedMotion ? 0 : pointer.y * 0.18) - garden.position.y) * 0.025;
    garden.children.forEach((element) => {
      if (element.userData.bloom) {
        element.scale.lerp(fullScale, reducedMotion ? 0.12 : 0.035);
        if (!reducedMotion) element.rotation.z = Math.sin(time + element.userData.delay) * 0.045;
      } else if (element.userData.swing) {
        element.rotation.z = element.userData.baseRotation + Math.sin(time + element.userData.swing * 30) * element.userData.swing;
      }
    });
    const positions = moteGeometry.attributes.position.array;
    moteSeeds.forEach((mote, index) => {
      const angle = time * mote.speed + mote.phase;
      positions[index * 3] = mote.side * (rootOffset + Math.cos(angle) * mote.radius);
      positions[index * 3 + 1] = mote.height + Math.sin(angle * 1.3) * 0.36;
      positions[index * 3 + 2] = 0.15;
    });
    moteGeometry.attributes.position.needsUpdate = true;
    butterflies.forEach((flyer, index) => {
      const angle = time * flyer.speed + flyer.phase;
      flyer.group.position.set(flyer.side * (rootOffset + Math.cos(angle) * 0.9), 0.45 + Math.sin(angle * 1.15) * 1.35, 0.45);
      flyer.group.rotation.z = Math.cos(angle) * 0.24;
      if (!reducedMotion) {
        const flap = 0.3 + Math.abs(Math.sin(time * 9 + index)) * 0.7;
        flyer.leftWing.scale.x = 0.13 * flap;
        flyer.rightWing.scale.x = 0.13 * flap;
      }
    });
    renderer.render(scene, camera);
    if (!reducedMotion || staticFrames < 54) requestAnimationFrame(draw);
  };
  draw();
} catch (error) {
  canvas.hidden = true;
  console.info('WebGL unavailable; showing the paper-and-ink garden design.', error);
}

if (!reducedMotion) gsap.from('.reveal', { y: 18, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'power2.out', delay: 0.2 });
document.querySelector('#year').textContent = new Date().getFullYear();
