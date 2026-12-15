// KIRK SEKİZ · 3D taktik analiz: veri dosyasındaki play formatı (ball0, steps: runs/ball/lob/shot/hl/q) → animasyonlu 3D sahne
// Koşan manken oyuncular (Xbot, kit renklerine boyanır), gerçek gölgeler, ışıklı pas yayları, koşu okları, yayın kamerası, bloom.
// Deterministik: her kare playEval(T) ile baştan hesaplanır; animasyon karıştırıcı zamanı elle ayarlanır.
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, Noise, SMAA } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

const PW = 105, PH = 68, SCALE = 2.9; // oyuncular yayın grafiği gibi büyütülmüş
const P = (x: number, y: number): [number, number] => [(x - .5) * PW, (y - .5) * PH];
const cl = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eIO = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const slowmo = (t: number, k = .5) => t + k / (2 * Math.PI) * Math.sin(2 * Math.PI * t);

export type Play = { ball0: string | [number, number]; steps: any[] };
type EP = { lineup: { nm: string; pos: string; x: number; y: number }[]; opp: [number, number][]; home: any; away: any };

// ---------- oyun değerlendirme (taktik.js playEval portu) ----------
const refKey = (ep: EP, r: any) => { if (Array.isArray(r)) return null; const [s, v] = String(r).split(':'); if (s === 'a') return 'a' + (+v);
  const i = ep.lineup.findIndex(p => p.nm === v || p.pos === v); return i >= 0 ? 'h' + i : null; };
const playLen = (pl: Play) => pl.steps.reduce((s, st) => s + st.d, 0);
function playEval(ep: EP, pl: Play, T: number) {
  const pos: Record<string, [number, number]> = {};
  ep.lineup.forEach((p, i) => pos['h' + i] = P(p.x, p.y)); ep.opp.forEach(([x, y], i) => pos['a' + i] = P(x, y));
  const trails: any[] = [], hl = new Set<string>(); let holder = Array.isArray(pl.ball0) ? null : refKey(ep, pl.ball0);
  let bp: [number, number] = holder ? [...pos[holder]] as any : P(...(pl.ball0 as [number, number])), bz = 0, t = 0, flash: any = null, label = '';
  for (const st of pl.steps) {
    const d = st.d; if (T < t) break;
    const u = cl((T - t) / d), e = eIO(u), age = T - (t + d); const tgt: Record<string, [number, number]> = {};
    for (const [r, to] of (st.runs || [])) { const k = refKey(ep, r); if (!k) continue; const A = pos[k], B = P(to[0], to[1]); tgt[k] = B;
      pos[k] = [lerp(A[0], B[0], e), lerp(A[1], B[1], e)]; trails.push({ A, B, p: e, age, run: true, side: k[0] }); }
    (st.hl || []).forEach((r: any) => { const k = refKey(ep, r); if (k) hl.add(k); });
    let goal: [number, number] | null = st.shot ? (st.shot === 'home' ? [-52.5, 1.5] : [52.5, -1.5]) : null;
    if (st.ball !== undefined || goal) {
      const k = goal ? null : refKey(ep, st.ball), A: [number, number] = [...bp] as any;
      const B = goal || (k ? (tgt[k] || pos[k]) : P(st.ball[0], st.ball[1]));
      const ub = st.lob ? slowmo(u) : eIO(u); bp = [lerp(A[0], B[0], ub), lerp(A[1], B[1], ub)];
      bz = st.lob ? Math.sin(Math.PI * u) * 9 : goal ? Math.sin(Math.PI * u * .8) * 1.6 : 0;
      if (!goal) trails.push({ A, B, p: ub, age, pass: true, lob: !!st.lob });
      holder = u >= 1 ? k : null; if (goal && u >= 1) flash = { X: B, a: age, side: st.shot };
    } else if (holder) { bp = [...pos[holder]] as any; bz = 0; }
    if (st.q && T >= t) flash = { X: bp, a: T - t, q: true };
    if (st.label) label = st.label;
    t += d;
  }
  if (holder && pos[holder]) bp = [pos[holder][0] + .9, pos[holder][1] + .6];
  return { pos, ball: [bp[0], bp[1], bz] as [number, number, number], trails, hl, flash, holder, label };
}

// ---------- saha dokusu (canvas: şeritler + gürültü + çizgiler) ----------
const pitchTex = () => {
  const S = 28, M = 6, c = document.createElement('canvas'); c.width = (PW + 2 * M) * S; c.height = (PH + 2 * M) * S; const g = c.getContext('2d')!;
  for (let i = 0; i < Math.ceil((PW + 2 * M) / 5.25); i++) { g.fillStyle = i % 2 ? '#1E5A2A' : '#246832'; g.fillRect(i * 5.25 * S, 0, 5.25 * S + 1, c.height); }
  let a = 9; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90000; i++) { const x = r() * c.width, y = r() * c.height, l = .3 + r() * .8; g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '160,220,150'},${.04 + r() * .05})`; g.fillRect(x, y, 1.2, l * S * .25); }
  const grd = g.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, c.width * .6); grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(245,248,240,.92)'; g.lineWidth = .13 * S; const m = (v: number) => (v + M) * S;
  g.strokeRect(m(0), m(0), PW * S, PH * S); g.beginPath(); g.moveTo(m(PW / 2), m(0)); g.lineTo(m(PW / 2), m(PH)); g.stroke();
  g.beginPath(); g.arc(m(PW / 2), m(PH / 2), 9.15 * S, 0, 7); g.stroke(); g.fillStyle = 'rgba(245,248,240,.92)';
  g.beginPath(); g.arc(m(PW / 2), m(PH / 2), .35 * S, 0, 7); g.fill();
  for (const sd of [0, 1]) { const x0 = sd ? PW : 0, d = sd ? -1 : 1;
    g.strokeRect(m(Math.min(x0, x0 + d * 16.5)), m(PH / 2 - 20.16), 16.5 * S, 40.32 * S); g.strokeRect(m(Math.min(x0, x0 + d * 5.5)), m(PH / 2 - 9.16), 5.5 * S, 18.32 * S);
    g.beginPath(); g.arc(m(x0 + d * 11), m(PH / 2), .3 * S, 0, 7); g.fill(); const a0 = Math.acos(5.5 / 9.15);
    g.beginPath(); sd ? g.arc(m(x0 + d * 11), m(PH / 2), 9.15 * S, Math.PI - a0, Math.PI + a0) : g.arc(m(x0 + d * 11), m(PH / 2), 9.15 * S, -a0, a0); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
};

const nameTex = (txt: string, col: string) => {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; g.font = '800 64px Manrope'; const w = Math.ceil(g.measureText(txt).width) + 60; c.width = w; c.height = 100;
  g.font = '800 64px Manrope'; g.fillStyle = 'rgba(7,11,20,.88)'; g.beginPath(); (g as any).roundRect(0, 8, w, 84, 14); g.fill();
  g.fillStyle = col; g.fillRect(0, 8, 10, 84); g.fillStyle = '#F4EFE6'; g.textBaseline = 'middle'; g.fillText(txt, 34, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { t, ar: w / 100 };
};

// ---------- oyuncu (Xbot klonu) ----------
type Pl = { obj: THREE.Object3D; mixer: THREE.AnimationMixer; run: THREE.AnimationAction; idle: THREE.AnimationAction; walk: THREE.AnimationAction; off: number };
const makePlayer = (gltf: any, c1: string, c2: string, i: number): Pl => {
  const obj = SkeletonUtils.clone(gltf.scene) as THREE.Object3D;
  obj.traverse((o: any) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
    const body = /HighLimbs|Surface/i.test(o.material.name) || o.name === 'Mesh';
    o.material = new THREE.MeshStandardMaterial({ color: body ? c1 : c2, roughness: .55, metalness: .08 }); } });
  obj.scale.setScalar(SCALE * 1.0);
  const mixer = new THREE.AnimationMixer(obj); const A = (n: string) => mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, n));
  const run = A('run'), idle = A('idle'), walk = A('walk'); [run, idle, walk].forEach(a => { a.play(); a.setEffectiveWeight(0); });
  return { obj, mixer, run, idle, walk, off: (i * .37) % 1 };
};

// ---------- sahne ----------
const Scene: React.FC<{ ep: EP; play: Play; gltf: any; title?: string; steps?: [number, string][] }> = ({ ep, play, gltf }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const T = Math.max(0, frame / fps - .6); // .6 sn açılış
  const { camera } = useThree();
  const tex = useMemo(pitchTex, []);
  const players = useMemo(() => {
    const L: Record<string, Pl & { name?: any }> = {};
    ep.lineup.forEach((p, i) => { L['h' + i] = makePlayer(gltf, ep.home.kit?.c1 || ep.home.c1, ep.home.kit?.c2 || ep.home.c2, i); (L['h' + i] as any).name = nameTex(p.nm, ep.home.c2); });
    ep.opp.forEach((_, i) => { L['a' + i] = makePlayer(gltf, ep.away.kit?.c1 || ep.away.c1, ep.away.kit?.c2 || ep.away.c2, i + 11); });
    return L; }, [ep, gltf]);
  const S = playEval(ep, play, T), S0 = playEval(ep, play, Math.max(0, T - .12)), S1 = playEval(ep, play, T + .12);
  // oyuncu durumları: hız → koşu/yürü/bekle karışımı, yön → hareket ya da topa bakış
  for (const k of Object.keys(players)) {
    const pl = players[k], p = S.pos[k], a = S0.pos[k], b = S1.pos[k]; if (!p) continue;
    const vx = (b[0] - a[0]) / .24, vz = (b[1] - a[1]) / .24, v = Math.hypot(vx, vz);
    pl.obj.position.set(p[0], 0, p[1]);
    const face = v > .6 ? Math.atan2(vx, vz) : Math.atan2(S.ball[0] - p[0], S.ball[1] - p[1]);
    pl.obj.rotation.y = face;
    const wr = cl((v - 2) / 4), ww = cl(v / 2) * (1 - wr), wi = 1 - wr - ww;
    pl.run.setEffectiveWeight(wr); pl.walk.setEffectiveWeight(ww); pl.idle.setEffectiveWeight(wi);
    const ph = T + pl.off * 3;
    pl.run.time = (ph * 1.25) % pl.run.getClip().duration; pl.walk.time = ph % pl.walk.getClip().duration; pl.idle.time = ph % pl.idle.getClip().duration;
    pl.mixer.update(0);
  }
  // yayın kamerası: topu gecikmeli izler (geçmiş kareler ortalaması → yumuşak, deterministik)
  let fx = 0, fz = 0, n = 0; for (let i = 0; i < 9; i++) { const s = playEval(ep, play, Math.max(0, T + .35 - i * .1)); fx += s.ball[0]; fz += s.ball[1]; n++; } fx /= n; fz /= n;
  const intro = Easing.out(Easing.cubic)(cl(frame / fps / 1.6));
  const orbit = -.42 + T * .03, dist = lerp(70, 40, intro), hgt = lerp(52, 22, intro);
  const pc = camera as THREE.PerspectiveCamera; pc.fov = 32; pc.near = 1; pc.far = 800;
  pc.position.set(fx + Math.sin(orbit) * dist, hgt, fz + Math.cos(orbit) * dist); pc.lookAt(fx, 1.5, fz); pc.updateProjectionMatrix();

  const gold = '#D4AF5A';
  return (<>
    <color attach="background" args={['#05070C']} />
    <fog attach="fog" args={['#05070C', 120, 300]} />
    <hemisphereLight args={['#B8C8FF', '#0A1408', .35]} />
    <directionalLight position={[-30, 70, 40]} intensity={2.2} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-.0004}
      shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={50} shadow-camera-bottom={-50} shadow-camera-near={10} shadow-camera-far={200} shadow-radius={3} />
    <directionalLight position={[40, 25, -60]} intensity={1.1} color={'#CFE0FF'} />
    <spotLight position={[60, 55, -50]} angle={.6} penumbra={.8} intensity={1800} distance={0} decay={1.4} color={'#FFF1DA'} />
    {/* zemin + saha */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.02, 0]} receiveShadow><planeGeometry args={[400, 300]} /><meshStandardMaterial color={'#070A0E'} roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[PW + 12, PH + 12]} /><meshStandardMaterial map={tex} roughness={.82} /></mesh>
    {/* kaleler */}
    {[-1, 1].map(s => (<group key={s} position={[s * PW / 2, 0, 0]}>
      {[-3.66, 3.66].map(z => <mesh key={z} position={[0, 1.22, z]} castShadow><cylinderGeometry args={[.07, .07, 2.44, 12]} /><meshStandardMaterial color={'#FFFFFF'} emissive={'#FFFFFF'} emissiveIntensity={.4} /></mesh>)}
      <mesh position={[0, 2.44, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[.07, .07, 7.32, 12]} /><meshStandardMaterial color={'#FFFFFF'} emissive={'#FFFFFF'} emissiveIntensity={.4} /></mesh>
      <mesh position={[s * 1, 1.22, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[7.32, 2.44]} /><meshBasicMaterial color={'#FFFFFF'} transparent opacity={.12} side={THREE.DoubleSide} /></mesh>
    </group>))}
    {/* oyuncular + halkalar + isim kartları */}
    {Object.entries(players).map(([k, pl]) => { const p = S.pos[k]; if (!p) return null; const hot = S.hl.has(k), home = k[0] === 'h';
      const ring = home ? (ep.home.ring || ep.home.c2) : (ep.away.ring || ep.away.c1); const pulse = hot ? 1 + .15 * Math.sin(T * 6) : 1;
      return (<group key={k}>
        <primitive object={pl.obj} />
        <mesh position={[p[0], .03, p[1]]} rotation={[-Math.PI / 2, 0, 0]} scale={pulse}><ringGeometry args={[hot ? 1.7 : 1.15, hot ? 2.2 : 1.45, 48]} />
          <meshBasicMaterial color={hot ? gold : ring} transparent opacity={hot ? .95 : .7} toneMapped={false} /></mesh>
        {home && (pl as any).name && <sprite position={[p[0], SCALE * 2.2 + (hot ? .7 : 0), p[1]]} scale={[(pl as any).name.ar * (hot ? 2.0 : 1.35), hot ? 2.0 : 1.35, 1]}>
          <spriteMaterial map={(pl as any).name.t} transparent depthTest={false} toneMapped={false} opacity={hot ? 1 : .8} /></sprite>}
      </group>); })}
    {/* pas yayları (ışıklı tüp) ve koşu okları */}
    {S.trails.map((tr, i) => { const fade = tr.age > 0 ? cl(1 - tr.age / 2.2) : 1; if (fade <= 0 || tr.p <= .01) return null;
      if (tr.pass) { const A = new THREE.Vector3(tr.A[0], .4, tr.A[1]), B = new THREE.Vector3(tr.B[0], .4, tr.B[1]), M = A.clone().lerp(B, .5); M.y = tr.lob ? 10 : 1.4;
        const cur = new THREE.QuadraticBezierCurve3(A, M, B), pts = cur.getPoints(48).slice(0, Math.max(2, Math.round(48 * tr.p) + 1));
        return <mesh key={i}><tubeGeometry args={[new THREE.CatmullRomCurve3(pts), 48, .16, 8, false]} /><meshBasicMaterial color={gold} transparent opacity={.95 * fade} toneMapped={false} /></mesh>; }
      const A = new THREE.Vector3(tr.A[0], .06, tr.A[1]), B = new THREE.Vector3(tr.B[0], .06, tr.B[1]), D = B.clone().sub(A), L = D.length() * tr.p; if (L < .5) return null;
      const ang = Math.atan2(D.x, D.z), col = tr.side === 'h' ? '#7FE3FF' : '#FF6B6B';
      return (<group key={i} position={A.toArray()} rotation={[0, ang, 0]}>
        {Array.from({ length: Math.floor(L / 1.6) }).map((_, j) => <mesh key={j} position={[0, 0, j * 1.6 + .5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[.42, .9]} /><meshBasicMaterial color={col} transparent opacity={.85 * fade} toneMapped={false} /></mesh>)}
        <mesh position={[0, 0, L]} rotation={[-Math.PI / 2, 0, Math.PI]}><circleGeometry args={[1.1, 3]} /><meshBasicMaterial color={col} transparent opacity={.95 * fade} toneMapped={false} /></mesh>
      </group>); })}
    {/* top */}
    <mesh position={[S.ball[0], .35 + S.ball[2], S.ball[1]]} castShadow><sphereGeometry args={[.55, 32, 16]} /><meshStandardMaterial color={'#FFFFFF'} emissive={'#FFFFFF'} emissiveIntensity={.35} roughness={.4} /></mesh>
    {/* gol / soru flaşı */}
    {S.flash && <mesh position={[S.flash.X[0], .1, S.flash.X[1]]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + S.flash.a * 9}><ringGeometry args={[.9, 1.2, 64]} />
      <meshBasicMaterial color={S.flash.q ? '#7FE3FF' : gold} transparent opacity={cl(1 - S.flash.a / 1.2)} toneMapped={false} /></mesh>}
    <EffectComposer multisampling={0}>
      <SMAA />
      <Bloom intensity={.9} luminanceThreshold={.7} luminanceSmoothing={.2} mipmapBlur />
      <Vignette offset={.3} darkness={.7} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={.25} />
    </EffectComposer>
  </>);
};

export const taktikDur = (pl: Play) => Math.round((playLen(pl) + .6 + 1.6) * 30);

export const Taktik3D: React.FC<{ ep: EP; play: Play; title?: string; kick?: string }> = ({ ep, play, title, kick }) => {
  const { width, height, fps } = useVideoConfig(); const f = useCurrentFrame();
  const [h] = useState(() => delayRender('xbot')); const [gltf, setG] = useState<any>(null);
  useEffect(() => {
    const F = [['Unbounded', 800, 'unbounded'], ['Manrope', 800, 'manrope'], ['JetBrains Mono', 700, 'jetbrains-mono']] as const;
    const fonts = Promise.all(F.flatMap(([fam, w, dir]) => ['latin', 'latin-ext'].map(sub => new FontFace(fam, `url(${staticFile(`fonts/${dir}-${sub}-${w}-normal.woff2`)})`, { weight: String(w) }).load().then(ff => (document.fonts as any).add(ff)))));
    Promise.all([new GLTFLoader().loadAsync(staticFile('models/Xbot.glb')), fonts])
    .then(([g]) => { setG(g); continueRender(h); }).catch(e => { console.error(e); continueRender(h); }); }, [h]);
  const tIn = interpolate(f, [8, 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (<AbsoluteFill style={{ background: '#05070C' }}>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
      {gltf && <Scene ep={ep} play={play} gltf={gltf} />}
    </ThreeCanvas>
    {title && <div style={{ position: 'absolute', left: 110, top: 90, opacity: tIn, transform: `translateX(${(1 - tIn) * -30}px)` }}>
      <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 26, letterSpacing: 7, color: '#D4AF5A' }}>{kick}</div>
      <div style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 64, color: '#F4EFE6', marginTop: 8, textShadow: '0 6px 30px rgba(0,0,0,.6)' }}>{title}</div></div>}
  </AbsoluteFill>);
};
