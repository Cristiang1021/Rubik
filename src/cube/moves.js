// Notación de capas: [eje (0=x, 1=y, 2=z), capa (-1 | 1), sentido].
const SPECS = { R: [0, 1, -1], L: [0, -1, 1], U: [1, 1, -1], D: [1, -1, 1], F: [2, 1, -1], B: [2, -1, 1] };

export const SCRAMBLE = ['R', 'U', "F'", 'L', 'D', "B'", 'R2', "U'", 'F', "D'", 'L2', 'B', 'U2', "R'"];
const invert = m => (m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'");
export const SOLUTION = SCRAMBLE.slice().reverse().map(invert);
export const MOVES = SOLUTION.length;

export function parse(m) {
  const [axis, layer, sign] = SPECS[m[0]];
  return { axis, layer, angle: sign * (m.endsWith("'") ? -1 : m.endsWith('2') ? 2 : 1) * Math.PI / 2 };
}
