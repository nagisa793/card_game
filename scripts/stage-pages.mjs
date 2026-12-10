import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inventory } from './files.mjs';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'www'), output = path.join(root, 'pages-dist');
const excluded = new Set([
  'assets/NotoSansJP.ttf', 'assets/generate_materials.py',
  'assets/limestone-real-v96.webp', 'assets/limestone.jpg',
  'assets/slate-real-v96.webp', 'assets/stone-height.png'
]);
const omit = name => name === 'src' || name.startsWith('src/') || excluded.has(name);
const files = await inventory(source);
if (!files['desktop/runtime/interface.css'] || !files['desktop/fonts/duel.woff2']) throw Error('Optimized build missing');
for (const name of Object.keys(files)) {
  if (omit(name) || !/\.(html|js|css)$/.test(name) || name.startsWith('vendor/')) continue;
  const code = await readFile(path.join(source, name), 'utf8');
  for (const asset of excluded) {
    if (code.includes(path.posix.basename(asset))) throw Error('Active code references excluded file: '+name+' -> '+asset);
  }
  if (/(?:["'\x60])(?:\.\/|\.\.\/)+src\//.test(code)) throw Error('Active code references original src/: '+name);
}
await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true, filter: file => !omit(path.relative(source, file).split(path.sep).join('/')) });
const copied = await inventory(output);
for (const [name, hash] of Object.entries(files)) {
  if (omit(name) ? Object.hasOwn(copied,name) : copied[name] !== hash) throw Error('Unexpected publication change: '+name);
}
const info = JSON.parse(await readFile(path.join(output,'build-info.json'),'utf8'));
delete copied['build-info.json'];
info.files = copied;
info.excludedFromPublication = Object.keys(files).filter(omit);
await writeFile(path.join(output,'build-info.json'), JSON.stringify(info,null,2)+'\n');
console.log('Published runtime only; retained original assets and sources for regression tests.');
