// Demo: 2.5D sinematik açılış (3 çekim) + GSAP kinetik tipografi katmanı
import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import gsap from 'gsap';
import { Foto25D, Move } from './Foto25D';

const SHOTS: { img: string; dur: number; move: Move; title?: [string, string]; kick?: string }[] = [
  { img: 'istanbul', dur: 4.2, move: { from: [-.025, .004, 1.04], to: [.03, -.004, 1.12], focus: [.35, .25], rays: [.42, -.05], grade: 'gece', dust: .4 }, kick: 'ÇARŞAMBA · 20:45', title: ['KADIKÖY', 'BU GECE'] },
  { img: 'tribun', dur: 4.0, move: { from: [.03, .01, 1.12], to: [-.02, -.006, 1.02], focus: [.55, .75], rays: [.62, -.1], grade: 'gece', rain: .0, dust: .8 }, kick: 'TRİBÜN', title: ['AYAĞA', 'KALK'] },
  { img: 'oyuncu3', dur: 4.4, move: { from: [-.02, 0, 1.0], to: [.025, .006, 1.09], focus: [.75, .85], rays: [.75, -.1], grade: 'gece', rain: .9 }, kick: 'ŞAMPİYONLAR LİGİ', title: ['HANGİ', 'FENERBAHÇE?'] },
];

const Title: React.FC<{ kick: string; title: [string, string]; dur: number }> = ({ kick, title, dur }) => {
  const f = useCurrentFrame(); const { fps, height, width } = useVideoConfig(); const V = height > width;
  const st = useMemo(() => {
    const s = { k: 0, a: 0, b: 0, line: 0, blur: 14, out: 0 };
    const tl = gsap.timeline({ paused: true });
    tl.to(s, { line: 1, duration: .5, ease: 'expo.out' }, .35).to(s, { k: 1, duration: .5, ease: 'power3.out' }, .45)
      .to(s, { a: 1, blur: 0, duration: .8, ease: 'expo.out' }, .6).to(s, { b: 1, duration: .8, ease: 'expo.out' }, .85)
      .to(s, { out: 1, duration: .45, ease: 'power2.in' }, dur - .6);
    return { s, tl };
  }, [dur]);
  st.tl.seek(f / fps, false); const s = st.s;
  const big = V ? 150 : 170;
  const word = (t: string, p: number, col: string, delay = 0) => (
    <div style={{ overflow: 'hidden', lineHeight: 1.02, paddingBottom: '.12em', marginBottom: '-.12em' }}>
      <div style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: big, color: col, letterSpacing: -2, transform: `translateY(${(1 - p) * 110}%) translateY(${-s.out * 30}px)`, opacity: 1 - s.out,
        filter: `blur(${s.blur * (1 - p)}px)`, textShadow: '0 10px 50px rgba(0,0,0,.55)' }}>{t}</div></div>);
  return (<AbsoluteFill style={{ justifyContent: 'flex-end', padding: V ? '0 70px 520px' : '0 130px 150px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 16, opacity: s.k * (1 - s.out) }}>
      <div style={{ width: 90 * s.line, height: 4, background: '#D4AF5A' }} />
      <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 30, letterSpacing: 8, color: '#F4EFE6' }}>{kick}</div></div>
    {word(title[0], s.a, '#F4EFE6')}{word(title[1], s.b, '#D4AF5A')}
  </AbsoluteFill>);
};

const FONTS = [['Unbounded', 800, 'unbounded'], ['Manrope', 800, 'manrope'], ['JetBrains Mono', 700, 'jetbrains-mono']] as const;
export const Sinematik: React.FC<{ ep?: string }> = ({ ep = 'fb_vil' }) => {
  const { fps } = useVideoConfig(); let at = 0;
  const css = FONTS.flatMap(([fam, w, dir]) => ['latin', 'latin-ext'].map(sub => `@font-face{font-family:'${fam}';font-weight:${w};src:url(${staticFile(`fonts/${dir}-${sub}-${w}-normal.woff2`)})}`)).join('');
  return (<AbsoluteFill style={{ background: '#000' }}><style>{css}</style>
    {SHOTS.map((sh, i) => { const from = Math.round(at * fps), d = Math.round(sh.dur * fps); at += sh.dur - .35;
      return (<Sequence key={i} from={from} durationInFrames={d}>
        <Foto25D src={staticFile(`${ep}/${sh.img}.jpg`)} depth={staticFile(`${ep}/${sh.img}_depth.png`)} move={sh.move} dur={sh.dur} />
        {sh.title && <Title kick={sh.kick!} title={sh.title} dur={sh.dur} />}
      </Sequence>); })}
  </AbsoluteFill>);
};
export const SINEMATIK_DUR = Math.round((4.2 + 4.0 + 4.4 - .7) * 30);
