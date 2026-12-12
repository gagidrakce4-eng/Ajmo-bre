// a00 v3 — Colony Underfoot probni klip (10 s). Pravila: docs/colony_underfoot/COLONY_UNDERFOOT_PLAYBOOK.md
// S1 REAL FOOTAGE (NPS, Pogonomyrmex sp., statičan kadar) -> S2 2D RECONSTRUCTION (presek po Tschinkel 2004; kamera ulazi u komoru matice)
// -> rez -> S3 REAL FOOTAGE (ulaz, bliže). Oznake: bele na tamnoj pločici; linija nikad ne prelazi tekst.
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/500-italic.css';
import {Grain, MarkerStroke, Paper, land} from './craft';
import {AntSide, roam} from './antSide';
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

// ---------- presek gnezda (koordinate panela; vrh = površina) ----------
const SX = 958;
const SHAFT = [[SX, 0], [SX - 9, 70], [SX - 2, 150], [SX + 11, 230], [SX + 4, 330], [SX - 10, 430], [SX - 3, 520], [SX + 10, 610], [SX + 2, 700], [SX - 8, 790], [SX, 880]];
const CH: number[][] = [[1050, 120, 250, 30], [870, 262, 215, 28], [1050, 430, 165, 25], [840, 630, 150, 32], [1020, 850, 100, 21]];
const Q = CH[3];
const chamberPts = ([cx, cy, rx, ry]: number[], seed: string) => {
  const top: number[][] = [], bot: number[][] = [];
  for (let i = 0; i <= 28; i++) {
    const u = -1 + (2 * i) / 28, j = (random(seed + i) - 0.5) * 2.5;
    top.push([cx + u * rx, cy - ry * 1.35 * Math.pow(1 - u * u, 0.5) + j]);
    bot.push([cx + u * rx, cy + ry * 0.4 * Math.pow(1 - u * u, 0.7) + j * 0.4]);
  }
  return [...top, ...bot.reverse(), top[0]];
};
const floorY = (c: number[], x: number) => { const u = Math.max(-1, Math.min(1, (x - c[0]) / c[2])); return c[1] + c[3] * 0.4 * Math.pow(1 - u * u, 0.7) - 1; };

// kamera: posle spusta krece od povrsine, prati okno nadole (otkriva komore jednu po jednu), pa ulazi u komoru matice
const lerp = (a: number, b: number, e: number) => a + (b - a) * e;
const camera = (f: number) => {
  const p = interpolate(f, [T1 + 10, P0 + 6], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)});
  const e = interpolate(f, [P0, P1], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const breathe = interpolate(f, [P1, T2], [0, 0.22], cl);
  const k0 = lerp(1.6, 1.42, p), cx0 = lerp(958, 940, p), cy0 = lerp(337, 520, p);
  const k = lerp(k0, 3.15, e) + breathe, cx = lerp(cx0, Q[0] - 20, e), cy = lerp(cy0, Q[1] - 18, e);
  return {k, tx: 960 - cx * k, ty: 540 - cy * k};
};

const Section: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = T1 + 4, cam = camera(f);
  const P = (x: number, y: number) => [x * cam.k + cam.tx, y * cam.k + cam.ty];
  const workers: React.ReactNode[] = [];
  CH.forEach((c, ci) => {
    const n = ci === 3 ? 2 : ci === 4 ? 2 : 5;
    for (let i = 0; i < n; i++) {
      const sd = `w${ci}-${i}`;
      const r = roam(f, sd, c[0] - c[2] * 0.72, c[0] + c[2] * 0.72, (ci === 3 ? 0.55 : 0.9) * (0.8 + random(sd) * 0.45), random(sd + 's'));
      const L = 23 + random(sd + 'L') * 5;
      workers.push(<g key={sd} transform={`translate(${r.x} ${floorY(c, r.x)}) scale(${r.dir * r.sx} 1)`}
        opacity={interpolate(f, [s0 + 8 + random(sd + 't') * 14, s0 + 12 + random(sd + 't') * 14], [0, 1], cl)}>
        <AntSide d={r.d} f={f} seed={sd} L={L} /></g>);
    }
  });
  // saobraćaj u oknu: gore uz desni zid, dole uz levi (petlja sa nestajanjem na krajevima)
  for (let i = 0; i < 6; i++) {
    const sd = `s${i}`, up = i % 2 === 0, span = 860;
    let d = 0; for (let j = 0; j < f; j++) d += 1.3 * (0.75 + 0.35 * random(sd + Math.floor(j / 20)));
    const u = (random(sd + 'o') * span + d) % span, y = up ? 880 - u : 20 + u;
    const fade = Math.min(1, u / 60, (span - u) / 60);
    workers.push(<g key={sd} transform={`translate(${SX + (up ? 11 : -11)} ${y}) rotate(${up ? -90 : 90})`} opacity={fade * interpolate(f, [s0 + 6, s0 + 12], [0, 1], cl)}>
      <AntSide d={d} f={f} seed={sd} L={22} /></g>);
  }
  const qa = P(Q[0] - 100, floorY(Q, Q[0] - 100) - 13), ba = P(Q[0] + 2, floorY(Q, Q[0]) - 7), ca = P(CH[2][0] + 95, CH[2][1] - 14);
  return <AbsoluteFill style={{top: 1080}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.k})`}}>
      <div style={{position: 'absolute', left: -200, top: -60, width: 2320, height: 1300}}><Paper color="#4b3527" /></div>
      <div style={{position: 'absolute', left: -200, top: -60, width: 2320, height: 1300,
        background: 'linear-gradient(180deg, rgba(150,100,60,0.22) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0.14) 50%, rgba(0,0,0,0.34) 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
        {[[0, 40, 'rgba(176,104,74,0.55)'], [40, 150, 'rgba(140,82,56,0.28)'], [190, 230, 'rgba(90,58,40,0.22)'], [470, 260, 'rgba(70,44,30,0.25)'], [760, 400, 'rgba(40,26,18,0.3)']].map(([y, h, c], i) =>
          <path key={'st' + i} fill={c as string} d={`M -200 ${(y as number) + (i ? 6 * Math.sin(i * 3) : 0)} ${Array.from({length: 24}, (_, j) => `L ${-200 + j * 101} ${(y as number) + (i ? 9 * Math.sin(j * 0.7 + i * 2) + (random('stj' + i + j) - 0.5) * 6 : 0)}`).join(' ')} L 2220 ${(y as number) + (h as number)} L -200 ${(y as number) + (h as number)} Z`} />)}
        {Array.from({length: 90}, (_, i) => { const x = -100 + random('px' + i) * 2120, y = 4 + random('py' + i) * 30, r = 1.5 + random('pr' + i) * 4;
          return <ellipse key={'pb' + i} cx={x} cy={y} rx={r} ry={r * 0.75} fill={random('pc' + i) > 0.5 ? 'rgba(214,170,140,0.55)' : 'rgba(70,35,22,0.5)'} />; })}
        {Array.from({length: 120}, (_, i) => { const x = random('sx' + i) * 1920, y = 10 + random('sy' + i) * 1060, r = 1.5 + random('sr' + i) * 5;
          return <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.7} fill={`rgba(25,15,10,${0.3 + random('so' + i) * 0.35})`} />
            <ellipse cx={x - r * 0.25} cy={y - r * 0.25} rx={r * 0.4} ry={r * 0.22} fill="rgba(220,180,140,0.12)" /></g>; })}
        {[[300, 0, 40, 260], [1500, 0, -30, 330], [1720, 0, 25, 180]].map(([x, y0, b, h], i) =>
          <path key={'r' + i} d={`M ${x} ${y0} C ${x + b} ${h * 0.3} ${x - b} ${h * 0.6} ${x + b * 0.5} ${h}`} stroke="rgba(30,18,12,0.55)" strokeWidth={3} fill="none" />)}
        <MarkerStroke pts={[[-200, 2], [2120, 4]]} at={s0 - 4} dur={6} color={INK} size={3} />
        <polyline points={SHAFT.map((p) => p.join(',')).join(' ')} fill="none" stroke={CAV} strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" />
        <MarkerStroke pts={SHAFT.map(([x, y]) => [x - 15, y])} at={s0} dur={14} color={INK} size={2.6} />
        <MarkerStroke pts={SHAFT.map(([x, y]) => [x + 15, y])} at={s0 + 1} dur={14} color={INK} size={2.6} />
        {CH.map((c, i) => { const pts = chamberPts(c, 'ch' + i); const a = s0 + 2 + i * 3;
          return <g key={i}><polygon points={pts.map((p) => p.join(',')).join(' ')} fill={CAV} opacity={interpolate(f, [a, a + 8], [0, 1], cl)} />
            <MarkerStroke pts={pts} at={a} dur={12} color={INK} size={2.6} /></g>; })}
        <polyline points={SHAFT.map((p) => p.join(',')).join(' ')} fill="none" stroke={CAV} strokeWidth={27} strokeLinejoin="round" strokeLinecap="round" />
        {/* leglo kod matice (donja trećina gnezda): larve (C-oblik) i lutke */}
        {Array.from({length: 11}, (_, i) => { const x = Q[0] - 28 + (i % 6) * 10.5 + random('bx' + i) * 3, y = floorY(Q, x) - 3 - Math.floor(i / 6) * 6;
          return <ellipse key={'b' + i} cx={x} cy={y} rx={i % 4 === 0 ? 5.5 : 4} ry={2.8} fill="#efe3c8" stroke="#b9a483" strokeWidth={0.5}
            opacity={interpolate(f, [s0 + 14, s0 + 20], [0, 1], cl)} transform={`rotate(${(random('br' + i) - 0.5) * 50} ${x} ${y})`} />; })}
        <g transform={`translate(${Q[0] - 92} ${floorY(Q, Q[0] - 92)})`} opacity={interpolate(f, [s0 + 12, s0 + 18], [0, 1], cl)}>
          <AntSide d={0} f={f} seed="queen" L={33} queen base="#7a2e17" dark="#2c0f06" /></g>
        {workers}
      </svg>
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {f < P0 + 4 && <Leader x1={ca[0]} y1={ca[1]} x2={ca[0] + 140} y2={ca[1] - 120} a={at('workers')} />}
      <Leader x1={qa[0]} y1={qa[1]} x2={qa[0] - 150} y2={qa[1] - 150} a={P1 + 2} />
      <Leader x1={ba[0]} y1={ba[1]} x2={ba[0] + 60} y2={ba[1] - 190} a={P1 + 8} />
    </svg>
    {f < P0 + 4 && <Plate t="CHAMBERS" x={ca[0] + 140} y={ca[1] - 142} a={at('workers')} />}
    <Plate t="QUEEN" x={qa[0] - 150} y={qa[1] - 172} a={P1 + 2} align="right" />
    <Plate t="BROOD" x={ba[0] + 60} y={ba[1] - 212} a={P1 + 8} />
    <div style={{position: 'absolute', left: 40, top: 34, background: 'rgba(14,11,9,0.7)', padding: '5px 10px', fontFamily: SANS, fontWeight: 500, fontSize: 15,
      letterSpacing: '0.1em', color: 'rgba(255,255,255,0.85)'}}>ILLUSTRATIVE RECONSTRUCTION · BASED ON NEST CASTS</div>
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
    {f >= T1 - 2 && <Section />}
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
    {f < T2 ? (fast ? <CameraMotionBlur shutterAngle={180} samples={12}><World /></CameraMotionBlur> : <World />) : <Footage close />}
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
