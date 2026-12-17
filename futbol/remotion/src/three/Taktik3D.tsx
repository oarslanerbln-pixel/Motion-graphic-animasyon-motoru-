// KIRK SEKİZ · 3D taktik analiz: veri dosyasındaki play formatı (ball0, steps: runs/ball/lob/shot/hl/q) → animasyonlu 3D sahne
// Koşan manken oyuncular (Xbot, kit renklerine boyanır), gerçek gölgeler, ışıklı pas yayları, koşu okları, yayın kamerası, bloom.
// Deterministik: her kare playEval(T) ile baştan hesaplanır; animasyon karıştırıcı zamanı elle ayarlanır.
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, SMAA } from '@react-three/postprocessing';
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

export type Play = { ball0: string | [number, number]; steps: any[]; lead?: number; tail?: number };
type EP = { lineup: { nm: string; pos: string; x: number; y: number }[]; opp: [number, number][]; home: any; away: any };

// ---------- oyun değerlendirme (taktik.js playEval portu) ----------
const refKey = (ep: EP, r: any) => { if (Array.isArray(r)) return null; const [s, v] = String(r).split(':'); if (s === 'a') return 'a' + (+v);
  const i = ep.lineup.findIndex(p => p.nm === v || p.pos === v); return i >= 0 ? 'h' + i : null; };
const playLen = (pl: Play) => pl.steps.reduce((s, st) => s + st.d, 0);
// karar anı: slow:true > shot > son lob. Video zamanı → oyun zamanı (karar anında 0,25× ağır çekim)
const SLOW_V = 2.2, SLOW_P = .55;
export const keyTime = (pl: Play) => {
  const st0: number[] = []; let t = 0; pl.steps.forEach(st => { st0.push(t); t += st.d; });
  let k = pl.steps.findIndex(st => st.slow); if (k < 0) k = pl.steps.findIndex(st => st.shot);
  if (k < 0) { for (let i = pl.steps.length - 1; i >= 0; i--) if (pl.steps[i].lob) { k = i; break; } }
  if (k < 0) return null; const st = pl.steps[k]; return st0[k] + st.d * (st.shot ? .1 : .3); };
const remap = (pl: Play, v: number) => { const kt = keyTime(pl); if (kt == null) return { tp: v, sl: 0 };
  if (v < kt) return { tp: v, sl: 0 }; if (v < kt + SLOW_V) { const u = (v - kt) / SLOW_V; const sl = Math.sin(Math.PI * u); return { tp: kt + SLOW_P * u, sl, u }; }
  return { tp: v - SLOW_V + SLOW_P, sl: 0 }; };
function playEval(ep: EP, pl: Play, T: number) {
  const pos: Record<string, [number, number]> = {};
  ep.lineup.forEach((p, i) => pos['h' + i] = P(p.x, p.y)); ep.opp.forEach(([x, y], i) => pos['a' + i] = P(x, y));
  const trails: any[] = [], hl = new Set<string>(), zones: any[] = []; let holder = Array.isArray(pl.ball0) ? null : refKey(ep, pl.ball0);
  let bp: [number, number] = holder ? [...pos[holder]] as any : P(...(pl.ball0 as [number, number])), bz = 0, t = 0, flash: any = null, label = '';
  for (const st of pl.steps) {
    const d = st.d; if (T < t) break;
    const u = cl((T - t) / d), e = eIO(u), age = T - (t + d); const tgt: Record<string, [number, number]> = {};
    for (const [r, to] of (st.runs || [])) { const k = refKey(ep, r); if (!k) continue; const A = pos[k], B = P(to[0], to[1]); tgt[k] = B;
      pos[k] = [lerp(A[0], B[0], e), lerp(A[1], B[1], e)]; trails.push({ A, B, p: e, age, run: true, side: k[0] }); }
    if (st.hl) { hl.clear(); st.hl.forEach((r: any) => { const k = refKey(ep, r); if (k) hl.add(k); }); }   // vurgu: son başlayan adımın oyuncuları
    if (st.zone) { zones.forEach(z => z.a *= 1 - cl((T - t) / .45)); zones.push({ ...st.zone, a: cl((T - t) / .5) }); }   // yeni bölge gelince eskisi söner
    let goal: [number, number] | null = st.shot ? (st.shot === 'home' ? [-52.5, 1.5] : [52.5, -1.5]) : null;
    if (st.ball !== undefined || goal) {
      const k = goal ? null : refKey(ep, st.ball), A: [number, number] = [...bp] as any;
      // uzun adımda yer pası ≈1,1 sn'de varır (top süzülmesin), alıcı koşuyorsa hareketli hedefe gider
      const cap = !st.lob && !goal && !!k && d > 1.3, uu = cap ? cl((T - t) / 1.1) : u;
      const B = goal || (k ? (cap ? pos[k] : (tgt[k] || pos[k])) : P(st.ball[0], st.ball[1]));
      const ub = st.lob ? slowmo(uu) : eIO(uu); bp = [lerp(A[0], B[0], ub), lerp(A[1], B[1], ub)];
      bz = st.lob ? Math.sin(Math.PI * u) * 9 : goal ? Math.sin(Math.PI * u * .8) * 1.6 : 0;
      if (!goal) trails.push({ A, B, p: ub, age, pass: true, lob: !!st.lob });
      holder = uu >= 1 ? k : null; if (goal && u >= 1) flash = { X: B, a: age, side: st.shot };
    } else if (holder) { bp = [...pos[holder]] as any; bz = 0; }
    if (st.q && T >= t) flash = { X: bp, a: T - t, q: true };
    if (st.label) label = st.label;
    t += d;
  }
  if (holder && pos[holder]) bp = [pos[holder][0] + .9, pos[holder][1] + .6];
  return { pos, ball: [bp[0], bp[1], bz] as [number, number, number], trails, hl, flash, holder, label, zones: zones.filter(z => z.a > .01) };
}

// ---------- saha dokusu (canvas: şeritler + gürültü + çizgiler) ----------
const pitchTex = () => {
  const S = 28, M = 6, c = document.createElement('canvas'); c.width = (PW + 2 * M) * S; c.height = (PH + 2 * M) * S; const g = c.getContext('2d')!;
  for (let i = 0; i < Math.ceil((PW + 2 * M) / 5.25); i++) { g.fillStyle = i % 2 ? '#23803A' : '#3BA753'; g.fillRect(i * 5.25 * S, 0, 5.25 * S + 1, c.height); }
  for (let j = 0; j < Math.ceil((PH + 2 * M) / 6.8); j++) if (j % 2) { g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(0, j * 6.8 * S, c.width, 6.8 * S + 1); }
  let a = 9; const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90000; i++) { const x = r() * c.width, y = r() * c.height, l = .3 + r() * .8; g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '160,220,150'},${.04 + r() * .05})`; g.fillRect(x, y, 1.2, l * S * .25); }
  const grd = g.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, c.width * .6); grd.addColorStop(0, 'rgba(255,250,225,.08)'); grd.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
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

// HTML başlık (sol üst) ve skor bandı (sağ üst) altına düşen etiketleri söndür (NDC koordinatları)
const hudClear = (x: number, y: number) => { const sm = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const title = sm(-.2, -.32, x) * sm(.5, .62, y), bar = sm(.3, .42, x) * sm(.7, .8, y); return 1 - Math.max(title, bar); };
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
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const RV = remap(play, Math.max(0, frame / fps - (play.lead ?? .6))); const T = RV.tp; // .6 sn açılış
  const { camera, size } = useThree();
  const tex = useMemo(pitchTex, []);
  const spotTex = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,240,200,.9)'); gr.addColorStop(.55, 'rgba(255,230,180,.35)'); gr.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }, []);
  const zoneTex = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(256, 256, 40, 256, 256, 360); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 14; g.setLineDash([34, 22]); g.strokeRect(10, 10, 492, 492);
    g.globalAlpha = .18; g.lineWidth = 6; g.setLineDash([]); for (let i = -512; i < 512; i += 44) { g.beginPath(); g.moveTo(i, 512); g.lineTo(i + 512, 0); g.stroke(); }
    return new THREE.CanvasTexture(c); }, []);
  const zl = useMemo(() => new Map<string, any>(), []); const zoneLabel = (t: string) => { if (!zl.has(t)) zl.set(t, nameTex(t, '#7FE3FF')); return zl.get(t); };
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
  const sl = Easing.inOut(Easing.cubic)(RV.sl), su = (RV as any).u ?? (T > (keyTime(play) ?? 1e9) ? 1 : 0);
  const orbit = -.42 + Math.min(T, 7) * .03 + Easing.inOut(Easing.cubic)(cl(su)) * 1.1;
  const hk = [...S.hl].map(k => S.pos[k]).filter(Boolean)[0] as [number, number] | undefined;
  const kx = hk ? lerp(hk[0], S.ball[0], .35) : S.ball[0], kz = hk ? lerp(hk[1], S.ball[1], .35) : S.ball[1];
  const kw = Math.max(sl, hk ? .3 : 0), cx = lerp(fx, kx, kw), cz = lerp(fz, kz, kw);   // vurgulu oyuncuyu da kadraja al
  const dist = lerp(lerp(70, 40, intro), 17, sl), hgt = lerp(lerp(52, 22, intro), 6.5, sl);
  const pc = camera as THREE.PerspectiveCamera; pc.fov = lerp(32, 38, sl); pc.near = .5; pc.far = 800;
  pc.position.set(cx + Math.sin(orbit) * dist, hgt, cz + Math.cos(orbit) * dist); pc.lookAt(cx, lerp(1.5, 2.6, sl), cz); if (size.height) pc.aspect = size.width / size.height; pc.updateProjectionMatrix(); pc.updateMatrixWorld(true);

  const gold = '#D4AF5A';
  return (<>
    <color attach="background" args={['#5F7FA8']} />
    <hemisphereLight args={['#E6EEFF', '#3C5A34', 1.1]} />
    <directionalLight position={[-30, 70, 40]} intensity={2.5} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-.0004}
      shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={50} shadow-camera-bottom={-50} shadow-camera-near={10} shadow-camera-far={200} shadow-radius={3} />
    <directionalLight position={[40, 25, -60]} intensity={1.4} color={'#CFE0FF'} />
    <spotLight position={[60, 55, -50]} angle={.6} penumbra={.8} intensity={1800} distance={0} decay={1.4} color={'#FFF1DA'} />
    {/* zemin + saha */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.02, 0]} receiveShadow><planeGeometry args={[400, 300]} /><meshStandardMaterial color={'#25713A'} roughness={1} /></mesh>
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
        {home && (pl as any).name && (() => { const cd = pc.position.distanceTo(new THREE.Vector3(p[0], 4, p[1])), k = (hot ? 2.0 : 1.35) * cd / 46, op0 = (hot ? 1 : .8) * (hot ? 1 : 1 - sl), sv = new THREE.Vector3(p[0], SCALE * 2.05 + k * .38, p[1]).project(pc), op = op0 * hudClear(sv.x, sv.y);
          return op > .02 && <sprite position={[p[0], SCALE * 2.05 + k * .38, p[1]]} scale={[(pl as any).name.ar * k, k, 1]}>
          <spriteMaterial map={(pl as any).name.t} transparent depthTest={false} toneMapped={false} opacity={op} /></sprite>; })()}
      </group>); })}
    {/* kilit oyuncu: yukarıdan ışık konisi */}
    {[...S.hl].map(k => { const p = S.pos[k]; if (!p) return null; const a = .9 + .1 * Math.sin(T * 4);
      return (<group key={'sp' + k} position={[p[0], 0, p[1]]}>
        <mesh position={[0, 11, 0]}><cylinderGeometry args={[.35, 3.4, 22, 40, 1, true]} /><shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide}
          uniforms={{ uA: { value: a } }} vertexShader={`varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`}
          fragmentShader={`uniform float uA; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float rim=pow(abs(dot(normalize(vN),normalize(vV))),1.5); float g=(1.-vUv.y); float al=rim*mix(.02,.2,1.-g)*uA*smoothstep(0.,.15,vUv.y); gl_FragColor=vec4(vec3(1.,.93,.75)*al,al); }`} /></mesh>
        <mesh position={[0, .04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[3.4, 48]} /><meshBasicMaterial map={spotTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} opacity={.5 * a} /></mesh>
      </group>); })}
    {/* boşluk bölgeleri */}
    {S.zones.map((z, i) => { const [x0, y0] = P(z.r[0], z.r[1]), [x1, y1] = P(z.r[2], z.r[3]), w = Math.abs(x1 - x0), d = Math.abs(y1 - y0), cx = (x0 + x1) / 2, cz = (y0 + y1) / 2;
      const a = Easing.out(Easing.cubic)(z.a), pulse = .5 + .5 * Math.sin(T * 3.2);
      return (<group key={'z' + i} position={[cx, .05, cz]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[a, a, 1]}><planeGeometry args={[w, d]} /><meshBasicMaterial map={zoneTex} color={z.col || '#7FE3FF'} transparent opacity={(.35 + .2 * pulse) * a} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        {z.t && (() => { // etiket kadrajdan taşmasın: bölge içinde ekrana en iyi sığan noktayı seç
          const zt = zoneLabel(z.t); let best: number[] = [0, 0], bs = -1e9;
          for (const fx of [0, .25, -.25, .4, -.4]) for (const fz of [0, .3, -.3]) {
            const q = new THREE.Vector3(cx + fx * w, 1.2, cz + fz * d).project(pc), k = 1.9 * pc.position.distanceTo(new THREE.Vector3(cx + fx * w, 0, cz + fz * d)) / 46;
            const hw = zt.ar * k * .5 / (2 * Math.tan(pc.fov * Math.PI / 360) * pc.position.distanceTo(new THREE.Vector3(cx + fx * w, 1.2, cz + fz * d))) * 2 / pc.aspect;
            const sc = -Math.max(0, Math.abs(q.x) + hw - .92) * 10 - Math.max(0, Math.abs(q.y) - .6) * 10 - (Math.abs(fx) + Math.abs(fz)) * .5 + (q.z < 1 ? 0 : -99);
            if (sc > bs) { bs = sc; best = [fx * w, fz * d]; } }
          const kk = 1.9 * pc.position.distanceTo(new THREE.Vector3(cx + best[0], 0, cz + best[1])) / 46;
          return <sprite position={[best[0], 1.2, best[1]]} scale={[zt.ar * kk, kk, 1]}><spriteMaterial map={zt.t} transparent depthTest={false} opacity={a * hudClear(...(([v]) => [v.x, v.y])([new THREE.Vector3(cx + best[0], 1.2, cz + best[1]).project(pc)]) as [number, number])} toneMapped={false} /></sprite>; })()}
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
      <Bloom intensity={.3} luminanceThreshold={.9} luminanceSmoothing={.1} mipmapBlur />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={.06} />
    </EffectComposer>
  </>);
};

export const taktikDur = (pl: Play) => Math.round((playLen(pl) + (pl.lead ?? .6) + (pl.tail ?? 1.6) + (keyTime(pl) != null ? SLOW_V - SLOW_P : 0)) * 30);

export const Taktik3D: React.FC<{ ep: EP; play: Play; title?: string; kick?: string; bar?: { score?: string; min?: number; logo?: boolean } }> = ({ ep, play, title, kick, bar }) => {
  const { width, height, fps } = useVideoConfig(); const f = useCurrentFrame();
  const [h] = useState(() => delayRender('xbot')); const [gltf, setG] = useState<any>(null);
  useEffect(() => {
    const F = [['Unbounded', 800, 'unbounded'], ['Manrope', 800, 'manrope'], ['JetBrains Mono', 700, 'jetbrains-mono'], ['Playfair Display', 900, 'playfair-display']] as const;
    const fonts = Promise.all(F.flatMap(([fam, w, dir]) => ['latin', 'latin-ext'].map(sub => new FontFace(fam, `url(${staticFile(`fonts/${dir}-${sub}-${w}-normal.woff2`)})`, { weight: String(w) }).load().then(ff => (document.fonts as any).add(ff)))));
    Promise.all([new GLTFLoader().loadAsync(staticFile('models/Xbot.glb')), fonts])
    .then(([g]) => { setG(g); continueRender(h); }).catch(e => { console.error(e); continueRender(h); }); }, [h]);
  const tIn = interpolate(f, [8, 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (<AbsoluteFill style={{ background: '#5F7FA8' }}>
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.18 }}>
      {gltf && <Scene ep={ep} play={play} gltf={gltf} />}
    </ThreeCanvas>
    {bar && (() => { const v = Math.max(0, f / fps - (play.lead ?? .6)), RV = remap(play, v), secs = Math.floor((bar.min || 0) * 60 + RV.tp), mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
      const slow = RV.sl > .05;
      return (<div style={{ position: 'absolute', right: 110, top: 86, display: 'flex', alignItems: 'stretch', height: 58, opacity: tIn, transform: `translateY(${(1 - tIn) * -20}px)`, fontFamily: 'Manrope', fontWeight: 800, boxShadow: '0 12px 40px rgba(0,0,0,.5)' }}>
        {bar.logo !== false && <div style={{ background: '#F4EFE6', color: '#070B14', display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: 'Playfair Display, serif', fontSize: 30, fontWeight: 900 }}>48</div>}
        <div style={{ width: 10, background: ep.home.c1, borderRight: `4px solid ${ep.home.c2}` }} />
        <div style={{ background: 'rgba(7,11,20,.92)', color: '#F4EFE6', display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px', fontSize: 28 }}>
          <span>{ep.home.short}</span><span style={{ background: '#D4AF5A', color: '#070B14', padding: '4px 12px', fontSize: 28 }}>{bar.score || '0–0'}</span><span>{ep.away.short}</span></div>
        <div style={{ width: 10, background: ep.away.c1, borderLeft: `4px solid ${ep.away.c2}` }} />
        <div style={{ background: slow ? '#D4AF5A' : '#1A2233', color: slow ? '#070B14' : '#F4EFE6', display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: 'JetBrains Mono', fontSize: 26, minWidth: 110, justifyContent: 'center' }}>
          {slow ? 'AĞIR ÇEKİM' : `${mm}:${ss}`}</div></div>); })()}
    {title && <div style={{ position: 'absolute', left: 110, top: 90, opacity: tIn, transform: `translateX(${(1 - tIn) * -30}px)` }}>
      <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 26, letterSpacing: 7, color: '#D4AF5A' }}>{kick}</div>
      <div style={{ fontFamily: 'Unbounded', fontWeight: 800, fontSize: 64, color: '#F4EFE6', marginTop: 8, textShadow: '0 6px 30px rgba(0,0,0,.6)' }}>{title}</div></div>}
  </AbsoluteFill>);
};
