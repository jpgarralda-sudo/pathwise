// Parrilla y rebufo — Wankel rotor running behind the "Para quién" section.
// Kinematics: the rotor centre orbits the shaft at distance E with the shaft
// angle theta, while the rotor itself turns at theta / 3. With those two
// motions the apexes trace the housing curve (an epitrochoid) exactly.
import * as THREE from './vendor/three/three.module.min.js';

const canvas = document.querySelector('.wankel');
const section = canvas && canvas.closest('section');

const E = 0.14;        // eccentricity
const R = 1;           // rotor centre to apex
const DEPTH = 0.28;    // rotor thickness
const SHAFT_SPEED = Math.PI * 1.2; // rad/s -> one rotor turn every 5 s

function housingPoint(t, scale) {
  return new THREE.Vector2(
    (E * Math.cos(3 * t) + R * Math.cos(t)) * scale,
    (E * Math.sin(3 * t) + R * Math.sin(t)) * scale
  );
}

function housingPath(scale, PathType) {
  const path = new PathType();
  const steps = 180;
  for (let i = 0; i <= steps; i++) {
    const p = housingPoint((i / steps) * Math.PI * 2, scale);
    if (i === 0) path.moveTo(p.x, p.y); else path.lineTo(p.x, p.y);
  }
  return path;
}

function rotorShape() {
  // Three apexes joined by convex flanks; the control point distance (0.82)
  // keeps the flank mid-point at 0.66 from the centre, clear of the housing waist.
  const shape = new THREE.Shape();
  const apex = (k) => new THREE.Vector2(Math.cos(k * 2 * Math.PI / 3) * R, Math.sin(k * 2 * Math.PI / 3) * R);
  const control = (k) => {
    const a = k * 2 * Math.PI / 3 + Math.PI / 3;
    return new THREE.Vector2(Math.cos(a) * 0.82, Math.sin(a) * 0.82);
  };
  shape.moveTo(apex(0).x, apex(0).y);
  for (let k = 0; k < 3; k++) {
    const c = control(k);
    const next = apex(k + 1);
    shape.quadraticCurveTo(c.x, c.y, next.x, next.y);
  }
  // Internal ring gear: radius 3E, it rolls around the fixed 2E gear
  const hole = new THREE.Path();
  hole.absarc(0, 0, 3 * E, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function build() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, -1.2, 6.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xF4EDE3, 0.6));
  const key = new THREE.DirectionalLight(0xF4EDE3, 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);

  const engine = new THREE.Group();
  engine.rotation.set(-0.2, 0.3, 0);
  scene.add(engine);

  // Housing: a ring whose inner wall is the epitrochoid
  const housing = housingPath(1.22, THREE.Shape);
  housing.holes.push(housingPath(1.0, THREE.Path));
  const housingGeo = new THREE.ExtrudeGeometry(housing, { depth: DEPTH + 0.1, bevelEnabled: false, curveSegments: 1 });
  housingGeo.translate(0, 0, -(DEPTH + 0.1) / 2);
  engine.add(new THREE.Mesh(housingGeo, new THREE.MeshStandardMaterial({ color: 0x362F2A, roughness: 0.8, metalness: 0.2 })));

  const wall = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(housingPath(1.0, THREE.Path).getPoints()),
    new THREE.LineBasicMaterial({ color: 0xA89F94 })
  );
  wall.position.z = (DEPTH + 0.1) / 2 + 0.001;
  engine.add(wall);

  // Rotor
  const rotorGeo = new THREE.ExtrudeGeometry(rotorShape(), {
    depth: DEPTH, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24,
  });
  rotorGeo.translate(0, 0, -DEPTH / 2);
  const rotor = new THREE.Mesh(rotorGeo, new THREE.MeshStandardMaterial({ color: 0xE8A33D, roughness: 0.45, metalness: 0.35 }));
  engine.add(rotor);

  // Fixed gear on the shaft axis (radius 2E) and the eccentric arm that turns with the shaft
  const gearGeo = new THREE.CylinderGeometry(2 * E, 2 * E, DEPTH + 0.06, 32);
  gearGeo.rotateX(Math.PI / 2);
  engine.add(new THREE.Mesh(gearGeo, new THREE.MeshStandardMaterial({ color: 0x8DB59A, roughness: 0.6, metalness: 0.2 })));

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(E, 0.05, 0.05).translate(E / 2, 0, (DEPTH + 0.06) / 2 + 0.03),
    new THREE.MeshStandardMaterial({ color: 0xE07A5F, roughness: 0.5 })
  );
  engine.add(arm);

  let theta = 0.6;

  function pose() {
    rotor.position.set(E * Math.cos(theta), E * Math.sin(theta), 0);
    rotor.rotation.z = theta / 3;
    arm.rotation.z = theta;
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  return { renderer, scene, camera, pose, resize, step: (dt) => { theta += dt * SHAFT_SPEED; } };
}

function start() {
  let engine;
  try {
    engine = build();
  } catch (err) {
    // No WebGL: the section works without its background
    canvas.remove();
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let last = 0;

  function frame(now) {
    if (!visible || reducedMotion.matches) { last = 0; return; }
    if (last) engine.step(Math.min((now - last) / 1000, 0.1));
    last = now;
    engine.pose();
    engine.renderer.render(engine.scene, engine.camera);
    requestAnimationFrame(frame);
  }

  engine.pose();
  new ResizeObserver(engine.resize).observe(canvas);

  // Only animate while the section is on screen
  new IntersectionObserver(([entry]) => {
    const wasVisible = visible;
    visible = entry.isIntersecting;
    if (visible && !wasVisible) requestAnimationFrame(frame);
  }).observe(section);

  reducedMotion.addEventListener('change', () => {
    if (visible) requestAnimationFrame(frame);
  });
}

if (canvas && section) start();
