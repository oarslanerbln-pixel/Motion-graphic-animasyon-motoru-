// Önizleme kareleri: node stills.mjs --ep ts_jab --comp Bolum --times 1,5,12 → out/rprev/<ep>_<comp>_<t>.jpg
import path from 'node:path'; import fs from 'node:fs';
import { bundle } from '@remotion/bundler'; import { selectComposition, renderStill } from '@remotion/renderer';
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const look = arg('look') || 'gece', ep = arg('ep') || 'ts_jab', comp = arg('comp') || 'Bolum', times = (arg('times') || '1').split(',').map(Number);
const here = path.dirname(new URL(import.meta.url).pathname), out = path.resolve(here, '../../out/rprev'); fs.mkdirSync(out, { recursive: true });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.join(here, 'src/index.ts'), publicDir: path.join(here, 'public') });
const composition = await selectComposition({ serveUrl, id: comp, inputProps: { ep, look }, browserExecutable });
for (const t of times) {
  const f = path.join(out, `${ep}_${comp}_${look}_${t}.jpg`);
  await renderStill({ composition, serveUrl, output: f, frame: Math.min(composition.durationInFrames - 1, Math.round(t * 30)), inputProps: { ep, look }, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable });
  console.log(f);
}
