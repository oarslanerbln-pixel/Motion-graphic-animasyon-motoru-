// Taktik3D (Three.js) kliplerini bölüm zamanına hizalı üretir → out/clips/<ep>/<ad>_<t0>_<t1>.mp4 (Bolum bunları cold/plan/scen olarak oynatır)
//   node futbol/remotion/prep.mjs --ep bjk_usg && node futbol/remotion/t3clips.mjs --ep bjk_usg [--only scen] [--frames-test]
// Veri dosyasında: t3: { cold: [{play:'cold'}], plan: [{play:'plan3d'}], scen: [{play:0, s:25, bar:{...}}, ...] }
// plan3d adımlarında `s` (+`off`) seg çapası: adım o segmentin başında başlar; süreler seslendirmeden hesaplanır.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const RM = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(RM, '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ep = arg('--ep', 'bjk_usg'), only = arg('--only', null);
const D = JSON.parse(fs.readFileSync(path.join(RM, 'public', ep, 'ep.json'), 'utf8'));
if (!D.t3) { console.error('veride t3 yok'); process.exit(1); }
const segT = i => D.segs[i].t0, clips = D.v2.filter(s => s.k === 'clip');
const SLOW_EXTRA = 2.2 - .55;   // Taktik3D SLOW_V - SLOW_P
const win = {
  cold: [0, segT(1) + .9],
  plan: clips[0] && [clips[0].t0, clips[0].t1 + .5],
  scen: clips[1] && [clips[1].t0, clips[1].t1 + .5],
};
const out = path.join(ROOT, 'out', 'clips', ep), tmp = path.join(ROOT, 'out', 'clips', ep, '_t3'); fs.mkdirSync(tmp, { recursive: true });
const clone = o => JSON.parse(JSON.stringify(o));
const hasShot = pl => pl.steps.some(s => s.slow || s.shot || s.lob);

for (const [name, parts] of Object.entries(D.t3)) {
  if (only && only !== name) continue;
  const [W0, W1] = win[name]; const files = [];
  for (let i = 0; i < parts.length; i++) {
    const P = parts[i], ts = i === 0 ? W0 : segT(P.s) - .3, te = i + 1 < parts.length ? segT(parts[i + 1].s) - .3 : W1;
    let pl = clone(P.play === 'cold' ? D.cold.play : P.play === 'plan3d' ? D.plan3d : D.plays[P.play].play);
    if (pl.steps.some(s => s.s != null)) {            // seg çapalı adımlar
      const st = pl.steps.map(s => s.s != null ? segT(s.s) + (s.off || 0) : null);
      pl.steps.forEach((s, k) => { if (st[k] != null && st[k + 1] != null) s.d = +(st[k + 1] - st[k]).toFixed(3); if (s.d == null) s.d = .8; });
      pl.lead = +(st[0] - ts).toFixed(3);
    } else if (P.s != null) {                          // senaryo: segment penceresine sığdır
      const origin = segT(P.s) - .1, L = pl.steps.reduce((a, s) => a + s.d, 0);
      const target = (te - origin) - (hasShot(pl) ? SLOW_EXTRA : 0) - .45, sc = Math.min(1.15, Math.max(.6, target / L));
      pl.steps.forEach(s => s.d = +(s.d * sc).toFixed(3)); pl.lead = +(origin - ts).toFixed(3);
    } else pl.lead = P.lead ?? .6;
    const frames = Math.round((te - ts) * 30), f = path.join(tmp, `${name}_${i}.mp4`), pf = path.join(tmp, `${name}_${i}.json`);
    fs.writeFileSync(pf, JSON.stringify({ ep, play: pl, frames, bar: P.bar ? { ...P.bar, logo: false } : undefined }));
    console.log(`${name}[${i}] ${ts.toFixed(2)}→${te.toFixed(2)} (${frames} kare) lead ${pl.lead}`);
    const done = process.argv.includes('--resume') && fs.existsSync(f) && fs.existsSync(f + '.ok');
    if (!process.argv.includes('--dry') && !done) { execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Taktik3D', f, '--gl=swangle', '--concurrency=2', `--props=${pf}`, '--log=error'], { cwd: RM, stdio: 'inherit' }); fs.writeFileSync(f + '.ok', ''); }
    files.push(f);
  }
  if (process.argv.includes('--dry')) continue;
  for (const old of fs.readdirSync(out)) if (old.startsWith(name + '_') && old.endsWith('.mp4')) fs.unlinkSync(path.join(out, old));
  const lst = path.join(tmp, `${name}.txt`); fs.writeFileSync(lst, files.map(f => `file '${f}'`).join('\n'));
  const dst = path.join(out, `${name}_${W0.toFixed(2)}_${W1.toFixed(2)}.mp4`);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', dst], { stdio: 'inherit' });
  console.log('hazır:', dst);
}
