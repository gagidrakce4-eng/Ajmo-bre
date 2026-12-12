// a00 — Colony Underfoot probni klip (10 s). Pravila: docs/colony_underfoot/COLONY_UNDERFOOT_PLAYBOOK.md
// S1 REAL FOOTAGE (NPS, Pogonomyrmex sp.) -> S2 2D RECONSTRUCTION (presek gnezda po Tschinkel 2004) -> S3 REAL FOOTAGE (ulaz, krupno)
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/source-serif-4/400-italic.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/500-italic.css';
import {Grain, MarkerStroke, Paper, land, roughEllipse} from './craft';
import {Ant, walk} from './ant2d';
import W from '../episodes/a00_red_ant_test/words.json';

const SERIF = '"Source Serif 4", serif', SANS = '"IBM Plex Sans", sans-serif';
const INK = '#efe6d2', ANT = '#9c2f22', CAV = '#1a110c';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FPS = 30, fr = (s: number) => Math.round(s * FPS);
const at = (w: string, n = 0) => fr(W.words.filter((x) => x.w.replace(/[.,]/g, '') === w)[n].s);
export const ANT_DUR = fr(10);
const T1 = at('Thousands') - 7, T2 = fr(W.words[W.words.length - 1].e) + 6; // spust / povratak
const ink = 3;
const SC = 1.5, TX = 960 - 960 * SC; // priblizen presek (mrav ~32 px)

// ---------- presek gnezda (koordinate panela 1920 x 1400; vrh = povrsina) ----------
const SHAFT = [[960, 0], [955, 80], [962, 170], [956, 260], [963, 360], [955, 470], [961, 600], [954, 720], [959, 860]];
// komore: [cx, cy, rx, ry] — najvece pri vrhu, razmak raste sa dubinom (Tschinkel 2004)
const CH: number[][] = [[1040, 118, 250, 24], [880, 255, 215, 22], [1050, 420, 160, 20], [880, 620, 125, 19], [1020, 850, 95, 17]];
const chamberPts = ([cx, cy, rx, ry]: number[], seed: string) => {
  const top: number[][] = [], bot: number[][] = [];
  for (let i = 0; i <= 24; i++) {
    const u = -1 + (2 * i) / 24, j = (random(seed + i) - 0.5) * 3;
    top.push([cx + u * rx, cy - ry * 1.5 * Math.pow(1 - u * u, 0.55) + j]);
    bot.push([cx + u * rx, cy + ry * 0.35 * Math.pow(1 - u * u, 0.8) + j * 0.5]);
  }
  return [...top, ...bot.reverse(), top[0]];
};
const off = (pts: number[][], dx: number) => pts.map(([x, y]) => [x + dx, y]);

const Section: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = T1 + 4;
  const lab = (t: string, x: number, y: number, a: number, lx?: number, ly?: number) => {
    const k = interpolate(f, [a, a + 8], [0, 1], {...cl, easing: land});
    return <g opacity={k}>
      {lx !== undefined && <line x1={lx} y1={ly} x2={x - 8} y2={y - 6} stroke={INK} strokeWidth={1.1} strokeDasharray={`${k * 300} 300`} />}
      <text x={x} y={y} fill={INK} style={{fontFamily: SANS, fontWeight: 600, fontSize: 14, letterSpacing: '0.14em'}}>{t}</text>
    </g>;
  };
  // mravi: putanje po oknu i po podu komora; razlicita brzina, faza, velicina (varijacija, ne sinhronizacija)
  const paths: {pts: number[][]; n: number; base: number}[] = [
    {pts: SHAFT, n: 7, base: 2.2},
    ...CH.slice(0, 3).map((c) => ({pts: [[c[0] - c[2] * 0.8, c[1] - 3], [c[0], c[1] - 1], [c[0] + c[2] * 0.8, c[1] - 3]], n: 3, base: 1.3})),
    {pts: [[CH[4][0] - 60, CH[4][1] - 3], [CH[4][0] + 60, CH[4][1] - 3]], n: 2, base: 0.9},
  ];
  const Q = CH[3];
  return <AbsoluteFill style={{top: 1080, height: 1700}}>
    <Paper color="#4a3426" />
    {/* slojevi tla: tamnije sa dubinom */}
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(120,80,50,0.25) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0.18) 55%, rgba(0,0,0,0.38) 100%)'}} />
    <svg width={1920} height={1700} style={{position: 'absolute'}}><g transform={`translate(${TX} 0) scale(${SC})`}>
      {/* kamencici i korenje (razmera: kamen par mm = par px) */}
      {Array.from({length: 70}, (_, i) => <ellipse key={i} cx={random('sx' + i) * 1920} cy={20 + random('sy' + i) * 1300} rx={2 + random('sr' + i) * 6} ry={1.5 + random('sq' + i) * 4}
        fill={`rgba(20,12,8,${0.25 + random('so' + i) * 0.3})`} />)}
      <MarkerStroke pts={[[0, 2], [1920, 4]]} at={s0 - 4} dur={6} color={INK} size={ink} />
      {/* okno: supljina + ivice mastilom */}
      <polyline points={SHAFT.map((p) => p.join(',')).join(' ')} fill="none" stroke={CAV} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" />
      <MarkerStroke pts={off(SHAFT, -9.5)} at={s0} dur={16} color={INK} size={ink} />
      <MarkerStroke pts={off(SHAFT, 9.5)} at={s0 + 2} dur={16} color={INK} size={ink} />
      {CH.map((c, i) => { const pts = chamberPts(c, 'ch' + i); const a = s0 + 4 + i * 4;
        return <g key={i}><polygon points={pts.map((p) => p.join(',')).join(' ')} fill={CAV} opacity={interpolate(f, [a, a + 8], [0, 1], cl)} />
          <MarkerStroke pts={pts} at={a} dur={14} color={INK} size={ink} /></g>; })}
      {/* okno ponovo preko komora: ulaz iz okna u komoru ostaje otvoren */}
      <polyline points={SHAFT.map((p) => p.join(',')).join(' ')} fill="none" stroke={CAV} strokeWidth={17} strokeLinejoin="round" strokeLinecap="round" />
      {/* leglo pored matice (donja trecina gnezda) */}
      {Array.from({length: 9}, (_, i) => <ellipse key={'b' + i} cx={Q[0] + 30 + i * 9 + random('bx' + i) * 4} cy={Q[1] - 4 - random('by' + i) * 6} rx={3.2} ry={2.2}
        fill="#e9dcc0" opacity={interpolate(f, [s0 + 20, s0 + 26], [0, 0.95], cl)} />)}
      {paths.map((p, pi) => Array.from({length: p.n}, (_, i) => {
        const sd = `a${pi}-${i}`, w = walk(p.pts, f, sd, p.base * (0.8 + random(sd) * 0.4), 13, random(sd + 'o'));
        const vis = interpolate(f, [s0 + 10 + random(sd + 't') * 12, s0 + 14 + random(sd + 't') * 12], [0, 1], cl);
        return <g key={sd} opacity={vis}><Ant {...w} seed={sd} f={f} L={20 + random(sd + 'L') * 5} color={ANT} /></g>;
      }))}
      <g opacity={interpolate(f, [s0 + 18, s0 + 24], [0, 1], cl)}>
        <Ant x={Q[0] - 25} y={Q[1] - 5} angle={-8} phase={0} seed="queen" f={f} L={30} color="#7d2519" queen />
      </g>
      {lab('CHAMBERS', 1310, 70, at('workers'), 1250, 104)}
      {lab('QUEEN', 640, 575, at('not'), Q[0] - 48, Q[1] - 14)}
      {lab('BROOD', 1080, 575, at('not') + 6, Q[0] + 72, Q[1] - 12)}
    </g></svg>
  </AbsoluteFill>;
};

const Footage: React.FC = () => {
  const f = useCurrentFrame();
  const z = f < T2 ? interpolate(f, [0, T1], [1, 1.07], cl) : interpolate(f, [T2, ANT_DUR], [1.38, 1.44], {...cl, easing: land});
  const hole = at('hole'), sp = at('harvester');
  const q = interpolate(f, [sp, sp + 10], [0, 1], {...cl, easing: land});
  const e = interpolate(f, [hole + 8, hole + 16], [0, 1], {...cl, easing: land});
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '955px 500px'}}>
      <OffthreadVideo src={staticFile('ant/nps_harvester.mp4')} muted style={{width: 1920, height: 1080, objectFit: 'cover', filter: 'saturate(0.9) contrast(1.04)'}} />
      {f < T2 && <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <MarkerStroke pts={roughEllipse(955, 500, 175, 92, 'hole')} at={hole} dur={14} color={INK} size={ink} />
        <line x1={1105} y1={440} x2={1105 + 150 * e} y2={440 - 110 * e} stroke={INK} strokeWidth={1.8} />
      </svg>}
    </AbsoluteFill>
    {f < T2 && <div style={{position: 'absolute', left: 1268, top: 300, opacity: e, fontFamily: SANS, fontWeight: 600, fontSize: 19, letterSpacing: '0.14em', color: INK,
      textShadow: '0 1px 4px rgba(0,0,0,0.6)'}}>NEST ENTRANCE</div>}
    {f < T2 && <div style={{position: 'absolute', left: 84, top: 66, opacity: q, transform: `translateY(${(1 - q) * 10}px)`, color: INK, textShadow: '0 1px 6px rgba(0,0,0,0.55)'}}>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 42}}>Harvester ants</div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 20, marginTop: 2, opacity: 0.9}}><i>Pogonomyrmex</i> sp. · Capitol Reef, Utah</div>
    </div>}
    <div style={{position: 'absolute', right: 40, bottom: 26, fontFamily: SANS, fontWeight: 500, fontSize: 15, color: 'rgba(239,230,210,0.7)'}}>Footage: NPS (public domain)</div>
  </AbsoluteFill>;
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const down = interpolate(f, [T1, T1 + 12], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const drift = interpolate(f, [T1 + 16, at('not') + 2], [0, 420], {...cl, easing: Easing.inOut(Easing.quad)}) + interpolate(f, [at('not') + 2, T2 + 10], [0, 55], cl); // putovanje kamere ka dubljim komorama
  const up = interpolate(f, [T2, T2 + 10], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const y = (down * 1080 + drift) * (1 - up);
  return <AbsoluteFill style={{transform: `translateY(${-y}px)`}}>
    <Footage />
    {f >= T1 - 2 && f < T2 + 12 && <Section />}
    {f >= T1 - 2 && f < T2 + 12 && <div style={{position: 'absolute', top: 1080 + 22 + drift, left: 40, fontFamily: SANS, fontWeight: 500, fontSize: 15,
      color: 'rgba(239,230,210,0.6)', letterSpacing: '0.08em'}}>ILLUSTRATIVE RECONSTRUCTION · after nest casts (Tschinkel 2004)</div>}
  </AbsoluteFill>;
};

// dokumentarni titl: recenica po recenica (do 7 reci), buduce reci blago prigusene
const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const groups: typeof W.words[] = []; let g: typeof W.words = [];
  W.words.forEach((w, i) => { g.push(w); if (/[.,]$/.test(w.w) || g.length >= 7 || i === W.words.length - 1) { groups.push(g); g = []; } });
  const cur = groups.find((gg, i) => t >= gg[0].s - 0.1 && t < (groups[i + 1]?.[0].s ?? gg[gg.length - 1].e + 0.6) - 0.1);
  if (!cur) return null;
  return <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 46, lineHeight: 1.25,
    textShadow: '0 1px 2px rgba(0,0,0,0.95), 0 0 18px rgba(0,0,0,0.6)'}}>
    {cur.map((w, i) => <span key={i} style={{color: t >= w.s - 0.04 ? '#fbf7ef' : 'rgba(251,247,239,0.68)'}}>{w.w}{i < cur.length - 1 ? ' ' : ''}</span>)}
  </div>;
};

export const AntTest: React.FC = () => {
  const f = useCurrentFrame();
  const fast = (f >= T1 - 1 && f <= T1 + 13) || (f >= T2 - 1 && f <= T2 + 11);
  return <AbsoluteFill style={{background: '#000'}}>
    {fast ? <CameraMotionBlur shutterAngle={180} samples={12}><World /></CameraMotionBlur> : <World />}
    <Grain amount={0.06} vignette={0.32} />
    <Captions />
    <Audio src={staticFile('ant/a00_mix.wav')} />
  </AbsoluteFill>;
};
