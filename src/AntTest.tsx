// a00 v4 — Colony Underfoot probni klip (10 s). Pravila: docs/colony_underfoot/COLONY_UNDERFOOT_PLAYBOOK.md
// S1 REAL FOOTAGE (NPS, Pogonomyrmex sp., statičan kadar) -> S2 2D RECONSTRUCTION (presek po Tschinkel 2004; kamera ulazi u komoru matice)
// -> rez -> S3 REAL FOOTAGE (ulaz, bliže). Oznake: bele na tamnoj pločici; linija nikad ne prelazi tekst.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/500-italic.css';
import {Grain, land} from './craft';
import {AntPhoto, roam} from './antPhoto';
import W from '../episodes/a00_red_ant_test/words.json';

const SERIF = '"Source Serif 4", serif', SANS = '"IBM Plex Sans", sans-serif';
const INK = '#efe6d2', CAV = '#140d09', RED = '#c0392b';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FPS = 30, fr = (s: number) => Math.round(s * FPS);
const at = (w: string, n = 0) => fr(W.words.filter((x) => x.w.replace(/[.,]/g, '') === w)[n].s);
export const ANT_DUR = fr(10);
const T1 = at('Thousands') - 7;                       // spust pod zemlju
const P0 = at('and') - 2, P1 = P0 + 22;               // kamera ulazi u komoru matice
const T2 = fr(W.words[W.words.length - 1].e) + 5;     // rez nazad na pravi snimak

// ---------- oznaka: tamna pločica, beli tekst, crvena ivica; otkriva se brisanjem ----------
const Plate: React.FC<{t: string; x: number; y: number; a: number; size?: number; align?: 'left' | 'right'}> = ({t, x, y, a, size = 24, align = 'left'}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [a, a + 9], [0, 1], {...cl, easing: land});
  if (k <= 0) return null;
  return <div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? 1920 - x : undefined, top: y,
    background: 'rgba(14,11,9,0.88)', padding: '8px 16px 9px 13px', borderLeft: `4px solid ${RED}`, color: '#fff', fontFamily: SANS, fontWeight: 600,
    fontSize: size, letterSpacing: '0.07em', whiteSpace: 'nowrap', clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`, transform: `translateX(${(1 - k) * -10}px)`,
    boxShadow: '0 4px 14px rgba(0,0,0,0.35)'}}>{t}</div>;
};
// linija oznake: tačka na objektu -> ivica pločice (crta se od objekta ka pločici)
const Leader: React.FC<{x1: number; y1: number; x2: number; y2: number; a: number}> = ({x1, y1, x2, y2, a}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [a - 6, a + 2], [0, 1], {...cl, easing: land});
  if (k <= 0) return null;
  return <g style={{filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.7))'}}>
    <circle cx={x1} cy={y1} r={5 * Math.min(1, k * 2)} fill="#fff" />
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke="#fff" strokeWidth={2.2} />
  </g>;
};

// ---------- S2a: PRAVI aluminijumski odlivak gnezda (Tschinkel & Hanley 2017, CC BY 4.0) na pravoj teksturi tla ----------
const CS = 1000 / 1290, CAST_W = 380 * CS, CAST_H = 1000, CX0 = 960 - CAST_W / 2 - 10, CY0 = 36;
const CastShot: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [T1 + 4, P0 + 2], [1, 1.1], cl);  // ceo odlivak u kadru, spor push-in
  const c = (x: number, y: number) => [CX0 + x * CS, CY0 + y * CS];
  const top = c(250, 70), ch = c(312, 537);
  return <AbsoluteFill style={{top: 1080, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: '960px 420px'}}>
      <Img src={staticFile('ant/cast/soil_bg.jpg')} style={{position: 'absolute', left: -60, top: -40, width: 2040, height: 1200, objectFit: 'cover'}} />
      <Img src={staticFile('ant/cast/pbadius_cast.png')} style={{position: 'absolute', left: CX0, top: CY0, width: CAST_W, height: CAST_H,
        filter: 'drop-shadow(12px 18px 14px rgba(0,0,0,0.6)) contrast(1.06) brightness(1.06)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <Leader x1={top[0]} y1={top[1]} x2={1180} y2={182} a={at('Thousands') + 4} />
        <Leader x1={ch[0]} y1={ch[1]} x2={1180} y2={470} a={at('workers')} />
      </svg>
      <Plate t="REAL NEST · ALUMINUM CAST" x={1180} y={160} a={at('Thousands') + 4} />
      <Plate t="CHAMBERS" x={1180} y={448} a={at('workers')} />
    </div>
    <div style={{position: 'absolute', right: 40, top: 40, background: 'rgba(14,11,9,0.7)', padding: '5px 10px', fontFamily: SANS, fontWeight: 500, fontSize: 15,
      color: 'rgba(255,255,255,0.85)'}}>Nest cast: Tschinkel &amp; Hanley 2017 · PLOS ONE · CC BY 4.0</div>
  </AbsoluteFill>;
};

// ---------- S2b: komora matice — Blender presek (CC0 teksture) + mravi od PRAVIH fotografija + pravo leglo ----------
const Q = [840, 630, 150, 32];
const floorY = (c: number[], x: number) => { const u = Math.max(-1, Math.min(1, (x - c[0]) / c[2])); return c[1] + c[3] * 0.4 * Math.pow(1 - u * u, 0.7) - 1; };
const QueenShot: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [P0, T2], [2.5, 2.78], {...cl, easing: Easing.out(Easing.quad)});
  const cx = interpolate(f, [P0, T2], [Q[0] + 10, Q[0] - 25], cl), cy = Q[1] - 20;
  const tx = 960 - cx * k, ty = 540 - cy * k, P = (x: number, y: number) => [x * k + tx, y * k + ty];
  const workers: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const sd = `q${i}`, r = roam(f, sd, Q[0] - 40, Q[0] + Q[2] * 0.75, 0.7 * (0.8 + random(sd) * 0.4), random(sd + 's'));
    workers.push(<g key={sd} transform={`translate(${r.x} ${floorY(Q, r.x)}) scale(${r.dir * r.sx} 1)`}><AntPhoto d={r.d} f={f} seed={sd} L={24 + random(sd + 'L') * 4} grade={0.35} /></g>);
  }
  for (let i = 0; i < 3; i++) {
    const sd = `sh${i}`, up = i % 2 === 0, d = (f - P0) * 0.9 + random(sd) * 200, y = up ? 760 - (d % 300) : 470 + (d % 300);
    workers.push(<g key={sd} transform={`translate(${up ? 975 : 951} ${y}) rotate(${up ? -90 : 90})`}><AntPhoto d={d} f={f} seed={sd} L={22} grade={0.45} shadow={0} /></g>);
  }
  const fy = floorY(Q, Q[0] + 8), qa = P(Q[0] - 100, floorY(Q, Q[0] - 100) - 12), ba = P(Q[0] + 8, fy - 8);
  return <AbsoluteFill style={{overflow: 'hidden', background: '#1a120c'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${k})`}}>
      <Img src={staticFile('ant/nest/section.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
      <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
        <defs><clipPath id="mound"><path d={`M ${Q[0] - 24} ${fy + 1} C ${Q[0] - 18} ${fy - 15}, ${Q[0] + 30} ${fy - 17}, ${Q[0] + 42} ${fy + 1} Z`} /></clipPath></defs>
        <image href={staticFile('ant/cast/brood_pile.png')} x={Q[0] - 26} y={fy - 40} width={70} height={93} clipPath="url(#mound)" preserveAspectRatio="xMidYMid slice" />
        <g transform={`translate(${Q[0] - 92} ${floorY(Q, Q[0] - 92)})`}><AntPhoto d={0} f={f} seed="queen" L={34} queen /></g>
        {workers}
      </svg>
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <Leader x1={qa[0]} y1={qa[1]} x2={qa[0] - 130} y2={qa[1] - 170} a={P0 + 8} />
      <Leader x1={ba[0]} y1={ba[1]} x2={ba[0] + 90} y2={ba[1] - 200} a={P0 + 14} />
    </svg>
    <Plate t="QUEEN" x={qa[0] - 130} y={qa[1] - 192} a={P0 + 8} align="right" />
    <Plate t="EGGS & LARVAE" x={ba[0] + 90} y={ba[1] - 222} a={P0 + 14} />
    <div style={{position: 'absolute', left: 40, top: 34, background: 'rgba(14,11,9,0.7)', padding: '5px 10px', fontFamily: SANS, fontWeight: 500, fontSize: 15,
      letterSpacing: '0.1em', color: 'rgba(255,255,255,0.85)'}}>ILLUSTRATIVE RECONSTRUCTION</div>
  </AbsoluteFill>;
};

// ---------- strelica: čista, crta se jednom i STOJI (kadar je statičan) ----------
const Arrow: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [a, a + 11], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  if (k <= 0) return null;
  const h = interpolate(f, [a + 8, a + 13], [0, 1], {...cl, easing: land});
  return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.75))'}}>
    <path d="M 1318 268 C 1250 300, 1150 352, 1098 410" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    <g transform={`translate(1092 417) rotate(132) scale(${h})`}><path d="M 0 0 L -26 -14 L -20 0 L -26 14 Z" fill="#fff" /></g>
  </svg>;
};

const Footage: React.FC<{close?: boolean}> = ({close}) => {
  const f = useCurrentFrame();
  const z = close ? interpolate(f, [T2, ANT_DUR], [1.12, 1.17], cl) : 1;
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '955px 500px'}}>
    <OffthreadVideo src={staticFile('ant/nps_harvester.mp4')} muted style={{width: 1920, height: 1080, objectFit: 'cover', filter: 'saturate(0.9) contrast(1.05)'}} />
  </AbsoluteFill>;
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const down = interpolate(f, [T1, T1 + 12], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  return <AbsoluteFill style={{transform: `translateY(${-down * 1080}px)`}}>
    <Footage />
    {f < T1 + 1 && <><Arrow a={at('hole') + 2} /><Plate t="NEST ENTRANCE" x={1330} y={226} a={at('hole') + 8} /></>}
    {f >= T1 - 2 && <CastShot />}
  </AbsoluteFill>;
};

// ---------- titl: čist, beo, čitljiv (blagi tamni prelaz dole) ----------
const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const groups: typeof W.words[] = []; let g: typeof W.words = [];
  W.words.forEach((w, i) => { g.push(w); if (/[.,]$/.test(w.w) || g.length >= 7 || i === W.words.length - 1) { groups.push(g); g = []; } });
  const cur = groups.find((gg, i) => t >= gg[0].s - 0.1 && t < (groups[i + 1]?.[0].s ?? gg[gg.length - 1].e + 0.6) - 0.1);
  if (!cur) return null;
  return <div style={{position: 'absolute', bottom: 66, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 50, lineHeight: 1.25,
    color: '#fff', textShadow: '0 2px 3px rgba(0,0,0,1), 0 0 14px rgba(0,0,0,0.85)'}}>
    {cur.map((w, i) => <span key={i} style={{opacity: t >= w.s - 0.04 ? 1 : 0.78}}>{w.w}{i < cur.length - 1 ? ' ' : ''}</span>)}
  </div>;
};

export const AntTest: React.FC = () => {
  const f = useCurrentFrame();
  const fast = f >= T1 - 1 && f <= T1 + 13;
  const sp = at('harvester');
  return <AbsoluteFill style={{background: '#000'}}>
    {f < P0 ? (fast ? <CameraMotionBlur shutterAngle={180} samples={12}><World /></CameraMotionBlur> : <World />) : f < T2 ? <QueenShot /> : <Footage close />}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 72%, rgba(0,0,0,0.42) 100%)'}} />
    <Grain amount={0.05} vignette={0.28} />
    {f < T1 && <div style={{position: 'absolute', left: 64, top: 58, background: 'rgba(14,11,9,0.88)', borderLeft: `4px solid ${RED}`, padding: '12px 22px 14px 18px',
      clipPath: `inset(0 ${(1 - interpolate(f, [sp, sp + 10], [0, 1], {...cl, easing: land})) * 100}% 0 0)`}}>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: '#fff', lineHeight: 1.1}}>Harvester ants</div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.85)', marginTop: 4}}><i>Pogonomyrmex</i> sp. · Capitol Reef, Utah</div>
    </div>}
    {(f < T1 || f >= T2) && <div style={{position: 'absolute', right: 40, top: 40, background: 'rgba(14,11,9,0.7)', padding: '5px 10px', fontFamily: SANS, fontWeight: 500,
      fontSize: 15, color: 'rgba(255,255,255,0.85)'}}>Footage: NPS · public domain</div>}
    <Captions />
    <Audio src={staticFile('ant/a00_mix.wav')} />
  </AbsoluteFill>;
};
