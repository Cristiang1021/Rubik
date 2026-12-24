// Coreografía del recorrido. Todo se deriva de `phase` (0–1, posición del scroll dentro
// del recorrido), así que la experiencia es reversible y no depende del tiempo.

export const clamp = (a, min = 0, max = 1) => Math.max(min, Math.min(max, a));
export const smooth = x => x * x * (3 - 2 * x);
export const lerp = (a, b, t) => a + (b - a) * t;
const span = (phase, a, b) => clamp((phase - a) / (b - a));

// Punto de reposo de cada etapa: Caos, Escuchar, Enfoque, Crear, Impacto, Encaja.
export const CENTERS = [0, 0.17, 0.34, 0.51, 0.68, 0.84];
export const LAST = CENTERS.length - 1;

// Movimientos de la solución que ocurren entre cada par de etapas (suma = 14).
const MOVES_PER_SEGMENT = [3, 3, 3, 3, 2];

// Color protagonista de cada etapa (null = todos los colores a plena intensidad).
export const STAGE_FOCUS = [null, 'yellow', 'red', 'blue', 'green', null];

// Pose del cubo en cada etapa. az/el en radianes; explode = separación entre piezas;
// zoom > 1 acerca la cámara; cover = composición de portada (titular arriba, cubo más bajo).
const POSES = [
  { az: 0.7, el: 0.5, explode: 0.22, zoom: 1, cover: 1 },
  { az: 1.75, el: 0.24, explode: 0, zoom: 1.16, cover: 0 },
  { az: Math.PI, el: 0.1, explode: 0, zoom: 1, cover: 0 },
  { az: 4.05, el: 0.42, explode: 0.08, zoom: 0.96, cover: 0 },
  { az: 5.1, el: 0.58, explode: 0, zoom: 0.92, cover: 0 },
  { az: Math.PI * 2, el: 0, explode: 0, zoom: 1, cover: 1 }
];

// Transformación final: el cubo resuelto se aplana y da paso al icono oficial.
const MORPH = [0.855, 0.92];
const ICON_BASE = [0.905, 0.935];
const ICON_TYPE = [0.925, 0.96];
const ICON_DOT = [0.95, 0.98];

function segment(phase) {
  for (let i = 0; i < LAST; i++) if (phase < CENTERS[i + 1]) return i;
  return LAST;
}

export function sceneAt(phase) {
  for (let i = 0; i < LAST; i++) if (phase < (CENTERS[i] + CENTERS[i + 1]) / 2) return i;
  return LAST;
}

// Avance dentro de la etapa: 0 al entrar, 0.5 en su punto de reposo, 1 al salir.
export function localAt(phase, index) {
  const prev = index > 0 ? (CENTERS[index] - CENTERS[index - 1]) / 2 : CENTERS[1] / 2;
  const next = index < LAST ? (CENTERS[index + 1] - CENTERS[index]) / 2 : (1 - CENTERS[LAST]);
  return phase < CENTERS[index]
    ? clamp(0.5 - (CENTERS[index] - phase) / (2 * prev))
    : clamp(0.5 + (phase - CENTERS[index]) / (2 * next));
}

export function movesAt(phase) {
  let done = 0;
  for (let i = 0; i < LAST; i++) {
    const a = CENTERS[i], len = CENTERS[i + 1] - a;
    const t = span(phase, a + len * 0.2, a + len * 0.8);
    if (t < 1) return done + t * MOVES_PER_SEGMENT[i];
    done += MOVES_PER_SEGMENT[i];
  }
  return done;
}

export function poseAt(phase) {
  const i = segment(phase);
  if (i >= LAST) return { ...POSES[LAST] };
  const a = CENTERS[i], len = CENTERS[i + 1] - a;
  const t = smooth(span(phase, a + len * 0.1, a + len * 0.9));
  const from = POSES[i], to = POSES[i + 1];
  return Object.fromEntries(Object.keys(from).map(k => [k, lerp(from[k], to[k], t)]));
}

// Peso de cada color (0 = atenuado, 1 = intensidad completa) interpolado entre etapas.
export function focusAt(phase, colors) {
  const i = Math.min(segment(phase), LAST);
  const a = CENTERS[i], b = CENTERS[Math.min(i + 1, LAST)];
  const t = i >= LAST ? 0 : smooth(span(phase, a + (b - a) * 0.35, a + (b - a) * 0.65));
  const weight = (stage, c) => (STAGE_FOCUS[stage] === null || STAGE_FOCUS[stage] === c ? 1 : 0);
  return Object.fromEntries(colors.map(c => [c, lerp(weight(i, c), weight(Math.min(i + 1, LAST), c), t)]));
}

export function finaleAt(phase) {
  return {
    morph: smooth(span(phase, ...MORPH)),
    iconBase: smooth(span(phase, ...ICON_BASE)),
    iconType: smooth(span(phase, ...ICON_TYPE)),
    iconDot: span(phase, ...ICON_DOT)
  };
}
