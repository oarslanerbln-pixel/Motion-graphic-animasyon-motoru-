// Ortak bölüm yükleyici: futbol/tr_sayi.js + data/<ep>_guncel.json (window.G) + data/<ep>.js (+ _tl.js)
// Python (eplib.py), Remotion (prep.mjs) ve araçlar aynı kaynaktan okur; şablon cümleler burada çözülür.
//   node futbol/ep.mjs <ep>            → bölümün JSON dökümü (segs, v2, …)
//   node futbol/ep.mjs <ep> --segs     → yalnız [[spk, text], …]
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadEP(ep, { tl = true } = {}) {
  const ctx = { window: {} }; vm.createContext(ctx);
  const run = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  run('futbol/tr_sayi.js');
  const gp = path.join(ROOT, `futbol/data/${ep}_guncel.json`);
  if (fs.existsSync(gp)) { const j = JSON.parse(fs.readFileSync(gp, 'utf8')); ctx.window.G = { ...j.degerler, _toplandi: j.toplandi, _durum: j.durum }; }
  run(`futbol/data/${ep}.js`);
  if (tl && fs.existsSync(path.join(ROOT, `futbol/data/${ep}_tl.js`))) run(`futbol/data/${ep}_tl.js`);
  return { EP: ctx.window.EP, TL: ctx.window.TL, G: ctx.window.G };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ep = process.argv[2]; if (!ep) { console.error('kullanım: node futbol/ep.mjs <ep> [--segs]'); process.exit(2); }
  const { EP } = loadEP(ep, { tl: false });
  const out = process.argv.includes('--segs') ? EP.segs.map(s => [s.spk, s.text]) : EP;
  process.stdout.write(JSON.stringify(out));
}
