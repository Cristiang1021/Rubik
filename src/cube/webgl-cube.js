import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BRAND } from '../brand.js';
import { SCRAMBLE, SOLUTION, MOVES, parse } from './moves.js';
import { clamp, lerp, smooth } from '../timeline.js';

export const COLOR_KEYS = ['red', 'orange', 'green', 'blue', 'purple', 'yellow'];

// Mismo esquema que la versión Canvas: la cara +z (morada) queda frente al usuario al final.
const FACES = [
  { n: new THREE.Vector3(1, 0, 0), key: 'red' },
  { n: new THREE.Vector3(-1, 0, 0), key: 'orange' },
  { n: new THREE.Vector3(0, 1, 0), key: 'green' },
  { n: new THREE.Vector3(0, -1, 0), key: 'blue' },
  { n: new THREE.Vector3(0, 0, 1), key: 'purple' },
  { n: new THREE.Vector3(0, 0, -1), key: 'yellow' }
];
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const Z = new THREE.Vector3(0, 0, 1);

// Tamaño aparente de referencia del cubo en vista 3/4, en unidades de mundo.
const SIZE_REF = 4.2;
const BODY = 0.98;
const PLASTIC = new THREE.Color('#16121c');
const BLACK = new THREE.Color(0x000000);

// Encuadre según viewport: y = centro vertical del cubo (fracción de alto),
// s = tamaño relativo al lado menor del viewport.
function frames(W, H) {
  if (W <= 760 && H <= 680) return { mid: { y: 0.45, s: 0.56 }, cover: { y: 0.41, s: 0.62 } };
  if (W <= 760) return { mid: { y: 0.45, s: 0.56 }, cover: { y: 0.43, s: 0.78 } };
  return { mid: { y: 0.48, s: 0.6 }, cover: { y: 0.56, s: 0.5 } };
}

function roundedSquare(half, radius) {
  const s = new THREE.Shape();
  s.moveTo(-half + radius, -half);
  s.lineTo(half - radius, -half);
  s.quadraticCurveTo(half, -half, half, -half + radius);
  s.lineTo(half, half - radius);
  s.quadraticCurveTo(half, half, half - radius, half);
  s.lineTo(-half + radius, half);
  s.quadraticCurveTo(-half, half, -half, half - radius);
  s.lineTo(-half, -half + radius);
  s.quadraticCurveTo(-half, -half, -half + radius, -half);
  return s;
}

function buildStates() {
  const homes = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (x || y || z) homes.push(new THREE.Vector3(x, y, z));
  }
  const apply = (state, move) => {
    const { axis, layer, angle } = parse(move);
    const q = new THREE.Quaternion().setFromAxisAngle(AXES[axis], angle);
    return state.map(c => Math.round(c.pos.getComponent(axis)) !== layer ? c : {
      pos: c.pos.clone().applyAxisAngle(AXES[axis], angle).round(),
      quat: c.quat.clone().premultiply(q)
    });
  };
  let state = homes.map(h => ({ pos: h.clone(), quat: new THREE.Quaternion() }));
  for (const m of SCRAMBLE) state = apply(state, m);
  const steps = [state];
  for (const m of SOLUTION) { state = apply(state, m); steps.push(state); }
  const solved = steps[MOVES].every((c, i) => c.pos.equals(homes[i]) && Math.abs(c.quat.w) > 0.9999);
  if (!solved) throw Error('El cubo no se resuelve con la secuencia definida');
  return { homes, steps };
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(26,19,36,.55)');
  grad.addColorStop(0.55, 'rgba(26,19,36,.18)');
  grad.addColorStop(1, 'rgba(26,19,36,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWebGLCube(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Sin tone mapping: cualquier curva altera los tonos corporativos, y la cara final
  // debe coincidir exactamente con el morado del icono oficial.
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(camera);

  // Calibración de color: en three.js una luz direccional de intensidad π sobre una cara
  // perpendicular devuelve exactamente el color del material. Ambiente (0.4π) + luz principal
  // (0.62π) hacen que las caras orientadas al usuario muestren el hex corporativo sin pasarse,
  // y las caras laterales se oscurezcan de forma natural en lugar de aclararse.
  scene.add(new THREE.AmbientLight(0xffffff, 0.4 * Math.PI));
  // La luz principal viaja con la cámara: el color de cada cara no depende del ángulo de la etapa.
  const key = new THREE.DirectionalLight(0xffffff, 0.62 * Math.PI);
  key.position.set(-2.5, 3.5, 6);
  camera.add(key);
  key.target.position.set(0, 0, -10);
  camera.add(key.target);

  // El entorno solo aporta reflejos especulares sutiles, no luz difusa que blanquee los colores.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const root = new THREE.Group();
  scene.add(root);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: PLASTIC, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35, envMap: reflections, envMapIntensity: 0.5
  });
  const base = {}, mats = {};
  for (const k of COLOR_KEYS) {
    base[k] = new THREE.Color(BRAND[k]);
    mats[k] = new THREE.MeshPhysicalMaterial({
      color: base[k].clone(), roughness: 0.38, specularIntensity: 0.5, envMap: reflections, envMapIntensity: 0.12,
      clearcoat: 0.001, clearcoatRoughness: 0.3
    });
    mats[k].userData.key = k;
  }
  for (const mat of [mats.purple, bodyMat]) {
    mat.userData.initial = { envMapIntensity: mat.envMapIntensity, specularIntensity: mat.specularIntensity, clearcoat: mat.clearcoat };
  }
  const bodyGeo = new RoundedBoxGeometry(BODY, BODY, BODY, 3, 0.085);
  const stickerGeo = new THREE.ExtrudeGeometry(roundedSquare(0.41, 0.1), {
    depth: 0.008, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 5
  });

  const { homes, steps } = buildStates();
  const groups = [], bodies = [], stickers = [];
  for (const home of homes) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    g.add(body);
    bodies.push(body);
    for (const f of FACES) {
      if (home.dot(f.n) !== 1) continue;
      const s = new THREE.Mesh(stickerGeo, mats[f.key]);
      s.quaternion.setFromUnitVectors(Z, f.n);
      s.position.copy(f.n).multiplyScalar(BODY / 2);
      s.userData.normal = f.n;
      s.userData.lift = 0;
      g.add(s);
      stickers.push(s);
    }
    root.add(g);
    groups.push(g);
  }

  // Respaldo morado tras la cara frontal: tapa los huecos donde se juntan las esquinas redondeadas.
  const backingMat = new THREE.MeshBasicMaterial({ color: base.purple, transparent: true, opacity: 0 });
  const backing = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), backingMat);
  backing.position.z = 1.46;
  root.add(backing);

  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -2.15;
  scene.add(shadow);

  const coarse = matchMedia('(pointer: coarse)').matches;
  const tmpPos = new THREE.Vector3(), tmpQuat = new THREE.Quaternion(), qTurn = new THREE.Quaternion();
  let W = 1, H = 1, state = null, morph = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let pointerRaf = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    if (state) draw();
  }

  function placeCubies(moves, explode) {
    const solved = moves >= MOVES;
    const current = solved ? MOVES : Math.floor(moves);
    const m = solved ? null : parse(SOLUTION[current]);
    if (m) qTurn.setFromAxisAngle(AXES[m.axis], m.angle * smooth(moves - current));
    const snap = steps[current];
    for (let i = 0; i < groups.length; i++) {
      const c = snap[i];
      tmpPos.copy(c.pos);
      tmpQuat.copy(c.quat);
      if (m && Math.round(c.pos.getComponent(m.axis)) === m.layer) {
        tmpPos.applyQuaternion(qTurn);
        tmpQuat.premultiply(qTurn);
      }
      groups[i].position.copy(tmpPos).multiplyScalar(1 + explode);
      groups[i].quaternion.copy(tmpQuat);
    }
  }

  // El color de la etapa se destaca despegando sus piezas del cubo; los colores nunca se alteran.
  function applyFocus(focus) {
    for (const k of COLOR_KEYS) mats[k].color.copy(base[k]);
    for (const s of stickers) {
      const w = focus ? focus[s.material.userData.key] : 0;
      s.userData.lift = w * 0.055;
    }
  }

  function applyMorph(m) {
    // Al cerrar los huecos, la cara frontal se convierte en una superficie continua del tamaño
    // exacto del icono oficial (±1.5 unidades). El morado pasa a emisivo para que, sin luces
    // ni reflejos, coincida con el #482681 del SVG en el momento del relevo.
    const bodyScale = lerp(1, 1 / BODY, m);
    for (const b of bodies) b.scale.setScalar(bodyScale);
    const frontScale = lerp(1, 0.49 / 0.416, m), sideScale = 1 - m;
    for (const s of stickers) {
      const k = (s.userData.normal.z === 1 ? frontScale : sideScale) * (1 + s.userData.lift * 0.6);
      s.scale.set(k, k, 1);
      s.position.copy(s.userData.normal).multiplyScalar(BODY / 2 * bodyScale + s.userData.lift);
    }
    bodyMat.color.copy(PLASTIC);
    for (const mat of [mats.purple, bodyMat]) {
      const { envMapIntensity, specularIntensity, clearcoat } = mat.userData.initial;
      mat.color.lerp(BLACK, m);
      mat.emissive.copy(base.purple).multiplyScalar(m);
      mat.envMapIntensity = envMapIntensity * (1 - m);
      mat.specularIntensity = specularIntensity * (1 - m);
      // Llegar a 0 exacto desactiva el clearcoat y obliga a recompilar el shader (tirón visible).
      mat.clearcoat = lerp(clearcoat, 0.001, m);
    }
    root.scale.z = lerp(1, 0.06, m);
    backingMat.opacity = smooth(clamp(m * 1.5 - 0.5));
    backing.visible = m > 0;
  }

  function placeCamera(pose) {
    const f = frames(W, H);
    const y = lerp(f.mid.y, f.cover.y, pose.cover), s = lerp(f.mid.s, f.cover.s, pose.cover);
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const dist = SIZE_REF / (2 * Math.tan(fov / 2) * s * Math.min(W, H) / H) / pose.zoom;
    camera.position.set(Math.sin(pose.az) * Math.cos(pose.el), Math.sin(pose.el), Math.cos(pose.az) * Math.cos(pose.el)).multiplyScalar(dist);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(W, H, 0, -(y - 0.5) * H, W, H);
    camera.updateProjectionMatrix();
    // La sombra de contacto se deforma cuando la cámara está a ras del suelo.
    shadowMat.opacity = (1 - morph) * smooth(clamp(pose.el / 0.35));
  }

  function draw() {
    const { pose, moves, focus } = state;
    placeCubies(clamp(moves, 0, MOVES), pose.explode);
    applyFocus(focus);
    morph = state.morph;
    applyMorph(morph);
    const free = 1 - morph;
    root.rotation.set(pointer.y * 0.14 * free, pointer.x * 0.22 * free, 0);
    placeCamera(pose);
    renderer.render(scene, camera);
  }

  function update(next) {
    state = next;
    draw();
  }

  function pointerLoop() {
    pointerRaf = 0;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    if (state) draw();
    if (Math.abs(pointer.tx - pointer.x) > 0.001 || Math.abs(pointer.ty - pointer.y) > 0.001) pointerRaf = requestAnimationFrame(pointerLoop);
  }

  function setPointer(x, y) {
    pointer.tx = x;
    pointer.ty = y;
    if (!pointerRaf) pointerRaf = requestAnimationFrame(pointerLoop);
  }

  const corner = new THREE.Vector3();
  // Rectángulo en píxeles CSS de la cara frontal (+z) del cubo, para superponer el icono oficial.
  function frontRect() {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [x, y] of [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]]) {
      corner.set(x, y, 1.5);
      root.localToWorld(corner).project(camera);
      const px = (corner.x + 1) / 2 * W, py = (1 - corner.y) / 2 * H;
      minX = Math.min(minX, px); maxX = Math.max(maxX, px);
      minY = Math.min(minY, py); maxY = Math.max(maxY, py);
    }
    return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
  }

  return { resize, update, setPointer, frontRect, kind: 'webgl' };
}
