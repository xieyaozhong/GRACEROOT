import { readFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const html = await readFile('index.html', 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
if (ids.length !== new Set(ids).size) throw new Error('Duplicate HTML IDs');
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(id)) throw new Error(`Missing anchor ${id}`);
for (const [, asset] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) if (!/^(https?:|data:)/.test(asset)) await access(asset);
for (const script of ['app.js','product-models.js','product-viewer.js','scripts/serve.mjs']) execFileSync(process.execPath, ['--check',script]);
for (const filename of ['graceroot-journal-concept.glb','niaier-pump-bottle-concept.glb','yanyu-glass-jar-concept.glb']) {
  const buffer = await readFile(`assets/models/${filename}`);
  if (buffer.readUInt32LE(0)!==0x46546c67 || buffer.readUInt32LE(4)!==2 || buffer.readUInt32LE(8)!==buffer.length) throw new Error(`Invalid GLB ${filename}`);
  const gltf = JSON.parse(buffer.subarray(20,20+buffer.readUInt32LE(12)).toString());
  if (!gltf.meshes?.length || !gltf.materials?.length || !gltf.images?.length) throw new Error(`Incomplete model ${filename}`);
}
console.log('Passed: HTML links/assets, JavaScript syntax, and 3 packaged GLB files.');
