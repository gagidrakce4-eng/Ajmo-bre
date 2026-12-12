// a00: test klip o crvenim mravima (10 s). Pravila iz referenci (PLAYBOOK §22):
// pravi snimak -> spust kamere u nacrtani presek gnezda -> nazad na rupu; karaoke titl; velika tipografija; zrno.
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {noise2D} from '@remotion/noise';
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/600-italic.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
const SERIF = '"Fraunces", serif', SANS = '"IBM Plex Sans", sans-serif';
import {Grain, MARKER, MarkerStroke, Paper, land, roughEllipse, roughLine, useHandheld} from './craft';
import W from '../episodes/a00_red_ant_test/words.json';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FPS = 30, fr = (s: number) => Math.round(s * FPS);
const at = (w: string, n = 0) => fr(W.words.filter((x) => x.w === w)[n].s);
const CREAM = '#f3e9d4', RED = '#e0392b';
const T1 = at('Thousands') - 4, T2 = at('So') - 3; // rezovi: spust (pre "Thousands"), povratak (pre "So")

// tunel = polilinija sa drhtajem ruke
const wob = (pts: number[][], seed: string) => {
  const out: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 12; k++) {
    const t = k / 12, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
    out.push([x + (random(seed + i + k) - 0.5) * 4, y + (random(seed + 'y' + i + k) - 0.5) * 4]);
  }
  out.push(pts[pts.length - 1]); return out;
};
const TUN = [
  [[960, 0], [945, 160], [975, 300], [955, 470]],
  [[948, 230], [800, 290], [640, 330]],
  [[968, 380], [1140, 440], [1320, 470]],
  [[955, 470], [900, 620], [780, 720]],
  [[955, 470], [1060, 640], [1180, 760]],
];
const CH = [[560, 335, 120, 58], [1420, 475, 135, 64], [700, 745, 125, 56], [1260, 790, 120, 54]];

const Underground: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = T1 + 6;
  const big = interpolate(f, [at('Thousands'), at('Thousands') + 9], [0, 1], {...cl, easing: land});
  const boss = at('none'), strike = at('orders');
  return <AbsoluteFill style={{top: 1080}}>
    <Paper color="#3a281e" />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <MarkerStroke pts={roughLine(0, 14, 1920, 'surf')} at={s0 - 6} dur={10} color={CREAM} size={10} />
      {TUN.map((p, i) => <MarkerStroke key={i} pts={wob(p, 't' + i)} at={s0 + i * 5} dur={16} color={CREAM} size={9} />)}
      {CH.map(([x, y, rx, ry], i) => <MarkerStroke key={'c' + i} pts={roughEllipse(x, y, rx, ry, 'ch' + i)} at={s0 + 10 + i * 4} dur={14} color={CREAM} size={9} />)}
      {/* mravi: tackice koje se pojave duz tunela i stalno mile (zivi kadar) */}
      {Array.from({length: 90}, (_, i) => {
        const p = TUN[i % TUN.length], seg = Math.floor(random('s' + i) * (p.length - 1)), t = random('t' + i);
        const x0 = p[seg][0] + (p[seg + 1][0] - p[seg][0]) * t, y0 = p[seg][1] + (p[seg + 1][1] - p[seg][1]) * t;
        const ch = i % 3 === 0 ? CH[i % CH.length] : null;
        const bx = ch ? ch[0] + (random('cx' + i) - 0.5) * ch[2] * 1.3 : x0, by = ch ? ch[1] + (random('cy' + i) - 0.5) * ch[3] * 1.1 : y0;
        const x = bx + noise2D('ax' + i, f * 0.04, 0) * 14, y = by + noise2D('ay' + i, f * 0.04, 0) * 8;
        const a0 = s0 + 8 + random('a' + i) * 30, k = interpolate(f, [a0, a0 + 5], [0, 1], cl);
        return <ellipse key={'a' + i} cx={x} cy={y} rx={7 * k} ry={4 * k} fill={RED} transform={`rotate(${noise2D('r' + i, f * 0.02, 0) * 90} ${x} ${y})`} />;
      })}
    </svg>
    <div style={{position: 'absolute', left: 130, top: 70, fontFamily: SERIF, fontWeight: 600, fontStyle: 'italic', fontSize: 118, color: CREAM,
      opacity: big, transform: `translateY(${(1 - big) * 18}px)`, textShadow: '0 4px 18px rgba(0,0,0,0.45)'}}>Thousands</div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <MarkerStroke pts={roughLine(140, 228, 520, 'thu')} at={at('Thousands') + 8} dur={9} color={RED} size={11} />
    </svg>
    <div style={{position: 'absolute', left: 1310, top: 520, fontFamily: MARKER, fontSize: 84, color: CREAM, transform: 'rotate(-4deg)',
      opacity: interpolate(f, [boss, boss + 5], [0, 1], cl)}}>BOSS</div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <MarkerStroke pts={roughLine(1290, 590, 260, 'strike').map(([x, y], i) => [x, y + 8 - i * 0.9])} at={strike} dur={7} color={RED} size={16} />
    </svg>
  </AbsoluteFill>;
};

const Footage: React.FC = () => {
  const f = useCurrentFrame();
  // S1 spor push-in, S3 krupno na rupu
  const z = f < T2 ? interpolate(f, [0, T1], [1, 1.12], cl) : interpolate(f, [T2, fr(W.dur)], [1.75, 1.9], {...cl, easing: land});
  const hole = at('hole'), door = at('front');
  return <AbsoluteFill>
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '960px 505px'}}>
      <OffthreadVideo src={staticFile('ant/nps_harvester.mp4')} muted style={{width: 1920, height: 1080, objectFit: 'cover'}} />
      {f < T2 && <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <MarkerStroke pts={roughEllipse(955, 500, 200, 105, 'hole')} at={hole} dur={14} color={CREAM} size={11} />
      </svg>}
    </AbsoluteFill>
    {f < T2 && <div style={{position: 'absolute', left: 1210, top: 300, fontFamily: MARKER, fontSize: 76, color: CREAM, transform: 'rotate(-5deg)',
      opacity: interpolate(f, [door, door + 6], [0, 1], cl), textShadow: '0 3px 10px rgba(0,0,0,0.5)'}}>front door</div>}
    {f >= T2 && <div style={{position: 'absolute', left: 1240, top: 170, fontFamily: MARKER, fontSize: 260, color: CREAM, transform: 'rotate(8deg)',
      opacity: interpolate(f, [at('charge'), at('charge') + 5], [0, 1], cl), textShadow: '0 6px 20px rgba(0,0,0,0.5)'}}>?</div>}
    {f < T1 && <div style={{position: 'absolute', left: 40, bottom: 30, fontFamily: SANS, fontWeight: 500, fontSize: 18, color: 'rgba(255,255,255,0.75)'}}>
      Footage: NPS, Capitol Reef (public domain)</div>}
  </AbsoluteFill>;
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const down = interpolate(f, [T1, T1 + 10], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const up = interpolate(f, [T2, T2 + 8], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const y = (down - up) * 1080;
  return <AbsoluteFill style={{transform: useHandheld('ant', 5, 0.2)}}>
    <AbsoluteFill style={{transform: `translateY(${-y}px)`}}>
      <Footage />
      {f >= T1 - 2 && f < T2 + 10 && <Underground />}
    </AbsoluteFill>
  </AbsoluteFill>;
};

// karaoke titl: grupe po 3-4 reci, aktivna rec u boji
const Captions: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const groups: typeof W.words[] = []; let g: typeof W.words = [];
  W.words.forEach((w, i) => { g.push(w); const nx = W.words[i + 1];
    if (g.length >= 4 || !nx || nx.s - w.e > 0.25 || /^[A-Z]/.test(nx.w)) { groups.push(g); g = []; } });
  const cur = groups.find((gg, i) => t >= gg[0].s - 0.05 && t < (groups[i + 1]?.[0].s ?? 99) - 0.05);
  if (!cur) return null;
  return <div style={{position: 'absolute', bottom: 92, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 54,
    letterSpacing: 0.2, textShadow: '0 2px 3px rgba(0,0,0,0.9), 0 0 22px rgba(0,0,0,0.55)'}}>
    {cur.map((w, i) => <span key={i} style={{margin: '0 9px', color: t >= w.s - 0.03 ? '#ffffff' : 'rgba(255,255,255,0.72)'}}>{w.w}</span>)}
  </div>;
};

export const AntTest: React.FC = () => {
  const f = useCurrentFrame();
  const fast = (f >= T1 - 1 && f <= T1 + 11) || (f >= T2 - 1 && f <= T2 + 9);
  return <AbsoluteFill style={{background: '#000'}}>
    {fast ? <CameraMotionBlur shutterAngle={180} samples={12}><World /></CameraMotionBlur> : <World />}
    <Grain amount={0.08} vignette={0.5} />
    <Captions />
    <Audio src={staticFile('ant/a00_voice.wav')} />
  </AbsoluteFill>;
};
export const ANT_DUR = Math.round(W.dur * FPS);
