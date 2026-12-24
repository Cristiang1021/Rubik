import sharp from 'sharp';
import { mkdirSync, readdirSync } from 'node:fs';

const source = 'campaigns.png';
const out = 'public/img/campaigns';

await Promise.all([
  sharp(source).avif({ quality: 55, effort: 6 }).toFile(`${out}.avif`),
  sharp(source).webp({ quality: 78 }).toFile(`${out}.webp`),
  sharp(source).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}.jpg`)
]);

// Retratos del equipo: src/team/*.png (originales, intactos) -> public/img/team/*.webp.
// Los originales traen el nombre y el cargo escritos sobre el fondo. La web ya los muestra en su
// propia ficha, así que en la copia publicada se rellena ese texto con el degradado del fondo.
// Las cajas están en píxeles de una imagen de 819 px de ancho y no tocan a la persona.
const OVERLAY_TEXT = {
  alejo: [[405, 30, 795, 85], [55, 305, 420, 420]],
  becky: [[335, 30, 785, 90], [155, 295, 395, 415]],
  dalton: [[330, 30, 790, 90], [80, 210, 355, 325]],
  eduardo: [[35, 30, 495, 90], [490, 295, 805, 405]],
  juan: [[405, 30, 795, 85], [85, 295, 305, 410]],
  aylin: [[335, 30, 790, 92], [55, 75, 270, 192]]
};

function fillBox(data, W, H, ch, [x0, y0, x1, y1]) {
  const at = (x, y, c) => data[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * ch + c];
  const band = (fn, c) => { let s = 0; for (let k = 0; k < 7; k++) s += fn(k); return s / 7; };
  const w = x1 - x0, h = y1 - y0;
  // Colores de los cuatro bordes, ligeramente suavizados a lo largo de cada borde.
  const edge = (get, n, c) => Array.from({ length: n }, (_, i) => {
    let s = 0, m = 0;
    for (let d = -6; d <= 6; d++) { const j = Math.min(n - 1, Math.max(0, i + d)); s += get(j, c); m++; }
    return s / m;
  });
  const top = [0, 1, 2].map(c => edge((i, c) => band(k => at(x0 + i, y0 - 3 - k, c)), w, c));
  const bottom = [0, 1, 2].map(c => edge((i, c) => band(k => at(x0 + i, y1 + 3 + k, c)), w, c));
  const left = [0, 1, 2].map(c => edge((j, c) => band(k => at(x0 - 3 - k, y0 + j, c)), h, c));
  const right = [0, 1, 2].map(c => edge((j, c) => band(k => at(x1 + 3 + k, y0 + j, c)), h, c));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1), v = y / (h - 1);
      const noise = (Math.random() + Math.random() - 1) * 2.2;
      for (let c = 0; c < 3; c++) {
        const horizontal = (1 - u) * left[c][y] + u * right[c][y];
        const vertical = (1 - v) * top[c][x] + v * bottom[c][x];
        const corners = (1 - u) * (1 - v) * top[c][0] + u * (1 - v) * top[c][w - 1] + (1 - u) * v * bottom[c][0] + u * v * bottom[c][w - 1];
        const value = horizontal + vertical - corners + noise;
        data[((y0 + y) * W + x0 + x) * ch + c] = Math.max(0, Math.min(255, Math.round(value)));
      }
    }
  }
}

mkdirSync('public/img/team', { recursive: true });
for (const file of readdirSync('src/team').filter(f => f.endsWith('.png'))) {
  const name = file.replace('.png', '');
  const { data, info } = await sharp(`src/team/${file}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const k = info.width / 819;
  for (const box of OVERLAY_TEXT[name] ?? []) fillBox(data, info.width, info.height, info.channels, box.map(v => Math.round(v * k)));
  await sharp(data, { raw: info }).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 84 }).toFile(`public/img/team/${name}.webp`);
}

console.log('Imágenes optimizadas en public/img/');
