import React from 'react';
import { AbsoluteFill, Composition, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { Bolum } from './Bolum';
import { Stadyum } from './three/Stadyum';
import { Sinematik, SINEMATIK_DUR } from './three/Sinematik';
import { Taktik3D, taktikDur } from './three/Taktik3D';
const metaT3 = async ({ props }) => {
  const d = await (await fetch(staticFile(`${props.ep}/ep.json`))).json();
  // t3clips.mjs: hazır oyun (play) + kare sayısı verilebilir (bölüm zamanına hizalı parça)
  const pl = props.play || (props.which === 'cold' ? d.cold.play : props.which === 'plan' ? d.plan3d : d.plays[+props.which].play);
  return { durationInFrames: props.frames || taktikDur(pl), props: { ...props, data: { ep: d, play: pl } } };
};
const T3: React.FC<any> = ({ data, title, kick, bar }) => data ? <Taktik3D ep={data.ep} play={data.play} title={title} kick={kick} bar={bar} /> : null;
const meta = async ({ props }) => {
  const data = await (await fetch(staticFile(`${props.ep}/ep.json`))).json();
  return { durationInFrames: Math.ceil(data.dur * 30), props: { ...props, data } };
};
// Dikey kesit: uzun bölümün [from, to] aralığı + 2,5 sn "tam analiz kanalda" kartı (Shorts/Reels/TikTok)
const END = 75;
const metaKesit = async ({ props }) => {
  const data = await (await fetch(staticFile(`${props.ep}/ep.json`))).json();
  return { durationInFrames: Math.round((props.to - props.from) * 30) + END, props: { ...props, data } };
};
const Kesit: React.FC<any> = ({ ep, data, from, to, look }) => {
  const f = useCurrentFrame(), F0 = Math.round(from * 30), L = Math.round((to - from) * 30), p = interpolate(f - L, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (<AbsoluteFill style={{ background: '#0B1324' }}>
    <Sequence from={-F0} durationInFrames={F0 + L}><Bolum ep={ep} data={data} vertical={true} look={look} /></Sequence>
    {f >= L && <AbsoluteFill style={{ opacity: p, alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: 'radial-gradient(circle at 50% 40%, #7B1E3B88, #0B1324 60%)' }}>
      <div style={{ fontFamily: "'Playfair Display'", fontWeight: 900, fontSize: 130, color: '#F4EFE6', lineHeight: 1 }}>TAM ANALİZ</div>
      <div style={{ fontFamily: "'Playfair Display'", fontWeight: 900, fontSize: 130, color: '#D4AF5A', lineHeight: 1.05 }}>KANALDA</div>
      <div style={{ marginTop: 50, fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: 38, letterSpacing: 6, color: '#F4EFE6', border: '3px solid #D4AF5A', borderRadius: 999, padding: '18px 36px' }}>@KIRKSEKIZ48</div>
    </AbsoluteFill>}
  </AbsoluteFill>);
};
export const Root: React.FC = () => (<>
  <Composition id="Bolum" component={Bolum} width={1920} height={1080} fps={30} durationInFrames={300}
    defaultProps={{ ep: 'ts_jab', data: null, vertical: false, look: 'gece' }} calculateMetadata={meta} />
  <Composition id="Dikey" component={Bolum} width={1080} height={1920} fps={30} durationInFrames={300}
    defaultProps={{ ep: 'ts_jab', data: null, vertical: true }} calculateMetadata={meta} />
  <Composition id="Kesit" component={Kesit} width={1080} height={1920} fps={30} durationInFrames={300}
    defaultProps={{ ep: 'ts_jab', data: null, from: 0, to: 10 }} calculateMetadata={metaKesit} />
    <Composition id="Sinematik" component={Sinematik} durationInFrames={SINEMATIK_DUR} fps={30} width={1920} height={1080} defaultProps={{ ep: 'fb_vil' }} />
    <Composition id="SinematikDikey" component={Sinematik} durationInFrames={SINEMATIK_DUR} fps={30} width={1080} height={1920} defaultProps={{ ep: 'fb_vil' }} />
    <Composition id="Taktik3D" component={T3} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{ ep: 'fb_vil', which: 'cold', title: '', kick: '', data: null }} calculateMetadata={metaT3} />
    <Composition id="Stadyum3D" component={Stadyum} durationInFrames={255} fps={30} width={1920} height={1080} defaultProps={{}} />
  </>);
