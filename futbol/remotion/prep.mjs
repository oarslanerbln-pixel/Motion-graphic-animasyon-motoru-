// Remotion hazırlığı: data/<ep>.js + <ep>_tl.js → public/<ep>/ep.json (+ kelime zamanları), ses, görseller, klipler
//   node futbol/remotion/prep.mjs --ep ts_jab
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const ep = (process.argv[process.argv.indexOf('--ep') + 1]) || 'ts_jab';
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of [`futbol/data/${ep}.js`, `futbol/data/${ep}_tl.js`]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const EP = ctx.window.EP, TL = ctx.window.TL;
const VOW = /[aeıioöuüâîûAEIİOÖUÜÂÎÛ]/g, syl = w => Math.max(1, (w.match(VOW) || []).length);
const segs = EP.segs.map((s, i) => {
  const t0 = TL[i].t0, t1 = TL[i].t1, ws = s.text.split(/\s+/).filter(Boolean);
  const units = ws.map(w => syl(w) + (/[.?!]$/.test(w) ? 1.4 : /[,;:]$/.test(w) ? 1.0 : 0));
  const U = units.reduce((a, b) => a + b, 0); let t = t0;
  const words = ws.map((w, k) => { const d = (t1 - t0) * units[k] / U, sp = (t1 - t0) * syl(w) / U; const o = { w, t0: +t.toFixed(3), t1: +(t + sp).toFixed(3) }; t += d; return o; });
  return { text: s.text, spk: s.spk, t0, t1, words };
});
const dur = TL.dur;
const v2 = EP.v2.map((sec, i) => ({ ...sec, t0: i === 0 ? 0 : +(segs[sec.seg[0]].t0 - .3).toFixed(3) }));
v2.forEach((s, i) => s.t1 = i + 1 < v2.length ? v2[i + 1].t0 : dur);
const out = path.join(ROOT, 'futbol', 'remotion', 'public', ep); fs.mkdirSync(out, { recursive: true });
// varlıklar
const src = path.join(ROOT, 'futbol', 'assets', 'broll', ep);
if (fs.existsSync(src)) for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(out, f));
fs.mkdirSync(path.join(ROOT, 'futbol', 'remotion', 'public', 'models'), { recursive: true });
for (const f of ['Xbot.glb']) { const m = path.join(ROOT, 'out', 'models', f); if (fs.existsSync(m)) fs.copyFileSync(m, path.join(ROOT, 'futbol', 'remotion', 'public', 'models', f)); }
const mix = path.join(ROOT, 'out', ep, 'mix.wav'); if (fs.existsSync(mix)) fs.copyFileSync(mix, path.join(out, 'mix.wav'));
const clips = {};
for (const f of fs.existsSync(path.join(ROOT, 'out', 'clips', ep)) ? fs.readdirSync(path.join(ROOT, 'out', 'clips', ep)) : []) {
  const m = f.match(/^(.+)_(\d+\.?\d*)_(\d+\.?\d*)\.mp4$/); if (!m) continue;
  fs.copyFileSync(path.join(ROOT, 'out', 'clips', ep, f), path.join(out, f)); clips[m[1]] = { file: f, t0: +m[2], t1: +m[3] };
}
const sc = (EP.scenes || []).find(x => x.type === 'scenplay');
const data = { ep, dur, segs, v2, clips, home: EP.home, away: EP.away, lineup: EP.lineup, opp: EP.opp, cold: EP.cold, plan3d: EP.plan3d, t3: EP.t3, plays: sc ? sc.items.map(i => ({ t: i.t, tab: i.tab, play: i.play })) : [], kicker: EP.kicker, infoLine: EP.infoLine, brand: EP.brand };
fs.writeFileSync(path.join(out, 'ep.json'), JSON.stringify(data));
// fontlar
const fd = path.join(ROOT, 'futbol', 'remotion', 'public', 'fonts'); fs.mkdirSync(fd, { recursive: true });
for (const [dir, w] of [['playfair-display', 900], ['manrope', 700], ['manrope', 800], ['jetbrains-mono', 700], ['unbounded', 700], ['unbounded', 800]])
  for (const sub of ['latin', 'latin-ext']) { const f = `${dir}-${sub}-${w}-normal.woff2`; const p = path.join(ROOT, 'fonts', `fontsource-${dir}`, 'files', f); if (fs.existsSync(p)) fs.copyFileSync(p, path.join(fd, f)); }
console.log(`hazır: ${out} · ${dur.toFixed(1)} sn · ${v2.length} bölüm · klipler: ${Object.keys(clips).join(', ') || 'yok'}`);
