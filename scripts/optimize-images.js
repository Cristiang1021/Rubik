import sharp from 'sharp';

const source = 'campaigns.png';
const out = 'public/img/campaigns';

await Promise.all([
  sharp(source).avif({ quality: 55, effort: 6 }).toFile(`${out}.avif`),
  sharp(source).webp({ quality: 78 }).toFile(`${out}.webp`),
  sharp(source).jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}.jpg`)
]);

console.log('Imágenes optimizadas en public/img/');
