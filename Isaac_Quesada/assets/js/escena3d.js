/* =========================================================
   Balanza de la justicia en 3D (Three.js)
   - Arranca inclinada y se equilibra cuando el usuario baja.
   - Solo se dibuja mientras está en pantalla.
   - Si WebGL no está disponible, queda el dibujo SVG.
   Nota: los módulos ES no cargan abriendo el archivo con doble clic
   (file://). Use un servidor local (Live Server) o el hosting.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const box = document.querySelector('.scale');
const cv = box && box.querySelector('canvas');
let renderer = null;
if (cv) {
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
  catch (e) { cv.remove(); }
}

if (renderer) {
  box.querySelector('svg')?.remove();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  scene.environment = pm.fromScene(room, .04).texture; room.dispose(); pm.dispose();

  const css = getComputedStyle(document.documentElement);
  const gold = new THREE.Color(css.getPropertyValue('--gold').trim() || '#a8834a');
  const navy = new THREE.Color(css.getPropertyValue('--navy').trim() || '#0f1e33');
  const metal = new THREE.MeshStandardMaterial({ color: gold, metalness: 1, roughness: .28 });
  const dark = new THREE.MeshStandardMaterial({ color: navy, metalness: .3, roughness: .35 });

  const root = new THREE.Group(); scene.add(root);
  const add = (geo, mat, x, y, z, parent = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  // Base y columna
  add(new THREE.CylinderGeometry(2.1, 2.4, .35, 64), dark, 0, .17, 0);
  add(new THREE.CylinderGeometry(1.4, 1.6, .25, 64), metal, 0, .47, 0);
  add(new THREE.CylinderGeometry(.13, .18, 6, 32), metal, 0, 3.5, 0);
  add(new THREE.SphereGeometry(.32, 32, 32), metal, 0, 6.75, 0);

  // Brazo que se inclina
  const beam = new THREE.Group(); beam.position.set(0, 6.35, 0); root.add(beam);
  const bar = add(new THREE.CylinderGeometry(.07, .07, 7.2, 24), metal, 0, 0, 0, beam); bar.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(.2, 24, 24), metal, 0, 0, 0, beam);

  // Platillos colgantes (siempre verticales)
  const pans = [-3.5, 3.5].map(x => {
    const hang = new THREE.Group(); hang.position.set(x, 0, 0); beam.add(hang);
    add(new THREE.SphereGeometry(.12, 16, 16), metal, 0, 0, 0, hang);
    const L = 2.6, r = 1.05;
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2, ex = Math.cos(a) * r, ez = Math.sin(a) * r;
      const len = Math.hypot(ex, L, ez);
      const c = add(new THREE.CylinderGeometry(.018, .018, len, 6), metal, ex / 2, -L / 2, ez / 2, hang);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-ex, L, -ez).normalize());
    }
    const bowl = add(new THREE.SphereGeometry(1.2, 48, 24, 0, Math.PI * 2, Math.PI * .62, Math.PI * .38), metal, 0, -L + .85, 0, hang);
    bowl.material = metal.clone(); bowl.material.side = THREE.DoubleSide;
    return hang;
  });

  const key = new THREE.DirectionalLight(0xfff3e0, 1.6); key.position.set(4, 8, 6); scene.add(key);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, 4.2, 17); cam.lookAt(0, 3.6, 0);

  const t0 = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 3);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw() {
    const t = (performance.now() - t0) / 1000;
    const p = window.__scaleP ?? (still ? 1 : 0);          // 0 = inclinada, 1 = equilibrada
    const intro = still ? 1 : ease(Math.min(t / 1.8, 1));
    const sway = still ? 0 : Math.sin(t * 1.1) * .025 * (1 - p);
    const tilt = (.24 * (1 - p) + sway) * intro;
    beam.rotation.z = tilt;
    pans.forEach(h => h.rotation.z = -tilt);
    root.rotation.y = -.35 + (still ? 0 : Math.sin(t * .25) * .12) + p * .5;
    renderer.render(scene, cam);
  }

  function size() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw();
  }

  // Animación continua solo mientras la balanza está visible
  let visible = false, raf = 0;
  const loop = () => { draw(); raf = visible && !still ? requestAnimationFrame(loop) : 0; };
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(box);
  window.__scaleDraw = () => { if (!raf) requestAnimationFrame(draw); };
  addEventListener('resize', size); size();
}
