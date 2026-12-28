// Packs blender/out into public/village: compressed GLB, WebP lightmaps, miniatures.
//   npm run village        (after blender/build_village.py bake + stills)
import { mkdir, copyFile, readdir, writeFile, stat } from 'node:fs/promises';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, prune, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const IN = 'blender/out/', OUT = 'public/village/';
await mkdir(OUT, { recursive: true });
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(IN + 'village.glb');
await doc.transform(prune({ keepAttributes: true }), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14, quantizeTexcoord: 14, quantizeColor: 12 }));
await io.write(OUT + 'village.glb', doc);
await copyFile(IN + 'village.json', OUT + 'village.json');

const minis = {};
for (const f of await readdir(IN)) {
  if (/^lm_.*\.png$/.test(f)) {
    const name = f.slice(3, -4);
    await sharp(IN + f).webp({ quality: 86, smartSubsample: true }).toFile(`${OUT}lm-${name}.webp`);
    if (name === 'terrain') await sharp(IN + f).resize(2048).webp({ quality: 84, smartSubsample: true }).toFile(`${OUT}lm-terrain-2k.webp`);
  } else if (/^mini_.*\.png$/.test(f)) {
    const name = f.slice(5, -4);
    const { data, info } = await sharp(IN + f).trim().resize({ height: 260, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 92 }).toBuffer({ resolveWithObject: true });
    await writeFile(`${OUT}mini-${name}.webp`, data);
    minis[name] = [info.width, info.height];
  } else if (f === 'poster.png') await sharp(IN + f).webp({ quality: 84 }).toFile(OUT + 'poster.webp');
}
if (Object.keys(minis).length === 8) await writeFile('src/content/minis.json', JSON.stringify(minis) + '\n');
let sum = 0;
for (const f of await readdir(OUT)) { const s = (await stat(OUT + f)).size; sum += s; console.log(f.padEnd(26), (s / 1024).toFixed(0) + ' KB'); }
console.log('total', (sum / 1048576).toFixed(2) + ' MB');
