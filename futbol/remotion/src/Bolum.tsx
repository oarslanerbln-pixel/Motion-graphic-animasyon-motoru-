// KIRK SEKİZ v2 — Remotion bölüm kurgusu (docs/KIRKSEKIZ_V2.md).
// Tüm zamanlar saniye; seslendirme zamanları (TL) ve kelime zamanları prep.mjs'den gelir. Deterministik: yalnızca kare numarasına bağlı.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, continueRender, delayRender } from 'remotion';

const FPS = 30;
// ---------- stil (look) sistemi: gece (v2 varsayılan) · yayin (yayın grafiği) · kolaj (fanzin) ----------
let NAVY = '#0B1324', IVORY = '#F4EFE6', GOLD = '#D4AF5A', MUTE = 'rgba(244,239,230,.62)', FAINT = 'rgba(244,239,230,.14)', SHADE = '11,19,36';
let SERIF = "'Playfair Display'", SANS = 'Manrope', MONO = "'JetBrains Mono'";
let LOOK = 'gece', C1 = '#7B1E3B', C2 = '#5BB4E5';
function setLook(look: string, D) {
  LOOK = look || 'gece'; C1 = D.home.c1; C2 = D.home.c2;
  NAVY = '#0B1324'; IVORY = '#F4EFE6'; GOLD = '#D4AF5A'; MUTE = 'rgba(244,239,230,.62)'; FAINT = 'rgba(244,239,230,.14)'; SHADE = '11,19,36';
  SERIF = "'Playfair Display'"; SANS = 'Manrope'; MONO = "'JetBrains Mono'";
  if (LOOK === 'yayin') { NAVY = '#1A2742'; SHADE = '16,24,42'; GOLD = '#FFD23F'; SERIF = "'Unbounded'"; }
  if (LOOK === 'kolaj') { NAVY = '#EDE6D6'; IVORY = '#17150F'; GOLD = D.home.c1; MUTE = 'rgba(23,21,15,.62)'; FAINT = 'rgba(23,21,15,.12)'; SHADE = '237,230,214'; }
}
const isY = () => LOOK === 'yayin', isK = () => LOOK === 'kolaj';
const rot = (i: number) => [-1.6, 1.1, -.7, 1.5][i % 4];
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
    const css = [['Playfair Display', 'playfair-display', 900], ['Manrope', 'manrope', 700], ['Manrope', 'manrope', 800], ['JetBrains Mono', 'jetbrains-mono', 700], ['Unbounded', 'unbounded', 800], ['Unbounded', 'unbounded', 700]]
      .flatMap(([fam, dir, w]) => [['latin', 'U+0000-00FF,U+0131,U+2000-206F'], ['latin-ext', 'U+0100-02BA,U+1E00-1E9F']]
        .map(([sub, r]) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(${staticFile(`fonts/${dir}-${sub}-${w}-normal.woff2`)});unicode-range:${r}}`)).join('');
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    Promise.all(['900 40px "Playfair Display"', '700 40px Manrope', '800 40px Manrope', '700 40px "JetBrains Mono"', '800 40px Unbounded'].map(f => document.fonts.load(f, 'AzİıŞşĞğÜüÖöÇç09')))
      .then(() => continueRender(h));
  }, []);
  return null;
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{ mixBlendMode: isK() ? 'multiply' : 'overlay', opacity: isK() ? .22 : .05, pointerEvents: 'none' }}>
    <svg width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency={isK() ? '.6' : '.85'} numOctaves="2" seed={isK() ? 3 : f % 12} /></filter>
      <rect width="100%" height="100%" filter="url(#g)" /></svg></AbsoluteFill>);
};
const Vignette: React.FC = () => <AbsoluteFill style={{ background: isK() ? 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(90,60,20,.22) 100%)'
  : isY() ? 'none' : 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 65%, rgba(0,0,0,.2) 100%)', pointerEvents: 'none' }} />;

const Brand: React.FC<{ V: boolean }> = ({ V }) => (
  <div style={{ position: 'absolute', left: V ? 60 : 64, top: V ? 70 : 48, display: 'flex', alignItems: 'center', gap: 14, opacity: .92 }}>
    <span style={{ fontFamily: "'Playfair Display'", fontWeight: 900, fontSize: 40, color: IVORY, letterSpacing: -1, position: 'relative' }}>48
      <span style={{ position: 'absolute', right: -9, top: 6, width: 8, height: 8, borderRadius: 4, background: isK() ? C1 : '#D4AF5A' }} /></span>
    <span style={{ width: 2, height: 30, background: FAINT, marginLeft: 6 }} />
    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 19, color: IVORY, letterSpacing: 3 }}>KIRK SEKİZ</span>
  </div>);

// dev başlık: gece = maskeyle yükselen serif · yayin = eğik renk bloklarında kalın sans · kolaj = yırtık kâğıt şeritlerinde serif
const Big: React.FC<{ T: number; items: { t: string; at: number; c?: string; bg?: string }[]; size?: number; x?: number; y?: number; align?: any; lh?: number }> =
  ({ T, items, size = 150, x = 110, y = 300, align = 'left', lh = 1.0 }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y, textAlign: align }}>
    {items.map((it, i) => { const p = win(T, it.at, it.at + .45), e = eOut(p);
      if (isY()) { const bg = it.bg || (it.c ? GOLD : C1), fg = it.c ? '#070B14' : '#FFFFFF', sp = eOut(win(T, it.at, it.at + .25)), tp = eOut(win(T, it.at + .12, it.at + .45));
        return (<div key={i} style={{ display: align === 'center' ? 'block' : 'block', marginBottom: size * .08 }}>
          <div style={{ display: 'inline-block', position: 'relative', transform: 'skewX(-9deg)', padding: `${size * .04}px ${size * .22}px ${size * .1}px`, opacity: p > 0 ? 1 : 0 }}>
            <div style={{ position: 'absolute', inset: 0, background: bg, transform: `scaleX(${sp})`, transformOrigin: 'left', boxShadow: '0 14px 40px rgba(0,0,0,.45)' }} />
            <div style={{ position: 'relative', fontFamily: "'Unbounded'", fontWeight: 800, fontSize: size * .78, lineHeight: 1.05, color: fg, letterSpacing: -1,
              transform: `translateX(${(1 - tp) * -60}px) skewX(9deg) skewX(-6deg)`, opacity: tp, textTransform: 'uppercase' }}>{String(it.t).toLocaleUpperCase('tr-TR')}</div></div></div>); }
      if (isK()) { const pp = eBack(cl(p * 1.2));
        return (<div key={i} style={{ marginBottom: size * .06 }}>
          <div style={{ display: 'inline-block', background: '#FBF8F1', padding: `${size * .02}px ${size * .14}px ${size * .06}px`, boxShadow: '4px 8px 18px rgba(60,40,10,.28)',
            transform: `rotate(${rot(i) * (2 - cl(pp))}deg) scale(${cl(pp, 0, 1.08)})`, opacity: p > 0 ? 1 : 0,
            clipPath: 'polygon(0 4%, 3% 0, 20% 3%, 45% 0, 70% 4%, 97% 0, 100% 6%, 99% 94%, 100% 100%, 75% 97%, 50% 100%, 22% 96%, 2% 100%, 0 92%)' }}>
            <div style={{ fontFamily: "'Playfair Display'", fontWeight: 900, fontSize: size * .9, lineHeight: 1.02, color: it.c ? C1 : '#17150F', letterSpacing: -1 }}>{it.t}</div></div></div>); }
      return (<div key={i} style={{ overflow: 'hidden', lineHeight: lh, paddingBottom: size * .06 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: size, color: it.c || IVORY, transform: `translateY(${(1 - e) * 105}%)`, opacity: p > 0 ? 1 : 0,
          filter: `blur(${(1 - e) * 8}px)`, textShadow: '0 8px 40px rgba(0,0,0,.45)', letterSpacing: -1 }}>{it.t}</div></div>); })}
  </div>);

const Chip: React.FC<{ T: number; at: number; text: string; c?: string; big?: boolean; style?: any }> = ({ T, at, text, c = GOLD, big, style }) => {
  const p = eOut(win(T, at, at + .35)); if (p <= 0) return null;
  if (isY()) return (<div style={{ display: 'inline-block', padding: big ? '12px 26px' : '9px 20px', background: c === MUTE ? 'rgba(255,255,255,.14)' : c, transform: `skewX(-9deg) translateX(${(1 - p) * -30}px)`,
    fontFamily: MONO, fontWeight: 700, fontSize: big ? 30 : 24, letterSpacing: 3, color: c === MUTE || c === IVORY ? (c === IVORY ? '#070B14' : '#FFFFFF') : '#070B14', opacity: p, ...style }}>{text}</div>);
  if (isK()) return (<div style={{ display: 'inline-block', padding: big ? '10px 24px' : '7px 18px', border: `3px double ${c === MUTE ? 'rgba(23,21,15,.5)' : c}`, background: 'rgba(251,248,241,.7)',
    fontFamily: MONO, fontWeight: 700, fontSize: big ? 30 : 24, letterSpacing: 4, color: c === MUTE ? 'rgba(23,21,15,.55)' : c, opacity: p, transform: `rotate(${-2.5 + (text.length % 5)}deg) scale(${1.3 - .3 * p})`, ...style }}>{text}</div>);
  return (<div style={{ display: 'inline-block', padding: big ? '14px 28px' : '10px 22px', borderRadius: 999, border: `2px solid ${c}`, background: 'rgba(11,19,36,.55)',
    fontFamily: MONO, fontWeight: 700, fontSize: big ? 30 : 24, letterSpacing: 4, color: c, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, backdropFilter: 'blur(6px)', ...style }}>{text}</div>);
};

// kolajda fotoğraf/klip: yamuk duran baskı kartı + bant parçaları
const Card: React.FC<{ children: any; k?: number; V?: boolean }> = ({ children, k = 0, V }) => (
  <div style={{ position: 'absolute', left: V ? '6%' : '38%', right: V ? '6%' : '4%', top: V ? '30%' : '9%', bottom: V ? '30%' : '20%', transform: `rotate(${rot(k + 1)}deg)`,
    background: '#FBF8F1', padding: 14, boxShadow: '8px 16px 34px rgba(60,40,10,.35)' }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>{children}</div>
    {[[-4, -18, -8], [92, -16, 10]].map(([l, t, r], i) => <div key={i} style={{ position: 'absolute', left: `${l}%`, top: t, width: 130, height: 38, background: 'rgba(235,224,190,.75)', transform: `rotate(${r}deg)`, boxShadow: '0 2px 4px rgba(0,0,0,.1)' }} />)}
  </div>);

const Photo: React.FC<{ src: string; T: number; t0: number; t1: number; move?: string; fx?: number; dim?: number; tint?: string; V?: boolean }> =
  ({ src, T, t0, t1, move = 'in', fx = 50, dim = .45, tint, V }) => {
  const u = win(T, t0, t1 + .5); let s = 1.06 + .12 * u, tx = 0, ty = 0;
  if (move === 'out') s = 1.18 - .12 * u; if (move === 'left') tx = 3 - 6 * u; if (move === 'up') { s = 1.2; ty = 4 - 8 * u; }
  const img = (filter = 'none') => <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx}% 50%`, transform: `scale(${s}) translate(${tx}%, ${ty}%)`, filter }} />;
  if (isK()) return (<AbsoluteFill><Bg T={T} /><Card k={Math.round(t0)} V={V}>{img('grayscale(1) contrast(1.35) brightness(1.08)')}
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(20,16,8,.55) 1.1px, transparent 1.6px)', backgroundSize: '6px 6px', mixBlendMode: 'multiply', opacity: .55 }} />
      <AbsoluteFill style={{ background: C1, mixBlendMode: 'screen', opacity: .22 }} /></Card></AbsoluteFill>);
  if (isY()) return (<AbsoluteFill style={{ overflow: 'hidden' }}>{img('contrast(1.06) saturate(1.2) brightness(1.24)')}
    <AbsoluteFill style={{ background: `linear-gradient(100deg, rgba(16,24,42,.5) 0%, rgba(16,24,42,.24) 30%, ${C1}1A 50%, rgba(16,24,42,0) 64%)` }} />
    <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(16,24,42,.42) 0%, rgba(16,24,42,0) 26%)' }} />
    <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,.02) 0 2px, transparent 2px 14px)' }} /></AbsoluteFill>);
  return (<AbsoluteFill style={{ overflow: 'hidden' }}>{img()}
    <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(11,19,36,${dim + .4}) 0%, rgba(11,19,36,${dim}) 45%, rgba(11,19,36,${dim * .3}) 100%)` }} />
    {tint ? <AbsoluteFill style={{ background: tint, mixBlendMode: 'soft-light', opacity: .55 }} /> : null}
  </AbsoluteFill>);
};

// zemin
const Bg: React.FC<{ T: number; c1?: string; c2?: string }> = ({ T, c1, c2 }) => {
  if (isK()) return (<AbsoluteFill style={{ background: '#EDE6D6' }}>
    <div style={{ position: 'absolute', left: '-6%', top: '58%', width: '46%', height: '60%', background: C1, opacity: .9, transform: 'rotate(-6deg)',
      clipPath: 'polygon(0 6%, 12% 0, 40% 5%, 70% 0, 100% 7%, 96% 100%, 0 100%)' }} />
    <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(23,21,15,.05) 1px, transparent 1px)', backgroundSize: '100% 46px' }} /></AbsoluteFill>);
  if (isY()) { const sh = (T * 40) % 400, vv = useVideoConfig().height > useVideoConfig().width, dx = vv ? -560 : 0, hh = vv ? 1480 : 1400; // dikeyde şeritler altyazı bandından önce biter
    // parlak kulüp rengi (ör. FB sarısı) altyazıyı boğmasın: geniş blok koyu renge, ince şerit parlak renge geçer
    const lum = (c?: string) => { const m = (c || '').match(/^#([0-9a-f]{6})$/i); if (!m) return 0; const n = parseInt(m[1], 16); return (.299 * (n >> 16) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) / 255; };
    if (lum(c1) > .6 && c2 && lum(c2) < .5) [c1, c2] = [c2, c1];
    // siyah-beyaz kulüp (BJK): koyu blok zeminde kaybolur → geniş blok siyah-beyaz forma çubukları, ince şeritler beyaz/gri
    const bw = lum(c1) < .15 && lum(c2) > .8;
    const mk = bw || !vv ? 'linear-gradient(180deg, #000 55%, transparent 78%)' : 'linear-gradient(180deg, #000 72%, transparent)';   // çubuklar altyazı bandına inmesin
    const fade = { WebkitMaskImage: mk, maskImage: mk };   // yatayda da: sarı çubuk beyaz altyazının altına girmesin
    return (<AbsoluteFill style={{ background: `radial-gradient(circle at 28% 38%, #34507F 0%, #22355A 45%, #1A2742 100%)`, overflow: 'hidden' }}>
      <div style={{ ...fade, position: 'absolute', right: -200 + dx, top: -100, width: 900, height: hh, background: bw ? 'repeating-linear-gradient(90deg, #0B0B0B 0 64px, #EDEDED 64px 128px)' : (c1 || C1), transform: 'skewX(-18deg)', opacity: bw ? .5 : .85 }} />
      <div style={{ ...fade, position: 'absolute', right: 520 + dx, top: -100, width: 90, height: hh, background: c2 || C2, transform: 'skewX(-18deg)', opacity: .9 }} />
      <div style={{ ...fade, position: 'absolute', right: 640 + dx, top: -100, width: 26, height: hh, background: bw ? '#8C8C8C' : GOLD, transform: 'skewX(-18deg)' }} />
      <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,.04) 0 2px, transparent 2px 16px)', backgroundPosition: `${sh}px 0` }} /></AbsoluteFill>); }
  return (<AbsoluteFill style={{ background: `radial-gradient(circle at ${70 + 6 * Math.sin(T * .4)}% 30%, ${c1 || C1}66 0%, transparent 45%), radial-gradient(circle at 15% 85%, ${(c2 || c1 || C1)}44 0%, transparent 40%), ${NAVY}` }} />);
};
const Glow: React.FC<{ c1: string; c2?: string; T: number }> = ({ c1, c2, T }) => <Bg T={T} c1={c1} c2={c2} />;

// video klip (taktik tahta, açılış): kolajda baskı kartı içinde
const Vid: React.FC<{ src: string; startFrom: number; V?: boolean }> = ({ src, startFrom, V }) => {
  const v = <OffthreadVideo src={src} startFrom={startFrom} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  if (isK()) return (<AbsoluteFill><Bg T={0} /><div style={{ position: 'absolute', left: V ? '4%' : '6%', right: V ? '4%' : '6%', top: V ? '26%' : '20%', bottom: V ? '26%' : '8%',
    transform: 'rotate(-.8deg)', background: '#FBF8F1', padding: 14, boxShadow: '8px 16px 34px rgba(60,40,10,.35)' }}><div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>{v}</div></div></AbsoluteFill>);
  return (<AbsoluteFill>{v}</AbsoluteFill>);
};

// karaoke altyazı: gece = altın kelime · yayin = sarı kutuda etkin kelime · kolaj = kâğıt şerit üstünde mürekkep
const Captions: React.FC<{ D: any; T: number; V: boolean }> = ({ D, T, V }) => {
  const s = D.segs.find(s => T >= s.t0 - .15 && T <= s.t1 + .3); if (!s) return null;
  const maxC = V ? 22 : 40, lines: number[][] = []; let cur: number[] = [], n = 0;
  s.words.forEach((w, i) => { if (cur.length && n + w.w.length + 1 > maxC) { lines.push(cur); cur = []; n = 0; } cur.push(i); n += w.w.length + 1; });
  if (cur.length) lines.push(cur);
  let wi = s.words.findIndex(w => T < w.t1); if (wi < 0) wi = s.words.length - 1;
  const li = Math.max(0, lines.findIndex(l => l.includes(wi))), page = lines.slice(li - (li % 2), li - (li % 2) + 2);
  const a = win(T, s.t0 - .15, s.t0) * (1 - win(T, s.t1 + .1, s.t1 + .3));
  return (<div style={{ position: 'absolute', left: 0, right: 0, bottom: V ? 300 : 70, textAlign: 'center', opacity: a }}>
    {!isK() && <div style={{ position: 'absolute', left: 0, right: 0, top: -60, bottom: -70, background: `linear-gradient(180deg, rgba(${SHADE},0), rgba(${SHADE},${isY() ? .42 : .75}) 45%, rgba(${SHADE},${isY() ? .5 : .85}))`, zIndex: -1 }} />}
    {page.map((l, k) => (<div key={k} style={{ fontFamily: SANS, fontWeight: 800, fontSize: V ? 64 : 54, lineHeight: 1.22 }}>
      <span style={isK() ? { background: '#FBF8F1', padding: '2px 18px', boxShadow: '3px 6px 12px rgba(60,40,10,.2)', display: 'inline-block', transform: `rotate(${k ? .6 : -.5}deg)` } : {}}>
      {l.map(i => { const w = s.words[i], on = T >= w.t0 && T < w.t1 + .05, past = T >= w.t1;
        if (isY()) return <span key={i} style={{ display: 'inline-block', margin: '0 .1em', padding: '0 .14em', background: on ? GOLD : 'transparent', color: on ? '#070B14' : '#FFFFFF',
          opacity: on || past ? 1 : .55, transform: on ? 'skewX(-8deg) scale(1.06)' : 'none', textShadow: on ? 'none' : '0 3px 0 rgba(0,0,0,.7), 0 0 14px rgba(0,0,0,.6)', textTransform: 'uppercase' }}>{w.w.toLocaleUpperCase('tr-TR')}</span>;
        if (isK()) return <span key={i} style={{ display: 'inline-block', margin: '0 .12em', color: on ? C1 : '#17150F', opacity: on || past ? 1 : .4, textDecoration: on ? `underline 6px ${C1}` : 'none', textUnderlineOffset: 8 }}>{w.w}</span>;
        return <span key={i} style={{ color: on ? GOLD : past ? 'rgba(244,239,230,.92)' : 'rgba(244,239,230,.42)', display: 'inline-block', margin: '0 .16em',
          transform: on ? 'translateY(-3px) scale(1.04)' : 'none', textShadow: on ? '0 0 22px rgba(212,175,90,.45)' : '0 2px 10px rgba(0,0,0,.5)' }}>{w.w}</span>; })}
      </span></div>))}
  </div>);
};

// bölüm geçişi: gece = altın şerit · yayin = üç eğik renk bloğu süpürür · kolaj = yeni kâğıt yaprağı aşağıdan kayar
const Wipe: React.FC<{ children: any; first?: boolean }> = ({ children, first }) => {
  const f = useCurrentFrame(); if (first) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (isY()) { const p = Easing.bezier(.7, 0, .2, 1)(cl(f / 14));
    return (<AbsoluteFill><AbsoluteFill style={{ clipPath: `polygon(0 0, ${p * 130}% 0, ${p * 130 - 30}% 100%, 0 100%)` }}>{children}</AbsoluteFill>
      {[[C1, 0], [GOLD, .06], ['#FFFFFF', .1]].map(([c, d], i) => { const q = cl((f / 14) - (d as number)) * 160 - 30;
        return <div key={i} style={{ position: 'absolute', top: -100, bottom: -100, width: i === 2 ? 20 : 120, left: `${q - 10 - i * 4}%`, background: c as string, transform: 'skewX(-18deg)', opacity: f > 18 ? 0 : 1 }} />; })}</AbsoluteFill>); }
  if (isK()) { const p = Easing.bezier(.2, .9, .3, 1)(cl(f / 13));
    return (<AbsoluteFill style={{ transform: `translateY(${(1 - p) * 105}%) rotate(${(1 - p) * 4}deg)`, boxShadow: '0 -20px 40px rgba(60,40,10,.3)' }}>{children}</AbsoluteFill>); }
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
        <Vid src={staticFile(`${ep}/${cold.file}`)} startFrom={Math.max(0, Math.round((S.t0 - cold.t0) * FPS))} V={V} />
        {!isK() && <AbsoluteFill style={{ background: isY() ? 'linear-gradient(90deg, rgba(16,24,42,.42), rgba(16,24,42,0) 60%)' : 'linear-gradient(90deg, rgba(11,19,36,.85), rgba(11,19,36,.25))' }} />}</AbsoluteFill></Sequence>
      : <Photo V={V} src={staticFile(`${ep}/${S.img}`)} T={T} t0={S.t0} t1={s1} />)}
    {T < s1 + .4 && <div style={{ opacity: 1 - win(T, s1, s1 + .3) }}>
      <Big T={T} items={[{ t: S.big[0], at: wT(D, S.seg[0], (S.bigKeys || ['bir'])[0]) }, { t: S.big[1], at: wT(D, S.seg[0], (S.bigKeys || ['', 'galibiyet'])[1]), c: GOLD }]} size={V ? 170 : 190} y={V ? 520 : 250} /></div>}
    {T >= s1 && <AbsoluteFill style={{ opacity: win(T, s1, s1 + .4) }}>
      <Photo V={V} src={staticFile(`${ep}/${S.img}`)} T={T} t0={s1} t1={S.t1} move="in" dim={.35} />
      <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 380 : 210 }}><Chip T={T} at={s1 + .1} text={D.kicker} /></div>
      <Big T={T} items={[{ t: D.home.name, at: s1 + .25 }, { t: '× ' + D.away.name, at: s1 + .55, c: GOLD }]} size={V ? 110 : 130} y={V ? 470 : 290} />
      <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 800 : 640 }}><Chip T={T} at={wT(D, S.seg[0] + 1, 'saat')} text={S.sub} c={IVORY} big /></div>
    </AbsoluteFill>}
  </AbsoluteFill>);
};

const Stakes = ({ D, S, V }) => {
  const T = useT(S.t0), [a, b, c] = [S.seg[0], S.seg[0] + 1, S.seg[0] + 2];
  const hasW = (i, k) => D.segs[i].words.some(w => lowTR(w.w).startsWith(k)), sdr = [a, b, c].find(i => hasW(i, 'berabere')), tdr = S.draw != null && sdr != null ? wT(D, sdr, 'berabere') : null;
  const kz = [a, b, c].find(i => D.segs[i].words.some(w => lowTR(w.w).startsWith('kazanırsa'))) ?? c, win12 = wT(D, kz, 'kazanırsa'), cnt = Math.round(interpolate(T, [win12, win12 + 1], [S.pts, S.win], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const W = V ? 960 : 1500, x0 = V ? 60 : 210, slot = W / 24, ty = V ? 1050 : 640, tp = eOut(win(T, D.segs[b].t0, D.segs[b].t0 + .8));
  return (<AbsoluteFill><Glow c1={D.home.c1} c2={D.home.c2} T={T} />
    <Big T={T} items={[{ t: 'NEDEN', at: S.t0 + .15 }, { t: 'ÖNEMLİ?', at: S.t0 + .35, c: GOLD }]} size={V ? 120 : 110} y={V ? 260 : 140} />
    <div style={{ position: 'absolute', right: V ? 60 : 150, top: V ? 560 : 170, textAlign: 'right', opacity: eOut(win(T, D.segs[a].t0, D.segs[a].t0 + .4)) }}>
      {(() => { const dr = tdr != null && T >= tdr, lab = dr ? 'BERABERLİKTE' : T >= win12 ? 'KAZANIRSA' : 'ŞU AN', val = dr ? S.draw : cnt, col = dr ? IVORY : T >= win12 ? GOLD : IVORY;
        return (<div style={isY() ? { background: parseInt(C1.slice(1, 3), 16) + parseInt(C1.slice(3, 5), 16) + parseInt(C1.slice(5, 7), 16) < 120 ? '#34507F' : C1, padding: '18px 34px 22px', transform: 'skewX(-9deg)', boxShadow: '0 10px 28px rgba(0,0,0,.25)' } : {}}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 5, color: dr ? MUTE : T >= win12 ? GOLD : MUTE }}>{lab}</div>
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: isY() ? 170 : 210, lineHeight: 1, color: col }}>{val}{dr ? <span style={{ fontSize: 60, marginLeft: 12 }}>?</span> : null}<span style={{ fontSize: 60, marginLeft: 16 }}>PUAN</span></div></div>); })()}
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: IVORY }}>{S.rank}. SIRA · {S.games || 4} MAÇ</div>
    </div>
    <div style={{ opacity: tp }}>
      {Array.from({ length: 24 }).map((_, i) => { const top8 = i < 8, me = i === S.rank - 1, d = eOut(win(T, D.segs[b].t0 + i * .02, D.segs[b].t0 + .3 + i * .02));
        return <div key={i} style={{ position: 'absolute', left: x0 + i * slot + 3, top: ty + (1 - d) * 30, width: slot - 6, height: me ? 70 : 52, borderRadius: 8,
          background: me ? D.home.c1 : top8 ? (isK() ? 'rgba(123,30,59,.35)' : 'rgba(212,175,90,.55)') : FAINT, border: me ? `3px solid ${D.home.c2}` : 'none', opacity: d,
          boxShadow: me ? `0 0 ${20 + 14 * Math.sin(T * 5)}px ${D.home.c2}` : 'none', marginTop: me ? -9 : 0 }} />; })}
      <div style={{ position: 'absolute', left: x0, top: ty - 56, width: slot * 8, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: GOLD }}>İLK 8 · DOĞRUDAN SON 16</div>
      <div style={{ position: 'absolute', left: x0 + slot * 8, top: ty - 56, fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: MUTE }}>9–24 · PLAY-OFF</div>
      <div style={{ position: 'absolute', left: x0 + (S.rank - 1) * slot - 8, top: ty + 82, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: IVORY }}>{D.home.short}</div>
    </div>
  </AbsoluteFill>);
};

const Rival = ({ D, S, ep, V }) => {
  const T = useT(S.t0), s = S.seg[0], at = [D.segs[s + 1].t0, D.segs[s + 1].t0 + 1.4, D.segs[s + 2].t0, D.segs[s + 3].t0];
  const seq: [number, string][] = S.imgs ? S.imgs.map(([si, im]) => [si === s ? S.t0 : D.segs[si].t0 - .1, im]) : [[S.t0, S.img]];
  const ki = seq.filter(([t]) => T >= t).length - 1, [it0, iim] = seq[Math.max(0, ki)], it1 = ki + 1 < seq.length ? seq[ki + 1][0] : S.t1;
  return (<AbsoluteFill><AbsoluteFill key={ki} style={{ opacity: ki > 0 ? eOut(win(T, it0, it0 + .25)) : 1 }}><Photo V={V} src={staticFile(`${ep}/${iim}`)} T={T} t0={it0} t1={it1} move={ki % 2 ? 'in' : 'left'} dim={.4} tint={D.away.c1} /></AbsoluteFill>
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 330 : 170 }}><Chip T={T} at={S.t0 + .1} text="RAKİBİ TANI" c={D.away.ring} /></div>
    <Big T={T} items={[{ t: S.name, at: wT(D, s, S.key || lowTR(S.name)) }]} size={V ? 130 : 170} y={V ? 420 : 250} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 640 : 470, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      {S.facts.map((f, i) => <Chip key={i} T={T} at={at[i] ?? at[0]} text={f} c={i === S.facts.length - 1 ? GOLD : IVORY} big />)}
    </div>
  </AbsoluteFill>);
};

const Wow = ({ D, S, V }) => {
  const T = useT(S.t0), s = S.seg[0], tn = wT(D, s, S.nums[0].key || 'sekiz'), t2 = D.segs[s + 1].t0;
  const n = Math.round(interpolate(T, [tn - .2, tn + .8], [0, S.nums[0].v], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const flash = 1 - win(T, t2, t2 + .5);
  return (<AbsoluteFill><Glow c1={D.home.c2} c2={D.home.c1} T={T} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 380 : 150, textAlign: 'center' }}><Chip T={T} at={S.t0 + .1} text="ASIL İLGİNÇ KISIM" big /></div>
    {T < tn - .3 && <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 600 : 250, textAlign: 'center', opacity: eOut(win(T, S.t0 + .4, S.t0 + .9)) * (1 - win(T, tn - .6, tn - .3)),
      transform: `scale(${1 + .05 * Math.sin(T * 5)})`, fontFamily: SERIF, fontWeight: 900, fontSize: V ? 380 : 420, lineHeight: .9, color: GOLD, textShadow: '0 0 50px rgba(212,175,90,.4)' }}>?</div>}
    {T < t2 ? <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 560 : 260, textAlign: 'center', opacity: eOut(win(T, tn - .3, tn)) }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: (V ? 360 : 400) * (isY() ? .75 : 1), lineHeight: .9, color: IVORY }}>{n}<span style={{ fontSize: 120, color: GOLD, marginLeft: 20 }}>{S.nums[0].u}</span></div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: MUTE }}>{S.nums[0].s}</div></div>
    : <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 560 : 250, textAlign: 'center', transform: `scale(${1 + .25 * flash})` }}>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: (V ? 300 : 360) * (isY() ? .62 : 1), lineHeight: .9, color: GOLD, textShadow: `0 0 ${60 * flash + 20}px rgba(212,175,90,.6)` }}>{S.nums[1].pre}<span style={{ fontSize: 160 * (isY() ? .55 : 1) }}>{S.nums[1].u ?? "'"}</span></div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: IVORY, marginTop: 10 }}>{S.nums[1].s}</div></div>}
    <AbsoluteFill style={{ background: '#fff', opacity: .35 * flash * (T >= t2 ? 1 : 0) }} />
  </AbsoluteFill>);
};

const Clip = ({ D, S, ep, V, name }) => {
  const T = useT(S.t0), c = D.clips[name];
  const cur = S.steps.filter(([si]) => T >= D.segs[si].t0 - .1).length - 1;
  return (<AbsoluteFill style={{ background: NAVY }}>
    {c ? <Vid src={staticFile(`${ep}/${c.file}`)} startFrom={Math.max(0, Math.round((S.t0 - c.t0) * FPS))} V={V} />
      : <Glow c1={D.home.c1} T={T} />}
    {!isK() && <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${SHADE},${isY() ? .28 : .55}) 0%, rgba(${SHADE},0) 22%)` }} />}
    <Big T={T} items={[{ t: S.title, at: S.t0 + .15 }]} size={V ? 80 : 74} y={V ? 190 : 120} x={V ? 60 : 110} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 310 : 225, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      {S.steps.map(([si, lab], i) => <Chip key={i} T={T} at={D.segs[si].t0 - .1} text={`${i + 1} · ${lab}`} c={i === cur ? GOLD : MUTE} />)}
    </div>
  </AbsoluteFill>);
};

const Players = ({ D, S, ep, V }) => {
  const T = useT(S.t0), cards = S.cards, k = cards.filter(c => T >= D.segs[c.s].t0 - .15).length - 1;
  if (k < 0) return (<AbsoluteFill><Photo V={V} src={staticFile(`${ep}/${cards[0].img}`)} T={T} t0={S.t0} t1={S.t1} dim={.6} />
    <Big T={T} items={[{ t: '3 KİLİT', at: S.t0 + .15 }, { t: 'İSİM', at: S.t0 + .35, c: GOLD }]} size={V ? 170 : 180} y={V ? 520 : 250} /></AbsoluteFill>);
  const c = cards[k], t0 = D.segs[c.s].t0 - .15, t1 = k + 1 < cards.length ? D.segs[cards[k + 1].s].t0 : S.t1;
  return (<AbsoluteFill key={k}><Photo V={V} src={staticFile(`${ep}/${c.img}`)} T={T} t0={t0} t1={t1} move={k % 2 ? 'out' : 'in'} dim={.35} fx={70} />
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
  return (<AbsoluteFill><Photo V={V} src={staticFile(`${ep}/${S.img}`)} T={T} t0={S.t0} t1={S.t1} move="up" dim={.3} />
    {S.img2 && T >= tc - .15 && <AbsoluteFill style={{ opacity: eOut(win(T, tc - .15, tc + .15)) }}><Photo V={V} src={staticFile(`${ep}/${S.img2}`)} T={T} t0={tc - .15} t1={S.t1} move="in" dim={.3} /></AbsoluteFill>}
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 360 : 200 }}><Chip T={T} at={S.t0 + .1} text={S.kick || "TRİBÜN"} /></div>
    {T < tc ? <Big T={T} items={[{ t: 'AVRUPA', at: wT(D, s, 'avrupa') }, { t: 'GECESİ', at: wT(D, s, 'avrupa') + .2, c: GOLD }]} size={V ? 150 : 160} y={V ? 450 : 270} />
      : <div style={{ transform: `translate(${shake}px, ${-shake}px)` }}><Big T={T} items={[{ t: S.chant[0], at: wT(D, s + 1, (S.chantKeys || ['karadeniz'])[0]) }, { t: S.chant[1], at: wT(D, s + 1, (S.chantKeys || ['', 'fırtınası'])[1]), c: GOLD }]} size={V ? 130 : 170} y={V ? 450 : 260} /></div>}
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 900 : 660 }}><Chip T={T} at={D.segs[s + 2].t0} text={S.wx} c={IVORY} big /></div>
  </AbsoluteFill>);
};

const Fav = ({ D, S, V }) => {
  const T = useT(S.t0), ta = wT(D, S.seg[0], 'ama'), fs = [D.home, D.away].find(t => t.short === S.fav || t.name === S.fav) || D.home;   // favorinin rengi
  return (<AbsoluteFill><Glow c1={D.home.c1} c2={D.away.c1} T={T} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 380 : 220 }}><Chip T={T} at={S.t0 + .1} text="FAVORİ" big /></div>
    <Big T={T} items={[{ t: S.fav, at: wT(D, S.seg[0], 'belli'), bg: fs.c1 }]} size={V ? 110 : 160} y={V ? 480 : 300} />
    <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 700 : 520, fontFamily: SANS, fontWeight: 800, fontSize: V ? 52 : 56, color: IVORY,
      opacity: eOut(win(T, ta, ta + .4)), transform: `translateX(${(1 - eOut(win(T, ta, ta + .4))) * -40}px)` }}>{S.but}</div>
  </AbsoluteFill>);
};

const Outro = ({ D, S, ep, V }) => {
  const T = useT(S.t0), s = S.seg[0], tc = D.segs[s + 1].t0, te = D.segs[s + 2].t0, bp = eBack(win(T, te, te + .6));
  return (<AbsoluteFill><Glow c1={D.home.c1} c2={D.home.c2} T={T} />
    {S.img && T < te + .4 && <AbsoluteFill style={{ opacity: eOut(win(T, tc - .3, tc)) * (1 - win(T, te, te + .4)) }}><Photo V={V} src={staticFile(`${ep}/${S.img}`)} T={T} t0={tc - .3} t1={te + .4} move="in" dim={.45} /></AbsoluteFill>}
    {T < te ? <>
      <div style={{ position: 'absolute', left: V ? 60 : 110, top: V ? 380 : 220 }}><Chip T={T} at={S.t0 + .1} text={S.next} big /></div>
      {T >= tc && <Big T={T} items={[{ t: Array.isArray(S.chant) ? S.chant[0] : 'HAYDİ', at: tc }, { t: Array.isArray(S.chant) ? S.chant[1] : 'BORDO MAVİ', at: tc + .3, c: GOLD }]} size={V ? 150 : 180} y={V ? 480 : 300} />}
    </> : <>
      <Big T={T} items={[{ t: 'TAHMİN', at: te }, { t: 'LİGİ', at: te + .15, c: GOLD }]} size={V ? 140 : 130} y={V ? 260 : 110} align="center" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 700 : 450, display: 'flex', justifyContent: 'center', gap: 40, alignItems: 'center', transform: `scale(${cl(bp, 0, 1.1)})` }}>
        {[D.home.short, '–', D.away.short].map((t, i) => i === 1 ? <div key={i} style={{ fontFamily: SERIF, fontSize: 90, color: IVORY }}>–</div> :
          <div key={i} style={{ width: 190, height: 190, borderRadius: 28, border: `3px solid ${i ? D.away.ring : D.home.c2}`, background: FAINT, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 110, color: GOLD, lineHeight: 1, opacity: .75 + .25 * Math.sin(T * 4 + i) }}>?</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: MUTE }}>{t}</div></div>)}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 980 : 690, textAlign: 'center' }}><Chip T={T} at={te + .8} text="YORUMLARA YAZ · @KIRKSEKIZ48" big /></div>
    </>}
  </AbsoluteFill>);
};


// Rakamlar: iki takım karşı karşıya; her satır, söylendiği kelimede açılır. İyi olan değer altın yanar (az: true → küçük olan iyi).
const Stats = ({ D, S, V }) => {
  const T = useT(S.t0), tr = D.home, rk = D.away, W = V ? 960 : 1300, x0 = V ? 60 : 310, y0 = V ? 640 : 320, gap = V ? 190 : 132;
  const rows = S.rows.slice(0, 4), half = W / 2 - (V ? 170 : 150);
  const pTop = V ? 400 : 180, pBot = y0 + rows.length * gap + (S.note ? (V ? 110 : 90) : 10) + (S.src ? 34 : 0), po = eOut(win(T, S.t0, S.t0 + .4));
  return (<AbsoluteFill><Glow c1={tr.c1} c2={rk.c1} T={T} />
    <div style={{ position: 'absolute', left: x0 - (V ? 30 : 70), width: W + (V ? 60 : 140), top: pTop, height: pBot - pTop, opacity: po, background: isY() ? 'rgba(20,30,52,.9)' : 'rgba(7,11,20,.92)',
      borderTop: `6px solid ${GOLD}`, boxShadow: '0 30px 80px rgba(0,0,0,.55)', transform: `translateY(${(1 - po) * 30}px)` }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 300 : 110, textAlign: 'center' }}><Chip T={T} at={S.t0 + .1} text={S.kick || 'RAKAMLAR NE DİYOR?'} big /></div>
    {[[tr, x0, 'flex-start'], [rk, x0 + W, 'flex-end']].map(([t, x, al]: any, i) => { const o = eOut(win(T, S.t0 + .2 + i * .15, S.t0 + .6 + i * .15));
      return <div key={i} style={{ position: 'absolute', left: i ? undefined : x, right: i ? (V ? 1080 : 1920) - x : undefined, top: (V ? 430 : 200) + (1 - o) * 20, opacity: o,
        display: 'flex', flexDirection: 'column', alignItems: al }}>
        <div style={{ background: t.c1, color: '#fff', fontFamily: SERIF, fontWeight: 900, fontSize: V ? 54 : 58, padding: '6px 22px', transform: 'skewX(-9deg)' }}>{t.short}</div></div>; })}
    {rows.map((r, i) => { const at = r.s != null ? wT(D, r.s, r.key) - .15 : S.t0 + .8 + i * .6, o = eOut(win(T, at, at + .45)), y = y0 + i * gap;
      const mx = Math.max(r.a, r.b, 1), ga = r.az ? r.a < r.b : r.a > r.b, gb = r.az ? r.b < r.a : r.b > r.a;
      const na = Math.round(interpolate(T, [at, at + .7], [0, r.a], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
      const nb = Math.round(interpolate(T, [at, at + .7], [0, r.b], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
      const bar = (v, good, side) => <div style={{ position: 'absolute', top: V ? 70 : 62, height: V ? 26 : 22, [side]: W / 2 + 8, width: half * (v / mx) * o,
        background: good ? GOLD : 'rgba(244,239,230,.38)', borderRadius: 4, boxShadow: good ? `0 0 24px ${GOLD}` : 'none' }} />;
      return <div key={i} style={{ position: 'absolute', left: x0, top: y + (1 - o) * 24, width: W, height: gap - 20, opacity: o }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: V ? 30 : 28, letterSpacing: 5, color: IVORY }}>{r.l}</div>
        {r.alt && <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 108 : 94, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: MUTE }}>{r.alt}</div>}
        <div style={{ position: 'absolute', left: 0, top: V ? 28 : 30, fontFamily: SERIF, fontWeight: 900, fontSize: V ? 84 : 76, lineHeight: 1, color: ga ? GOLD : IVORY }}>{na}</div>
        <div style={{ position: 'absolute', right: 0, top: V ? 28 : 30, fontFamily: SERIF, fontWeight: 900, fontSize: V ? 84 : 76, lineHeight: 1, color: gb ? GOLD : IVORY }}>{nb}</div>
        {bar(r.a, ga, 'right')}{bar(r.b, gb, 'left')}
        <div style={{ position: 'absolute', left: W / 2 - 2, top: V ? 62 : 54, width: 4, height: V ? 42 : 38, background: FAINT }} />
      </div>; })}
    {S.note && <div style={{ position: 'absolute', left: 0, right: 0, top: y0 + rows.length * gap + (V ? 10 : 0), textAlign: 'center' }}>
      <Chip T={T} at={wT(D, S.noteS ?? S.seg[1], S.noteKey) - .1} text={S.note} c={GOLD} big /></div>}
    {S.src && <div style={{ position: 'absolute', right: (V ? 1080 : 1920) - x0 - W - (V ? 20 : 60), top: pBot - 34, fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: MUTE, opacity: eOut(win(T, S.t0 + 1, S.t0 + 1.5)) }}>{S.src}</div>}
  </AbsoluteFill>);
};

const MAP = { hook: Hook, stats: Stats, stakes: Stakes, rival: Rival, wow: Wow, players: Players, crowd: Crowd, fav: Fav, outro: Outro };

export const Bolum: React.FC<{ ep: string; data: any; vertical: boolean; look?: string }> = ({ ep, data: D, vertical: V, look }) => {
  const f = useCurrentFrame(), T = f / FPS;
  if (!D) return null;
  setLook(look, D);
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
