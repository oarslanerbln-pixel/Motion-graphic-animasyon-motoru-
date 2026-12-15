// KIRK SEKİZ · 2.5D sinematik foto: Gemini görseli + Depth Anything derinlik haritası → GLSL ile kamera hareketi
// Paralaks (iteratif derinlik araması, örtüşme), alan derinliği (derinliğe göre bulanıklık), hacimsel ışık huzmeleri,
// derinliğe göre örtülen toz/yağmur parçacıkları, renk gradyanı, grain, vinyet. Deterministik: tüm zaman useCurrentFrame'den.
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export type Move = { from: [number, number, number]; to: [number, number, number]; focus?: [number, number]; rays?: [number, number]; rain?: number; dust?: number; grade?: 'gece' | 'sicak' | 'soguk' };

const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const FS = `
precision highp float;
uniform sampler2D uImg, uDep; uniform vec2 uRes, uImgRes; uniform float uT, uP, uZoom, uFocus0, uFocus1, uRain, uDust, uGrade, uFade;
uniform vec2 uCam, uRay; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 cover(vec2 uv){ float ar=uRes.x/uRes.y, ia=uImgRes.x/uImgRes.y; vec2 s = ar>ia ? vec2(1., ia/ar) : vec2(ar/ia, 1.); return (uv-.5)*s+.5; }
float D(vec2 uv){ return texture2D(uDep, uv).r; }
// iteratif paralaks: yakın pikseller daha çok kayar; birkaç adımda örtüşmeyi çözer
vec2 par(vec2 uv){
  vec2 q = (uv-.5)/uZoom+.5; vec2 off = uCam;
  vec2 p = q; for(int i=0;i<10;i++){ float d=D(p); p = q - off*(d-uFocus0); }
  return p;
}
vec3 grade(vec3 c, float d){
  vec3 g = c;
  if(uGrade<.5){ g = pow(c, vec3(1.06)); g = mix(g, g*vec3(.86,.97,1.12), .55); g += vec3(.03,.02,0.)*smoothstep(.5,1.,dot(c,vec3(.33))); }
  else if(uGrade<1.5){ g = mix(c, c*vec3(1.1,.98,.86), .6); }
  else { g = mix(c, c*vec3(.85,.98,1.15), .7); }
  float l = dot(g, vec3(.299,.587,.114)); g = mix(vec3(l), g, 1.12);       // doygunluk
  g = (g-.5)*1.08+.5;                                                     // kontrast
  return max(g, 0.);
}
void main(){
  vec2 uv = cover(vUv);
  vec2 p = par(uv); float d = D(p);
  // alan derinliği: odak derinliğinden uzaklığa göre disk bulanıklık
  float coc = clamp(abs(d-uFocus1)*2.2, 0., 1.) * 4.5 / uRes.y;
  vec3 col = vec3(0.); float wsum = 0.;
  for(int i=0;i<16;i++){ float a = float(i)*2.39996; float r = sqrt(float(i)/16.);
    vec2 o = vec2(cos(a),sin(a))*r*coc*vec2(uRes.y/uRes.x,1.);
    col += texture2D(uImg, p+o).rgb; wsum += 1.; }
  col /= wsum;
  // hacimsel ışık huzmeleri (parlak bölgelerin ışık kaynağına doğru radyal izi)
  if(uRay.x > -1.){ vec2 lp = uRay; vec3 acc = vec3(0.); vec2 dlt = (p-lp)/28.; vec2 s = p;
    for(int i=0;i<28;i++){ s -= dlt; vec3 c = texture2D(uImg, s).rgb; float b = smoothstep(.72,1.,dot(c,vec3(.33))); acc += c*b*(1.-float(i)/28.); }
    col += acc/28.*1.25*(1.-d*.6); }
  col = grade(col, d);
  // derinliğe göre örtülen yağmur / toz
  if(uRain>0.){ for(int k=0;k<3;k++){ float z = .25+.3*float(k); vec2 g = vUv*vec2(70.+40.*float(k), 18.); g.y += uT*(6.+4.*float(k)); g.x += g.y*.08;
      vec2 id=floor(g), f=fract(g); float r=h(id+float(k)*7.); float streak = smoothstep(.06,.0,abs(f.x-r))*smoothstep(.0,.3,f.y)*smoothstep(1.,.6,f.y)*step(.72,h(id*1.3+float(k)));
      col += vec3(.75,.82,.95)*streak*uRain*.22*step(d, z+.25); } }
  if(uDust>0.){ for(int k=0;k<2;k++){ vec2 g = vUv*vec2(26.,15.)*(1.+float(k)); g += vec2(uT*.15, -uT*.08)*(1.+float(k));
      vec2 id=floor(g), f=fract(g); vec2 c=vec2(h(id),h(id+3.)); float s = smoothstep(.06,.0,length(f-c))*step(.6,h(id+9.));
      col += vec3(1.,.9,.7)*s*uDust*.5*(.5+.5*sin(uT*2.+h(id)*30.)); } }
  // vinyet + grain + açılış/kapanış
  vec2 v = vUv-.5; col *= 1.-dot(v,v)*.9;
  col += (h(vUv*uRes+fract(uT*13.))-.5)*.035;
  gl_FragColor = vec4(col*uFade, 1.);
}`;

const Plane: React.FC<{ img: THREE.Texture; dep: THREE.Texture; move: Move; dur: number }> = ({ img, dep, move, dur }) => {
  const frame = useCurrentFrame(); const { fps, width, height } = useVideoConfig(); const T = frame / fps;
  img.colorSpace = THREE.SRGBColorSpace; img.minFilter = THREE.LinearFilter; dep.minFilter = THREE.LinearFilter;
  const u = useMemo(() => ({ uImg: { value: img }, uDep: { value: dep }, uRes: { value: new THREE.Vector2(width, height) }, uImgRes: { value: new THREE.Vector2(img.image.width, img.image.height) },
    uT: { value: 0 }, uP: { value: 0 }, uZoom: { value: 1 }, uCam: { value: new THREE.Vector2() }, uFocus0: { value: .5 }, uFocus1: { value: .5 },
    uRay: { value: new THREE.Vector2(-2, -2) }, uRain: { value: 0 }, uDust: { value: 0 }, uGrade: { value: 0 }, uFade: { value: 1 } }), [img, dep, width, height]);
  const p = Easing.inOut(Easing.cubic)(Math.min(1, T / dur));
  const L = (i: number) => move.from[i] + (move.to[i] - move.from[i]) * p;
  u.uT.value = T; u.uCam.value.set(L(0), L(1)); u.uZoom.value = L(2);
  u.uFocus0.value = move.focus?.[0] ?? .45; u.uFocus1.value = move.focus?.[1] ?? .8;
  if (move.rays) u.uRay.value.set(move.rays[0], move.rays[1]);
  u.uRain.value = move.rain ?? 0; u.uDust.value = move.dust ?? 0; u.uGrade.value = move.grade === 'sicak' ? 1 : move.grade === 'soguk' ? 2 : 0;
  u.uFade.value = interpolate(T, [0, .35, dur - .35, dur], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (<mesh frustumCulled={false}><planeGeometry args={[2, 2]} /><shaderMaterial vertexShader={VS} fragmentShader={FS} uniforms={u} depthTest={false} /></mesh>);
};

export const Foto25D: React.FC<{ src: string; depth: string; move: Move; dur: number }> = ({ src, depth, move, dur }) => {
  const { width, height } = useVideoConfig();
  const [h] = useState(() => delayRender('foto25d ' + src)); const [tx, setTx] = useState<THREE.Texture[] | null>(null);
  useEffect(() => { const L = new THREE.TextureLoader(); Promise.all([src, depth].map(u => L.loadAsync(u))).then(t => { setTx(t); continueRender(h); }).catch(e => { console.error(e); continueRender(h); }); }, [src, depth, h]);
  return (<AbsoluteFill style={{ background: '#000' }}>
    <ThreeCanvas width={width} height={height} gl={{ antialias: false }}>
      {tx && <Plane img={tx[0]} dep={tx[1]} move={move} dur={dur} />}
    </ThreeCanvas>
  </AbsoluteFill>);
};
