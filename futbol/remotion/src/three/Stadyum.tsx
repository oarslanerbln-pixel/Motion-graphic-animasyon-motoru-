// KIRK SEKİZ · "Gece Stadyumu 3D" görsel dil prototipi
// Three.js + özel GLSL (çim, tribün kalabalığı, projektör ışık konileri, yağmur) + GSAP kamera zaman çizelgesi + bloom/vinyet/grain.
// Tamamen deterministik: her şey useCurrentFrame()'den türetilir (GSAP timeline paused + seek).
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';

const PW = 105, PH = 68; // saha (m)
const hex = (h: string) => new THREE.Color(h);

// ---------- yazı tipleri ----------
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const L = [['Unbounded', 800, 'unbounded'], ['Manrope', 800, 'manrope'], ['JetBrains Mono', 700, 'jetbrains-mono']] as const;
    Promise.all(L.flatMap(([fam, w, dir]) => ['latin', 'latin-ext'].map(sub => new FontFace(fam, `url(${staticFile(`fonts/${dir}-${sub}-${w}-normal.woff2`)})`, { weight: String(w) }).load().then(f => (document.fonts as any).add(f)))))
      .then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

// ---------- saha çizgileri dokusu ----------
const linesTexture = () => {
  const S = 20, c = document.createElement('canvas'); c.width = PW * S; c.height = PH * S;
  const g = c.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#fff'; g.lineWidth = .12 * S; const m = (x: number) => x * S;
  g.strokeRect(m(0.5), m(0.5), m(PW - 1), m(PH - 1));
  g.beginPath(); g.moveTo(m(PW / 2), m(.5)); g.lineTo(m(PW / 2), m(PH - .5)); g.stroke();
  g.beginPath(); g.arc(m(PW / 2), m(PH / 2), m(9.15), 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(m(PW / 2), m(PH / 2), m(.3), 0, Math.PI * 2); g.fill();
  for (const side of [0, 1]) {
    const x0 = side ? PW - .5 : .5, d = side ? -1 : 1;
    g.strokeRect(Math.min(m(x0), m(x0 + d * 16.5)), m(PH / 2 - 20.16), m(16.5), m(40.32));
    g.strokeRect(Math.min(m(x0), m(x0 + d * 5.5)), m(PH / 2 - 9.16), m(5.5), m(18.32));
    g.beginPath(); g.arc(m(x0 + d * 11), m(PH / 2), m(.3), 0, Math.PI * 2); g.fill();
    g.beginPath(); const a0 = Math.acos(5.5 / 9.15); if (side) g.arc(m(x0 + d * 11), m(PH / 2), m(9.15), Math.PI - a0, Math.PI + a0); else g.arc(m(x0 + d * 11), m(PH / 2), m(9.15), -a0, a0); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t;
};

const TOWERS: [number, number, number][] = [[-62, 46, 42], [62, 46, 42], [-62, -46, 42], [62, -46, 42]];

// ---------- çim (GLSL) ----------
const grassVS = `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const grassFS = `
uniform sampler2D uLines; uniform float uT; uniform vec3 uCam; uniform vec3 uTow[4]; uniform float uWet;
varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
void main(){
  vec2 m = vec2(vUv.x*${PW + 8}.-4., vUv.y*${PH + 8}.-4.);            // metre (4 m kenar payı)
  float stripe = step(.5, fract(m.x/5.25));                            // biçilmiş şeritler
  float blades = fbm(m*3.1)*.55 + fbm(m*19.)*.45;
  vec3 dark = vec3(.035,.13,.05), light = vec3(.06,.20,.075);
  vec3 col = mix(dark, light, stripe*.85 + .15) * (.78 + .44*blades);
  col *= .9 + .2*fbm(m*.12);                                            // büyük ölçekli renk dalgalanması
  vec2 lu = vec2(clamp(m.x/${PW}.,0.,1.), 1.-clamp(m.y/${PH}.,0.,1.));
  float inside = step(0.,m.x)*step(m.x,${PW}.)*step(0.,m.y)*step(m.y,${PH}.);
  float ln = texture2D(uLines, lu).r * inside;
  col = mix(col, vec3(.86,.9,.86)*(.85+.15*blades), ln*.92);
  // projektör ışık havuzları + ıslak parlama
  vec3 V = normalize(uCam - vW); vec3 acc = vec3(0.);
  for(int i=0;i<4;i++){ vec3 L = uTow[i]-vW; float d=length(L); L/=d;
    float fall = 1800./(d*d); float ndl = max(L.y,0.);
    vec3 H = normalize(L+V); float spec = pow(max(H.y,0.), 90.) * uWet * (.6+.8*n(m*7.));
    acc += vec3(1.,.97,.9)*(ndl*fall*.55 + spec*fall*2.2); }
  col = col*(.25+acc) ;
  float edge = smoothstep(0.,6.,min(min(m.x+4.,${PW + 4}.-m.x),min(m.y+4.,${PH + 4}.-m.y)));
  col *= .35+.65*edge;
  gl_FragColor = vec4(col,1.);
}`;

// ---------- tribün kalabalığı (GLSL) ----------
const crowdFS = `
uniform float uT; uniform vec3 uC1; uniform vec3 uC2; uniform float uFlash; uniform float uDeck; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*15731.743); }
void main(){
  vec2 g = vUv*vec2(300.,30.); vec2 id=floor(g), f=fract(g);
  float r = h(id+uDeck*13.);
  float row = smoothstep(.0,.12,f.y)*smoothstep(1.,.85,f.y);
  vec3 base = vec3(.012,.015,.022) + vec3(.02,.025,.035)*row*(1.-vUv.y);
  float wave = smoothstep(.6,1.,sin(vUv.x*14.-uT*1.8+vUv.y*2.5));
  float head = smoothstep(.32,.12,length(f-vec2(.5,.6+.05*sin(uT*6.+r*30.))));
  vec3 col = base + mix(uC1,uC2,step(.5,r))*head*(.05+.32*wave);
  float ph = step(.992, h(id+floor(uT*2.+r*9.))) * uFlash;
  float dotL = smoothstep(.22,.0,length(f-vec2(.5,.6)));
  col += vec3(1.,.96,.88)*ph*dotL*3.;
  col += vec3(.9,.92,1.)*step(.9993,r)*dotL*1.5;                       // sabit ışıklar
  gl_FragColor = vec4(col, 1.);
}`;
const plainVS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

// ---------- ışık konisi (GLSL, additive) ----------
const coneFS = `uniform float uI; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ float along = 1.-vUv.y; float rim = pow(abs(dot(normalize(vN),normalize(vV))), 1.6);
  float a = rim * pow(along,1.4) * (1.-smoothstep(.9,1.,along)) * .38 * uI * smoothstep(14.,55.,length(vV)); gl_FragColor = vec4(vec3(1.,.96,.88)*a, a); }`;
const coneVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`;

// ---------- yağmur / toz (GLSL points) ----------
const rainVS = `uniform float uT; attribute vec3 seed; varying float vA;
void main(){ vec3 p = vec3((seed.x-.5)*160., mod(seed.y*60. - uT*(14.+seed.z*8.), 60.), (seed.z-.5)*120.);
  vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = clamp(260./-mv.z, 1., 6.); vA = .35+.4*seed.z; gl_Position = projectionMatrix*mv; }`;
const rainFS = `varying float vA; void main(){ vec2 c=gl_PointCoord-.5; float a = smoothstep(.5,.0,length(vec2(c.x*3.,c.y))); gl_FragColor = vec4(vec3(.85,.9,1.)*a*vA, a*vA); }`;

// ---------- metin dokusu ----------
const textTex = (lines: { t: string; font: string; col: string; y: number }[], w = 2048, h = 512) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const l of lines) { g.font = l.font; g.fillStyle = l.col; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.fillText(l.t, w / 2, l.y); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const Scene: React.FC<{ home: any; away: any; title: string[]; kicker: string }> = ({ home, away, title, kicker }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const T = frame / fps;
  const { camera } = useThree();
  const lines = useMemo(linesTexture, []);
  const lamps = useMemo(() => { const c = document.createElement('canvas'); c.width = 280; c.height = 144; const g = c.getContext('2d')!; g.fillStyle = '#10141C'; g.fillRect(0, 0, 280, 144);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const x = 20 + i * 40, y = 18 + j * 36, gr = g.createRadialGradient(x, y, 0, x, y, 16); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.6, '#FFF4DC'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(x - 16, y - 16, 32, 32); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  const glow = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,248,230,1)'); gr.addColorStop(.25, 'rgba(255,240,215,.35)'); gr.addColorStop(1, 'rgba(255,240,215,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, []);
  const grassU = useMemo(() => ({ uLines: { value: lines }, uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uWet: { value: .9 },
    uTow: { value: TOWERS.map(p => new THREE.Vector3(...p)) } }), [lines]);
  const crowdU = useMemo(() => ({ uT: { value: 0 }, uC1: { value: hex(home.c1 === '#1B1B1B' ? '#2A2A2A' : home.c1) }, uC2: { value: hex(home.c2) }, uFlash: { value: 1 } }), [home]);
  const coneU = useMemo(() => ({ uI: { value: 1 } }), []);
  const rainU = useMemo(() => ({ uT: { value: 0 } }), []);
  const rainGeo = useMemo(() => { const N = 5000, s = new Float32Array(N * 3), p = new Float32Array(N * 3); let a = 7;
    const r = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N * 3; i++) s[i] = r();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 3)); return g; }, []);
  const tTitle = useMemo(() => textTex([
    { t: title[0], font: '800 150px Unbounded', col: '#F4EFE6', y: 150 },
    { t: title[1], font: '800 150px Unbounded', col: '#D4AF5A', y: 330 },
    { t: kicker, font: '700 46px "JetBrains Mono"', col: '#F4EFE6', y: 460 }]), [title, kicker]);

  // GSAP kamera: vinç → alçak süzülme → orta yuvarlakta başlık
  const cam = useMemo(() => {
    const s = { x: -70, y: 48, z: 92, tx: 0, ty: 0, tz: 0, fov: 40 };
    const tl = gsap.timeline({ paused: true });
    tl.to(s, { x: -38, y: 20, z: 40, tx: 0, ty: 2, tz: 0, duration: 3.2, ease: 'power2.inOut' })
      .to(s, { x: 0, y: 6.5, z: 30, tx: 0, ty: 7, tz: 0, fov: 30, duration: 2.6, ease: 'power3.inOut' })
      .to(s, { x: 4, y: 7.2, z: 26, duration: 2.6, ease: 'sine.inOut' });
    return { s, tl };
  }, []);
  cam.tl.seek(T, false);
  const s = cam.s; const pc = camera as THREE.PerspectiveCamera;
  pc.position.set(s.x, s.y, s.z); pc.fov = s.fov; pc.near = .5; pc.far = 600; pc.updateProjectionMatrix(); pc.lookAt(s.tx, s.ty, s.tz);
  grassU.uT.value = T; grassU.uCam.value.copy(pc.position); crowdU.uT.value = T; rainU.uT.value = T;
  const tr = interpolate(T, [4.6, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

  const crowdU2 = useMemo(() => ({ ...crowdU, uDeck: { value: 1 } }), [crowdU]);
  (crowdU as any).uDeck = (crowdU as any).uDeck || { value: 0 };
  crowdU2.uT = crowdU.uT;
  const stand = (w: number, pos: [number, number, number], rotY: number, key: string) => (
    <group key={key} position={pos} rotation={[0, rotY, 0]}>
      <group rotation={[-0.6, 0, 0]}><mesh position={[0, 9, 0]}><planeGeometry args={[w, 20]} /><shaderMaterial vertexShader={plainVS} fragmentShader={crowdFS} uniforms={crowdU} /></mesh></group>
      <group position={[0, 15, -16]} rotation={[-0.72, 0, 0]}><mesh position={[0, 8, 0]}><planeGeometry args={[w + 10, 17]} /><shaderMaterial vertexShader={plainVS} fragmentShader={crowdFS} uniforms={crowdU2} /></mesh></group>
      <mesh position={[0, 15.2, -15.6]}><boxGeometry args={[w, .35, .5]} /><meshBasicMaterial color={'#1A2233'} /></mesh>
      <mesh position={[0, 29.5, -27]}><boxGeometry args={[w + 10, .3, .3]} /><meshBasicMaterial color={'#CFE0FF'} toneMapped={false} /></mesh>
    </group>);
  return (<>
    <color attach="background" args={['#04060B']} />
    <fog attach="fog" args={['#070A11', 140, 420]} />
    <mesh><sphereGeometry args={[400, 32, 16]} /><shaderMaterial side={THREE.BackSide} depthWrite={false} fog={false} vertexShader={`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`}
      fragmentShader={`varying vec3 vP; void main(){ float y=normalize(vP).y; vec3 c=mix(vec3(.10,.12,.17), vec3(.012,.016,.028), smoothstep(-.05,.45,y)); gl_FragColor=vec4(c,1.); }`} /></mesh>
    {/* çim */}
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[PW + 8, PH + 8]} /><shaderMaterial vertexShader={grassVS} fragmentShader={grassFS} uniforms={grassU} /></mesh>
    {/* tribünler */}
    {stand(150, [0, 0, -44], 0, 'n')}{stand(150, [0, 0, 44], Math.PI, 's')}
    {stand(108, [-62, 0, 0], Math.PI / 2, 'w')}{stand(108, [62, 0, 0], -Math.PI / 2, 'e')}
    {/* projektör kuleleri + ışık konileri */}
    {TOWERS.map((p, i) => { const target = new THREE.Vector3(p[0] * .25, 0, p[2] * .25), from = new THREE.Vector3(...p), dir = target.clone().sub(from), len = dir.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize()), mid = from.clone().add(dir.clone().multiplyScalar(.5));
      return (<group key={i}>
        <mesh position={[p[0], p[1] / 2, p[2]]}><cylinderGeometry args={[.5, .9, p[1], 8]} /><meshBasicMaterial color={'#0B0E14'} /></mesh>
        <mesh position={p} quaternion={q}><boxGeometry args={[7, .5, 3.6]} /><meshBasicMaterial map={lamps} toneMapped={false} /></mesh>
        <sprite position={p} scale={[14, 14, 1]}><spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={.8} /></sprite>
        <mesh position={mid.toArray()} quaternion={q}><cylinderGeometry args={[2.5, 24, len, 40, 1, true]} />
          <shaderMaterial vertexShader={coneVS} fragmentShader={coneFS} uniforms={coneU} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} /></mesh>
      </group>); })}
    {/* yağmur */}
    <points geometry={rainGeo}><shaderMaterial vertexShader={rainVS} fragmentShader={rainFS} uniforms={rainU} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    {/* orta yuvarlakta yükselen başlık */}
    <mesh position={[0, -3 + 10 * tr, 0]} scale={[1, 1, 1]}><planeGeometry args={[22, 5.5]} />
      <meshBasicMaterial map={tTitle} transparent opacity={tr} toneMapped={false} depthWrite={false} /></mesh>
    <mesh position={[0, .05, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[9.0, 9.6 + 3 * (1 - tr), 96]} />
      <meshBasicMaterial color={'#D4AF5A'} transparent opacity={tr * .9} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
    <EffectComposer multisampling={4}>
      <Bloom intensity={1.15} luminanceThreshold={.62} luminanceSmoothing={.25} mipmapBlur />
      <ChromaticAberration offset={new THREE.Vector2(.0007, .0005)} />
      <Vignette offset={.25} darkness={.78} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={.35} />
    </EffectComposer>
  </>);
};

export const Stadyum: React.FC<{ home?: any; away?: any; title?: string[]; kicker?: string }> = ({
  home = { c1: '#1B1B1B', c2: '#F2F2F2' }, away = { c1: '#FFD100', c2: '#1A3B8F' }, title = ['BEŞİKTAŞ', '× UNION SG'], kicker = 'UEFA AVRUPA LİGİ · 21 OCAK · 20:45' }) => {
  useFonts(); const { width, height } = useVideoConfig();
  return (<AbsoluteFill style={{ background: '#04060B' }}>
    <ThreeCanvas width={width} height={height} gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 38, position: [-95, 70, 95] }}>
      <Scene home={home} away={away} title={title} kicker={kicker} />
    </ThreeCanvas>
  </AbsoluteFill>);
};
