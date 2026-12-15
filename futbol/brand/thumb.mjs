// fildişi şablon: --style fildisi --fx .6 --hc "#A90432" --ac "#F4C20D" --l4 "8 ARALIK · 23:00"
// node futbol/brand/thumb.mjs --img out/x.jpg --l1 "PLAN NET" --l2 "BATUM'DA" --l3 "BEŞİKTAŞ × HAPOEL BEER SHEVA" --out out/thumb.jpg
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, serve, args, chromium } from '../lib.mjs';
const a = args({ img: '', l1: '', l2: '', l3: '', acc: '#C9A2FF', style: '', fx: '.55', fy: '.55', hc: '', ac: '', l4: '', mw: '520', team: '', tc1: '', tc2: '', base: '', sc: '', mono: '', b1: '', f1: '', b2: '', f2: '', bd1: '', bd2: '', bc: '', bf: '', bx: '', by: '', lc: '', y0: '', fs1: '', fs2: '', zoom: '', out: path.join(ROOT, 'out', 'thumb.jpg') });
// kulüp kimliği hazır ayarları (style=takim): docs/KIRKSEKIZ_V2.md §6d
const TEAM = {
  bjk: { tc1: '#FFFFFF', tc2: '#D9D9D9', base: '6,6,6', sc: '#0B0B0B,#F2F2F2', mono: '1' },
  gs:  { tc1: '#FFF4D6', tc2: '#FDB912', base: '46,4,14', sc: '#A90432,#FDB912' },
  fb:  { tc1: '#F4EFE6', tc2: '#FFED00', base: '8,14,42', sc: '#0E1E5B,#FFED00' },
  ts:  { tc1: '#F4EFE6', tc2: '#6CC4F0', base: '42,8,22', sc: '#7A1E3C,#6CC4F0' },
};
if (a.team && TEAM[a.team]) { if (!a.style) a.style = 'takim'; for (const [k, v] of Object.entries(TEAM[a.team])) if (!a[k]) a[k] = v; }
const rel = path.relative(ROOT, path.resolve(a.img));
const srv = await serve(); const b = await chromium.launch(); const pg = await b.newPage();
const q = new URLSearchParams({ img: '/' + rel, l1: a.l1, l2: a.l2, l3: a.l3, acc: a.acc, style: a.style, fx: a.fx, fy: a.fy, hc: a.hc, ac: a.ac, l4: a.l4, mw: a.mw, tc1: a.tc1, tc2: a.tc2, base: a.base, sc: a.sc, mono: a.mono, ...Object.fromEntries(['b1','f1','b2','f2','bd1','bd2','bc','bf','bx','by','lc','y0','fs1','fs2','zoom'].map(k => [k, a[k]])) });
await pg.goto(`${srv.base}/futbol/brand/thumb.html?${q}`); await pg.waitForFunction('window.DONE', null, { timeout: 20000 });
fs.writeFileSync(a.out, Buffer.from((await pg.evaluate('window.DONE')).split(',')[1], 'base64')); console.log(a.out);
await b.close(); srv.close();
