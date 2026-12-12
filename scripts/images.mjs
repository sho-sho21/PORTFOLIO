// Generates responsive WebP + JPEG versions of every photo in media-src/
// into public/img/, and writes src/content/images.json (sizes + widths)
// that the page templates read.  Run with:  npm run images
import { readdir, mkdir, writeFile, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(root, 'media-src');
const OUT = join(root, 'public', 'img');
const MANIFEST = join(root, 'src', 'content', 'images.json');
const CANDIDATES = [480, 800, 1200, 1600, 1920];

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
const manifest = {};
let total = 0;

for (const file of files) {
  const { name } = parse(file);
  const input = sharp(join(SRC, file)).rotate();
  const meta = await input.metadata();
  const w = meta.width;
  const h = meta.height;
  const widths = CANDIDATES.filter((c) => c < w);
  const top = Math.min(w, 1920);
  if (!widths.includes(top)) widths.push(top);

  // A tiny blurred placeholder colour so frames never flash white.
  const { dominant } = await sharp(join(SRC, file)).stats();
  const tone = `rgb(${dominant.r},${dominant.g},${dominant.b})`;

  for (const width of widths) {
    const out = join(OUT, `${name}-${width}.webp`);
    await sharp(join(SRC, file)).rotate().resize({ width }).webp({ quality: 72, effort: 5 }).toFile(out);
    total += (await stat(out)).size;
  }
  const fallbackW = Math.min(w, 1600);
  const jpg = join(OUT, `${name}.jpg`);
  await sharp(join(SRC, file))
    .rotate()
    .resize({ width: fallbackW })
    .jpeg({ quality: 74, mozjpeg: true, progressive: true })
    .toFile(jpg);
  total += (await stat(jpg)).size;

  manifest[name] = { w, h, widths, tone };
  console.log(`${name.padEnd(26)} ${w}x${h}  -> ${widths.join(', ')}`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\n${files.length} images, ${(total / 1024 / 1024).toFixed(2)} MB of variants written to public/img`);
