// KIRK SEKİZ v2 — Remotion bölüm kurgusu (docs/KIRKSEKIZ_V2.md).
// Tüm zamanlar saniye; seslendirme zamanları (TL) ve kelime zamanları prep.mjs'den gelir. Deterministik: yalnızca kare numarasına bağlı.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, continueRender, delayRender } from 'remotion';

const FPS = 30;
const NAVY = '#0B1324', NAVY2 = '#14213D', IVORY = '#F4EFE6', GOLD = '#D4AF5A', MUTE = 'rgba(244,239,230,.62)';
const SERIF = "'Playfair Display'", SANS = 'Manrope', MONO = "'JetBrains Mono'";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const win = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eOut = (t: number) => 1 - Math.pow(1 - t, 3);
const eBack = (t: number) => { const c = 1.6, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lowTR = (s: string) => s.toLocaleLowerCase('tr-TR').normalize('NFC');

// kelime zamanı: replik si içinde key ile başlayan ilk kelimenin başı
function wT(D, si: number, key?: string) {
  const s = D.segs[si]; if (!s) return 0; if (!key) return s.t0;
  const k = lowTR(key); const w = s.words.find(w => lowTR(w.w).replace(/[^\p{L}\d']/gu, '').startsWith(k));
  return w ? w.t0 : s.t0;
}

// ---------- ortak katmanlar ----------
const Fonts: React.FC = () => {
  const [h] = useState(() => delayRender('fontlar'));
  useEffect(() => {
    const css = [['Playfair Display', 'playfair-display', 900], ['Manrope', 'manrope', 700], ['Manrope', 'manrope', 800], ['JetBrains Mono', 'jetbrains-mono', 700]]
      .flatMap(([fam, dir, w]) => [['latin', 'U+0000-00FF,U+0131,U+2000-206F'], ['latin-ext', 'U+0100-02BA,U+1E00-1E9F']]
        .map(([sub, r]) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(${staticFile(`fonts/${dir}-${sub}-${w}-normal.woff2`)});unicode-range:${r}}`)).join('');
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    Promise.all(['900 40px "Playfair Display"', '700 40px Manrope', '800 40px Manrope', '700 40px "JetBrains Mono"'].map(f => document.fonts.load(f, 'AzİıŞşĞğÜüÖöÇç09')))
      .then(() => continueRender(h));
  }, []);
  return null;
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: .10, pointerEvents: 'none' }}>
    <svg width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed={f % 12} /></filter>
      <rect width="100%" height="100%" filter="url(#g)" /></svg></AbsoluteFill>);
};
const Vignette: React.FC = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)', pointerEvents: 'none' }} />;

const Brand: React.FC<{ V: boolean }> = ({ V }) => (
  <div style={{ position: 'absolute', left: V ? 60 : 64, top: V ? 70 : 48, display: 'flex', alignItems: 'center', gap: 14, opacity: .92 }}>
    <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: IVORY, letterSpacing: -1, position: 'relative' }}>48
      <span style={{ position: 'absolute', right: -9, top: 6, width: 8, height: 8, borderRadius: 4, background: GOLD }} /></span>
    <span style={{ width: 2, height: 30, background: 'rgba(244,239,230,.4)', marginLeft: 6 }} />
    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 19, color: IVORY, letterSpacing: 3 }}>KIRK SEKİZ</span>
  </div>);

// kelime kelime açılan dev başlık
const Big: React.FC<{ T: number; items: { t: string; at: number; c?: string }[]; size?: number; x?: number; y?: number; align?: any; lh?: number }> =
  ({ T, items, size = 150, x = 110, y = 300, align = 'left', lh = 1.0 }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y, textAlign: align }}>
    {items.map((it, i) => { const p = win(T, it.at, it.at + .45), e = eOut(p);
      return (<div key={i} style={{ overflow: 'hidden', lineHeight: lh, paddingBottom: size * .06 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, color: it.c || IVORY, transform: `translateY(${(1 - e) * 105}%)`, opacity: p > 0 ? 1 : 0,
          filter: `blur(${(1 - e) * 8}px)`, textShadow: '0 8px 40px rgba(0,0,0,.45)', letterSpacing: -1 }}>{it.t}</div></div>); })}
  </div>);

const Chip: React.FC<{ T: number; at: number; text: string; c?: string; big?: boolean; style?: any }> = ({ T, at, text, c = GOLD, big, style }) => {
  const p = eOut(win(T, at, at + .35)); if (p <= 0) return null;
  return (<div style={{ display: 'inline-block', padding: big ? '14px 28px' : '10px 22px', borderRadius: 999, border: `2px solid ${c}`, background: 'rgba(11,19,36,.55)',
    fontFamily: MONO, fontWeight: 700, fontSize: big ? 30 : 24, letterSpacing: 4, color: c, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, backdropFilter: 'blur(6px)', ...style }}>{text}</div>);
};

const Photo: React.FC<{ src: string; T: number; t0: number; t1: number; move?: string; fx?: number; dim?: number; tint?: string }> =
  ({ src, T, t0, t1, move = 'in', fx = 50, dim = .45, tint }) => {
  const u = win(T, t0, t1 + .5); let s = 1.06 + .12 * u, tx = 0, ty = 0;
  if (move === 'out') s = 1.18 - .12 * u; if (move === 'left') tx = 3 - 6 * u; if (move === 'up') { s = 1.2; ty = 4 - 8 * u; }
  return (<AbsoluteFill style={{ overflow: 'hidden' }}>
    <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx}% 50%`, transform: `scale(${s}) translate(${tx}%, ${ty}%)` }} />
    <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(11,19,36,${dim + .4}) 0%, rgba(11,19,36,${dim}) 45%, rgba(11,19,36,${dim * .3}) 100%)` }} />
    {tint ? <AbsoluteFill style={{ background: tint, mixBlendMode: 'soft-light', opacity: .55 }} /> : null}
  </AbsoluteFill>);
};

const Glow: React.FC<{ c1: string; c2?: string; T: number }> = ({ c1, c2, T }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${70 + 6 * Math.sin(T * .4)}% 30%, ${c1}66 0%, transparent 45%), radial-gradient(circle at 15% 85%, ${(c2 || c1)}44 0%, transparent 40%), ${NAVY}` }} />);

// karaoke altyazı v2: büyük, en fazla 2 satır, etkin kelime altın
const Captions: React.FC<{ D: any; T: number; V: boolean }> = ({ D, T, V }) => {
  const s = D.segs.find(s => T >= s.t0 - .15 && T <= s.t1 + .3); if (!s) return null;
  const maxC = V ? 22 : 40, lines: number[][] = []; let cur: number[] = [], n = 0;
  s.words.forEach((w, i) => { if (cur.length && n + w.w.length + 1 > maxC) { lines.push(cur); cur = []; n = 0; } cur.push(i); n += w.w.length + 1; });
  if (cur.length) lines.push(cur);
  let wi = s.words.findIndex(w => T < w.t1); if (wi < 0) wi = s.words.length - 1;
  const li = Math.max(0, lines.findIndex(l => l.includes(wi))), page = lines.slice(li - (li % 2), li - (li % 2) + 2);
  const a = win(T, s.t0 - .15, s.t0) * (1 - win(T, s.t1 + .1, s.t1 + .3));
  return (<div style={{ position: 'absolute', left: 0, right: 0, bottom: V ? 300 : 70, textAlign: 'center', opacity: a }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: -60, bottom: -70, background: 'linear-gradient(180deg, rgba(11,19,36,0), rgba(11,19,36,.75) 45%, rgba(11,19,36,.85))', zIndex: -1 }} />
    {page.map((l, k) => (<div key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: V ? 64 : 54, lineHeight: 1.18 }}>
      {l.map(i => { const w = s.words[i], on = T >= w.t0 && T < w.t1 + .05, past = T >= w.t1;
        return <span key={i} style={{ color: on ? GOLD : past ? 'rgba(244,239,230,.92)' : 'rgba(244,239,230,.42)', display: 'inline-block', margin: '0 .16em',
          transform: on ? 'translateY(-3px) scale(1.04)' : 'none', textShadow: on ? '0 0 22px rgba(212,175,90,.45)' : '0 2px 10px rgba(0,0,0,.5)' }}>{w.w}</span>; })}
    </div>))}
  </div>);
};

// bölüm girişi: altın şerit süpürür, içerik soldan maskeyle açılır
const Wipe: React.FC<{ children: any; first?: boolean }> = ({ children, first }) => {
  const f = useCurrentFrame(); if (first) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = Easing.bezier(.7, 0, .2, 1)(cl(f / 12)), bar = cl(f / 14);
  return (<AbsoluteFill style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{children}
    <div style={{ position: 'absolute', top: 0, bottom: 0, width: 10, left: `${p * 100}%`, background: GOLD, opacity: 1 - bar, boxShadow: `0 0 40px ${GOLD}` }} /></AbsoluteFill>);
};

// ---------- bölümler ----------
function useT(t0: number) { return t0 + useCurrentFrame() / FPS; }

const Hook = ({ D, S, ep, V }) => {
  const T = useT(S.t0), s1 = D.segs[S.seg[0] + 1].t0 - .2, cold = D.clips.cold;
  return (<AbsoluteFill style={{ background: NAVY }}>
    {T < s1 + .6 && (cold ? <Sequence from={0}><AbsoluteFill style={{ opacity: 1 - win(T, s1, s1 + .5) }}>
        <OffthreadVideo src={staticFile(`${ep}/${cold.file}`)} startFrom={Math.round((S.t0 - cold.t0) * FPS)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(11,19,36,.85), rgba(11,19,36,.25))' }} /></AbsoluteFill></Sequence>
      : <Photo src={staticFile(`${ep}/${S.img}`)} T={T} t0={S.t0} t1={s1} />)}
    {T < s1 + .4 && <div style={{ opacity: 1 - win(T, s1, s1 + .3) }}>
      <Big T={T} items={[{ t: S.big[0], at: wT(D, S.seg[0], 'bir') }, { t: S.big[1], at: wT(D, S.seg[0], 'galibiyet'), c: GOLD }]} size={V ? 170 : 190} y={V ? 520 : 250} /></div>}
    {T >= s1 && <AbsoluteFill style={{ opacity: win(T, s1, s1 + .4) }}>
      <Photo src={staticFile(`${ep}/${S.img}`)} T={T} t0={s1} t1={S.t1} move="in" dim={.35} />
      <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 380 : 210 }}><Chip T={T} at={s1 + .1} text={D.kicker} /></div>
      <Big T={T} items={[{ t: D.home.name, at: s1 + .25 }, { t: '× ' + D.away.name, at: s1 + .55, c: GOLD }]} size={V ? 110 : 130} y={V ? 470 : 290} />
      <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 800 : 640 }}><Chip T={T} at={wT(D, S.seg[0] + 1, 'saat')} text={S.sub} c={IVORY} big /></div>
    </AbsoluteFill>}
  </AbsoluteFill>);
};

const Stakes = ({ D, S, V }) => {
  const T = useT(S.t0), [a, b, c] = [S.seg[0], S.seg[0] + 1, S.seg[0] + 2];
  const win12 = wT(D, c, 'kazanırsa'), cnt = Math.round(interpolate(T, [win12, win12 + 1], [S.pts, S.win], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const W = V ? 960 : 1500, x0 = V ? 60 : 210, slot = W / 24, ty = V ? 1050 : 640, tp = eOut(win(T, D.segs[b].t0, D.segs[b].t0 + .8));
  return (<AbsoluteFill><Glow c1={D.home.c1} c2={D.home.c2} T={T} />
    <Big T={T} items={[{ t: 'NEDEN', at: S.t0 + .15 }, { t: 'ÖNEMLİ?', at: S.t0 + .35, c: GOLD }]} size={V ? 120 : 110} y={V ? 260 : 140} />
    <div style={{ position: 'absolute', right: V ? 60 : 150, top: V ? 560 : 170, textAlign: 'right', opacity: eOut(win(T, D.segs[a].t0, D.segs[a].t0 + .4)) }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 5, color: T >= win12 ? GOLD : MUTE }}>{T >= win12 ? 'KAZANIRSA' : 'ŞU AN'}</div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 210, lineHeight: 1, color: T >= win12 ? GOLD : IVORY }}>{cnt}<span style={{ fontSize: 60, marginLeft: 16 }}>PUAN</span></div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: IVORY }}>{S.rank}. SIRA · 4 MAÇ</div>
    </div>
    <div style={{ opacity: tp }}>
      {Array.from({ length: 24 }).map((_, i) => { const top8 = i < 8, me = i === S.rank - 1, d = eOut(win(T, D.segs[b].t0 + i * .02, D.segs[b].t0 + .3 + i * .02));
        return <div key={i} style={{ position: 'absolute', left: x0 + i * slot + 3, top: ty + (1 - d) * 30, width: slot - 6, height: me ? 70 : 52, borderRadius: 8,
          background: me ? D.home.c1 : top8 ? 'rgba(212,175,90,.55)' : 'rgba(244,239,230,.14)', border: me ? `3px solid ${D.home.c2}` : 'none', opacity: d,
          boxShadow: me ? `0 0 ${20 + 14 * Math.sin(T * 5)}px ${D.home.c2}` : 'none', marginTop: me ? -9 : 0 }} />; })}
      <div style={{ position: 'absolute', left: x0, top: ty - 56, width: slot * 8, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: GOLD }}>İLK 8 · DOĞRUDAN SON 16</div>
      <div style={{ position: 'absolute', left: x0 + slot * 8, top: ty - 56, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: MUTE }}>9–24 · PLAY-OFF</div>
      <div style={{ position: 'absolute', left: x0 + (S.rank - 1) * slot - 8, top: ty + 82, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: IVORY }}>{D.home.short}</div>
    </div>
  </AbsoluteFill>);
};

const Rival = ({ D, S, ep, V }) => {
  const T = useT(S.t0), s = S.seg[0], at = [D.segs[s + 1].t0, D.segs[s + 1].t0 + 1.4, D.segs[s + 2].t0, D.segs[s + 3].t0];
  return (<AbsoluteFill><Photo src={staticFile(`${ep}/${S.img}`)} T={T} t0={S.t0} t1={S.t1} move="left" dim={.4} tint={D.away.c1} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 330 : 170 }}><Chip T={T} at={S.t0 + .1} text="RAKİBİ TANI" c={D.away.ring} /></div>
    <Big T={T} items={[{ t: S.name, at: wT(D, s, 'jablonec') }]} size={V ? 130 : 170} y={V ? 420 : 250} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 640 : 470, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      {S.facts.map((f, i) => <Chip key={i} T={T} at={at[i] ?? at[0]} text={f} c={i === S.facts.length - 1 ? GOLD : IVORY} big />)}
    </div>
  </AbsoluteFill>);
};

const Wow = ({ D, S, V }) => {
  const T = useT(S.t0), s = S.seg[0], tn = wT(D, s, 'sekiz'), t2 = D.segs[s + 1].t0;
  const n = Math.round(interpolate(T, [tn - .2, tn + .8], [0, S.nums[0].v], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const flash = 1 - win(T, t2, t2 + .5);
  return (<AbsoluteFill><Glow c1={D.home.c2} c2={D.home.c1} T={T} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 380 : 150, textAlign: 'center' }}><Chip T={T} at={S.t0 + .1} text="ASIL İLGİNÇ KISIM" big /></div>
    {T < tn - .3 && <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 600 : 250, textAlign: 'center', opacity: eOut(win(T, S.t0 + .4, S.t0 + .9)) * (1 - win(T, tn - .6, tn - .3)),
      transform: `scale(${1 + .05 * Math.sin(T * 5)})`, fontFamily: SERIF, fontWeight: 900, fontSize: V ? 380 : 420, lineHeight: .9, color: GOLD, textShadow: '0 0 50px rgba(212,175,90,.4)' }}>?</div>}
    {T < t2 ? <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 560 : 260, textAlign: 'center', opacity: eOut(win(T, tn - .3, tn)) }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: V ? 360 : 400, lineHeight: .9, color: IVORY }}>{n}<span style={{ fontSize: 120, color: GOLD, marginLeft: 20 }}>{S.nums[0].u}</span></div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: MUTE }}>{S.nums[0].s}</div></div>
    : <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 560 : 250, textAlign: 'center', transform: `scale(${1 + .25 * flash})` }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: V ? 300 : 360, lineHeight: .9, color: GOLD, textShadow: `0 0 ${60 * flash + 20}px rgba(212,175,90,.6)` }}>{S.nums[1].pre}<span style={{ fontSize: 160 }}>'</span></div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: IVORY, marginTop: 10 }}>{S.nums[1].s}</div></div>}
    <AbsoluteFill style={{ background: '#fff', opacity: .35 * flash * (T >= t2 ? 1 : 0) }} />
  </AbsoluteFill>);
};

const Clip = ({ D, S, ep, V, name }) => {
  const T = useT(S.t0), c = D.clips[name];
  const cur = S.steps.filter(([si]) => T >= D.segs[si].t0 - .1).length - 1;
  return (<AbsoluteFill style={{ background: NAVY }}>
    {c ? <OffthreadVideo src={staticFile(`${ep}/${c.file}`)} startFrom={Math.max(0, Math.round((S.t0 - c.t0) * FPS))} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      : <Glow c1={D.home.c1} T={T} />}
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,19,36,.75) 0%, rgba(11,19,36,0) 30%)' }} />
    <Big T={T} items={[{ t: S.title, at: S.t0 + .15 }]} size={V ? 80 : 74} y={V ? 190 : 120} x={V ? 60 : 110} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 310 : 225, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      {S.steps.map(([si, lab], i) => <Chip key={i} T={T} at={D.segs[si].t0 - .1} text={`${i + 1} · ${lab}`} c={i === cur ? GOLD : MUTE} />)}
    </div>
  </AbsoluteFill>);
};

const Players = ({ D, S, ep, V }) => {
  const T = useT(S.t0), cards = S.cards, k = cards.filter(c => T >= D.segs[c.s].t0 - .15).length - 1;
  if (k < 0) return (<AbsoluteFill><Photo src={staticFile(`${ep}/${cards[0].img}`)} T={T} t0={S.t0} t1={S.t1} dim={.6} />
    <Big T={T} items={[{ t: '3 KİLİT', at: S.t0 + .15 }, { t: 'İSİM', at: S.t0 + .35, c: GOLD }]} size={V ? 170 : 180} y={V ? 520 : 250} /></AbsoluteFill>);
  const c = cards[k], t0 = D.segs[c.s].t0 - .15, t1 = k + 1 < cards.length ? D.segs[cards[k + 1].s].t0 : S.t1;
  return (<AbsoluteFill key={k}><Photo src={staticFile(`${ep}/${c.img}`)} T={T} t0={t0} t1={t1} move={k % 2 ? 'out' : 'in'} dim={.35} fx={70} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 360 : 200, fontFamily: MONO, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: GOLD, opacity: eOut(win(T, t0, t0 + .3)) }}>
      {String(k + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}</div>
    <Big T={T} items={[{ t: c.nm, at: t0 + .1 }]} size={V ? 140 : 170} y={V ? 420 : 250} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 640 : 470 }}><Chip T={T} at={t0 + .45} text={c.stat} big /></div>
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 740 : 560, width: V ? 900 : 760, fontFamily: SANS, fontWeight: 800, fontSize: V ? 48 : 44, color: IVORY,
      opacity: eOut(win(T, t0 + .7, t1 - .2 > t0 + 1 ? t0 + 1.1 : t0 + 1)) }}>{c.line}</div>
  </AbsoluteFill>);
};

const Crowd = ({ D, S, ep, V }) => {
  const T = useT(S.t0), s = S.seg[0], tc = D.segs[s + 1].t0, shake = T >= tc ? Math.sin(T * 40) * 3 * (1 - win(T, tc, tc + .8)) : 0;
  return (<AbsoluteFill><Photo src={staticFile(`${ep}/${S.img}`)} T={T} t0={S.t0} t1={S.t1} move="up" dim={.3} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 360 : 200 }}><Chip T={T} at={S.t0 + .1} text="PAPARA PARK · TRİBÜN" /></div>
    {T < tc ? <Big T={T} items={[{ t: 'AVRUPA', at: wT(D, s, 'avrupa') }, { t: 'GECESİ', at: wT(D, s, 'avrupa') + .2, c: GOLD }]} size={V ? 150 : 160} y={V ? 450 : 270} />
      : <div style={{ transform: `translate(${shake}px, ${-shake}px)` }}><Big T={T} items={[{ t: S.chant[0], at: wT(D, s + 1, 'karadeniz') }, { t: S.chant[1], at: wT(D, s + 1, 'fırtınası'), c: GOLD }]} size={V ? 130 : 170} y={V ? 450 : 260} /></div>}
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 900 : 660 }}><Chip T={T} at={D.segs[s + 2].t0} text={S.wx} c={IVORY} big /></div>
  </AbsoluteFill>);
};

const Fav = ({ D, S, V }) => {
  const T = useT(S.t0), ta = wT(D, S.seg[0], 'ama');
  return (<AbsoluteFill><Glow c1={D.home.c1} c2={D.away.c1} T={T} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 380 : 220 }}><Chip T={T} at={S.t0 + .1} text="FAVORİ" big /></div>
    <Big T={T} items={[{ t: S.fav, at: wT(D, S.seg[0], 'belli') }]} size={V ? 110 : 160} y={V ? 480 : 300} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 700 : 520, fontFamily: SANS, fontWeight: 800, fontSize: V ? 52 : 56, color: D.away.ring,
      opacity: eOut(win(T, ta, ta + .4)), transform: `translateX(${(1 - eOut(win(T, ta, ta + .4))) * -40}px)` }}>{S.but}</div>
  </AbsoluteFill>);
};

const Outro = ({ D, S, V }) => {
  const T = useT(S.t0), s = S.seg[0], tc = D.segs[s + 1].t0, te = D.segs[s + 2].t0, bp = eBack(win(T, te, te + .6));
  return (<AbsoluteFill><Glow c1={D.home.c1} c2={D.home.c2} T={T} />
    {T < te ? <>
      <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 380 : 220 }}><Chip T={T} at={S.t0 + .1} text={S.next} big /></div>
      {T >= tc && <Big T={T} items={[{ t: 'HAYDİ', at: tc }, { t: 'BORDO MAVİ', at: tc + .3, c: GOLD }]} size={V ? 150 : 180} y={V ? 480 : 300} />}
    </> : <>
      <Big T={T} items={[{ t: 'TAHMİN', at: te }, { t: 'LİGİ', at: te + .15, c: GOLD }]} size={V ? 140 : 130} y={V ? 260 : 110} align="center" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 700 : 450, display: 'flex', justifyContent: 'center', gap: 40, alignItems: 'center', transform: `scale(${cl(bp, 0, 1.1)})` }}>
        {[D.home.short, '–', D.away.short].map((t, i) => i === 1 ? <div key={i} style={{ fontFamily: SERIF, fontSize: 90, color: IVORY }}>–</div> :
          <div key={i} style={{ width: 190, height: 190, borderRadius: 28, border: `3px solid ${i ? D.away.ring : D.home.c2}`, background: 'rgba(244,239,230,.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 110, color: GOLD, lineHeight: 1, opacity: .75 + .25 * Math.sin(T * 4 + i) }}>?</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: MUTE }}>{t}</div></div>)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 980 : 690, textAlign: 'center' }}><Chip T={T} at={te + .8} text="YORUMLARA YAZ · @KIRKSEKIZ48" big /></div>
    </>}
  </AbsoluteFill>);
};

const MAP = { hook: Hook, stakes: Stakes, rival: Rival, wow: Wow, players: Players, crowd: Crowd, fav: Fav, outro: Outro };

export const Bolum: React.FC<{ ep: string; data: any; vertical: boolean }> = ({ ep, data: D, vertical: V }) => {
  const f = useCurrentFrame(), T = f / FPS;
  if (!D) return null;
  let clipN = 0;
  return (<AbsoluteFill style={{ background: NAVY }}>
    <Fonts />
    {D.segs.length && <Audio src={staticFile(`${ep}/mix.wav`)} />}
    {D.v2.map((S, i) => {
      const C = S.k === 'clip' ? null : MAP[S.k]; const name = S.k === 'clip' ? ['plan', 'scen'][clipN++] : null;
      const from = Math.round(S.t0 * FPS), dur = Math.round((S.t1 - S.t0) * FPS) + 14;
      return (<Sequence key={i} from={from} durationInFrames={dur}>
        <Wipe first={i === 0}>{C ? <C D={D} S={S} ep={ep} V={V} /> : <Clip D={D} S={S} ep={ep} V={V} name={name} />}</Wipe>
      </Sequence>);
    })}
    <Brand V={V} />
    <Captions D={D} T={T} V={V} />
    <Vignette /><Grain />
    <AbsoluteFill style={{ background: '#000', opacity: win(T, D.dur - .7, D.dur) }} />
  </AbsoluteFill>);
};
