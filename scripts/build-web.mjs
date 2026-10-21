import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inventory } from './files.mjs';
import { optimizeWeb } from './optimize-web.mjs';

const root = path.resolve(import.meta.dirname, '..');
const original = await inventory(path.join(root, 'dist'));
const manifest = JSON.parse(await readFile(path.join(root, 'VERIFY-SHA256.json'), 'utf8'));
for (const [file, hash] of Object.entries(original)) {
  if (manifest.files['dist/' + file] !== hash) throw Error(`Original game changed: ${file}. Review its provenance before publishing.`);
}
const faces = JSON.parse(await readFile(path.join(root, 'desktop/prepared/manifest.json'), 'utf8'));
if (Object.keys(faces).length < 49) throw Error('Run npm run prepare:assets before building.');
await readFile(path.join(root, 'desktop/fonts/duel.woff2'));
const output = path.join(root, 'www');
await rm(output, { recursive: true, force: true });
await cp(path.join(root, 'dist'), output, { recursive: true });
await cp(path.join(root, 'desktop'), path.join(output, 'desktop'), { recursive: true });
await optimizeWeb(root, output);
let html = await readFile(path.join(output, 'index.html'), 'utf8');
html = html.replace('<body>', '<body class="duelDesktop">');
html = html.replaceAll('./src/legacy.css', './desktop/runtime/legacy.css').replaceAll('./src/interface.css', './desktop/runtime/interface.css');
const entry = /<script src="\.\/src\/engine\.js[^\"]*"><\/script>\s*<script type="module" src="\.\/src\/boot\.js[^\"]*"><\/script>/;
if (!entry.test(html)) throw Error('Review the original desktop entry point before building.');
html = html.replace(entry, '<script type="module" src="./desktop/render-bootstrap.js"></script>');
html = html.replace('</head>', '<link rel="stylesheet" href="./desktop/compact-ui.css">\n</head>');
html = html.replace('上部の「演出設定」で', '右上の矢印から開く「演出設定」で');
html = html.replace('攻防連鎖と対戦履歴は折り畳めます。', '攻防連鎖と対戦履歴は右下の矢印から開閉できます。');
await writeFile(path.join(output, 'index.html'), html);
const files = await inventory(output);
await writeFile(path.join(output, 'build-info.json'), JSON.stringify({
  commit: process.env.GITHUB_SHA || null,
  platform: 'desktop',
  preparedFaces: Object.keys(faces).length,
  originalFiles: Object.keys(original).length,
  files
}, null, 2) + '\n');
console.log(`Built desktop game: ${Object.keys(original).length} original files verified; ${Object.keys(faces).length} prepared card faces.`);
