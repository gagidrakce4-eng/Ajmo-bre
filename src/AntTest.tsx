// a00 v4 — Colony Underfoot probni klip (10 s). Pravila: docs/colony_underfoot/COLONY_UNDERFOOT_PLAYBOOK.md
// v5 — SAMO PRAVE SLIKE: S1 NPS snimak ulaza -> spust -> S2 pravi aluminijumski odlivak (~3.6 s) -> S3 pravi snimci P. badius (gužva -> radnica) + kinetički tekst.
// Oznake: bez pločica — beo tekst sa mekom senkom + tanka linija.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/500-italic.css';
import {Grain, land} from './craft';
import W from '../episodes/a00_red_ant_test/words.json';

const SERIF = '"Source Serif 4", serif', SANS = '"IBM Plex Sans", sans-serif';
const INK = '#efe6d2', CAV = '#140d09', RED = '#c0392b';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FPS = 30, fr = (s: number) => Math.round(s * FPS);
const at = (w: string, n = 0) => fr(W.words.filter((x) => x.w.replace(/[.,]/g, '') === w)[n].s);
export const ANT_DUR = fr(10);
const T1 = at('harvester') - 8;                       // spust pod zemlju (odlivak ~3.6 s)
const P0 = at('live') - 3;                            // rez na pravi snimak gužve (odlivak ~2.7 s)
const Q2 = fr(7.75);                                  // rez na jednu radnicu

// ---------- oznaka: tamna pločica, beli tekst, crvena ivica; otkriva se brisanjem ----------
const Plate: React.FC<{t: string; x: number; y: number; a: number; size?: number; align?: 'left' | 'right'}> = ({t, x, y, a, size = 30, align = 'left'}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [a, a + 10], [0, 1], {...cl, easing: land});
  if (k <= 0) return null;
  return <div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? 1920 - x : undefined, top: y,
    color: '#fff', fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: '0.09em', whiteSpace: 'nowrap', opacity: k,
    transform: `translateY(${(1 - k) * 8}px)`, textShadow: '0 1px 2px rgba(0,0,0,0.9), 0 0 18px rgba(0,0,0,0.65)'}}>{t}</div>;
};
const Credit: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', right: 36, top: 32, fontFamily: SANS, fontWeight: 500, fontSize: 16,
  color: 'rgba(255,255,255,0.8)', textShadow: '0 1px 3px rgba(0,0,0,0.9)'}}>{t}</div>;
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
        <Leader x1={top[0]} y1={top[1]} x2={1166} y2={180} a={T1 + 18} />
        <Leader x1={ch[0]} y1={ch[1]} x2={1166} y2={468} a={at('workers')} />
      </svg>
      <Plate t="REAL NEST · ALUMINUM CAST" x={1180} y={160} a={T1 + 18} />
      <Plate t="CHAMBERS" x={1180} y={448} a={at('workers')} />
    </div>
    <Credit t="Nest cast: Tschinkel & Hanley 2017 · PLOS ONE · CC BY 4.0" />
  </AbsoluteFill>;
};

// ---------- S3: PRAVI snimci P. badius (Bob Peterson, CC BY 2.0) — gužva na ulazu -> rez -> jedna radnica ----------
const Clip: React.FC<{src: string; from: number; z0: number; z1: number; o: string}> = ({src, from, z0, z1, o}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{transform: `scale(${interpolate(f, [from, ANT_DUR], [z0, z1], cl)})`, transformOrigin: o}}>
    <Sequence from={from}><OffthreadVideo src={staticFile(src)} muted style={{width: 1920, height: 1080, filter: 'contrast(1.04) saturate(0.95)'}} /></Sequence>
  </AbsoluteFill>;
};
// kinetički tekst: reč po reč izranja iz maske, tanka crvena linija
const Kinetic: React.FC<{lines: [string, number][]}> = ({lines}) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [lines[0][1] - 4, lines[0][1] + 10], [0, 1], {...cl, easing: land});
  return <div style={{position: 'absolute', left: 96, top: 330}}>
    <div style={{width: 90 * r, height: 3, background: RED, marginBottom: 18}} />
    {lines.map(([t, a], i) => { const k = interpolate(f, [a, a + 11], [0, 1], {...cl, easing: land});
      return <div key={i} style={{overflow: 'hidden', height: 112}}><div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 104, lineHeight: '112px', color: '#fff',
        transform: `translateY(${(1 - k) * 112}px)`, textShadow: '0 2px 4px rgba(0,0,0,0.7), 0 0 30px rgba(0,0,0,0.55)'}}>{t}</div></div>; })}
  </div>;
};
const Species: React.FC<{a: number; name: string; sci: string; where: string}> = ({a, name, sci, where}) => {
  const f = useCurrentFrame(); const k = interpolate(f, [a, a + 12], [0, 1], {...cl, easing: land});
  return <div style={{position: 'absolute', left: 70, top: 56, opacity: k, transform: `translateY(${(1 - k) * 8}px)`, textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 18px rgba(0,0,0,0.6)'}}>
    <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: '#fff', lineHeight: 1.1}}>{name}</div>
    <div style={{width: 64 * k, height: 2, background: RED, margin: '10px 0 8px'}} />
    <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.9)'}}><i>{sci}</i> · {where}</div>
  </div>;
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

const Footage: React.FC = () => {
  return <AbsoluteFill>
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
    return <AbsoluteFill style={{background: '#000'}}>
    {f < P0 ? (fast ? <CameraMotionBlur shutterAngle={180} samples={12}><World /></CameraMotionBlur> : <World />)  : <><Clip src="ant/clips/badius_crowd.mp4" from={P0} z0={1} z1={1.06} o="60% 45%" />
      {f >= Q2 && <AbsoluteFill><Clip src="ant/clips/badius_worker.mp4" from={Q2} z0={1.02} z1={1.08} o="52% 50%" /></AbsoluteFill>}</>}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 72%, rgba(0,0,0,0.42) 100%)'}} />
    <Grain amount={0.05} vignette={0.28} />
    {f < T1 && (() => { const k = interpolate(f, [12, 24], [0, 1], {...cl, easing: land}); return <div style={{position: 'absolute', left: 70, top: 56, opacity: k,
      transform: `translateY(${(1 - k) * 8}px)`, textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 18px rgba(0,0,0,0.6)'}}>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: '#fff', lineHeight: 1.1}}>Harvester ants</div>
      <div style={{width: 64 * k, height: 2, background: RED, margin: '10px 0 8px'}} />
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.9)'}}><i>Pogonomyrmex</i> sp. · Capitol Reef, Utah</div>
    </div>; })()}
    {f < T1 && <Credit t="Footage: NPS · public domain" />}
    {f >= P0 && <><Species a={P0 + 6} name="Florida harvester ants" sci="Pogonomyrmex badius" where="Juno Dunes, Florida" />
      <Kinetic lines={[['No boss.', at('not')], ['No orders.', at('orders')]]} /><Credit t="Footage: Bob Peterson · CC BY 2.0" /></>}
    <Captions />
    <Audio src={staticFile('ant/a00_mix.wav')} />
  </AbsoluteFill>;
};
