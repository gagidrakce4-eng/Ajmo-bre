// Epizoda 1 "No Boss" (8:26). Podloga = public/ant/a01/plate.mp4 (episodes/a01_no_boss/edl.py), ovde: spor potisak po kadru,
// tekst samo u slobodnom prostoru (freespace.py), 4 ilustracije tamo gde ne postoji pravi snimak, glas + muzika.
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/source-serif-4/400.css';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import {Grain} from './craft';
import SH from '../episodes/a01_no_boss/shots.json';

const SERIF = '"Source Serif 4", serif', SANS = '"IBM Plex Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FPS = 30, s2f = (s: number) => Math.round(s * FPS);
export const EP01_DUR = Math.round(SH.total * FPS);
const INK = '#ece3cf', INK2 = 'rgba(236,227,207,0.55)', AMBER = '#d9a25b', BG = '#0e0c0a';
const ease = Easing.out(Easing.cubic);
const docIn = (f: number, a: number, d = 16) => { const k = interpolate(f, [a, a + d], [0, 1], {...cl, easing: ease});
  return {opacity: k, filter: `blur(${(1 - k) * 9}px)`, transform: `translateY(${(1 - k) * 10}px)`}; };
const out = (f: number, b: number, d = 12) => interpolate(f, [b - d, b], [1, 0], cl);
const shadow = '0 1px 3px rgba(0,0,0,0.85), 0 0 26px rgba(0,0,0,0.6)';
const Shade: React.FC<{x: number; y: number; w: number; h: number; o: number}> = ({x, y, w, h, o}) => <div style={{position: 'absolute', left: x - w * 0.25, top: y - h * 0.35,
  width: w * 1.5, height: h * 1.7, opacity: o, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.2) 45%, rgba(0,0,0,0) 72%)'}} />;

// ---------- tekst preko snimka ----------
const Card: React.FC<{f: number; a: number; b: number; x: number; y: number; title: string; sub?: React.ReactNode; w?: number}> = ({f, a, b, x, y, title, sub, w = 620}) => {
  if (f < a || f >= b) return null;
  const o = out(f, b);
  return <>
    <Shade x={x} y={y} w={w} h={120} o={interpolate(f, [a, a + 14], [0, 1], cl) * o} />
    <div style={{position: 'absolute', left: x, top: y, textShadow: shadow, opacity: o}}>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: '#fff', ...docIn(f, a)}}>{title}</div>
      {sub && <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.88)', marginTop: 6, ...docIn(f, a + 7)}}>{sub}</div>}
    </div>
  </>;
};
const Kinetic: React.FC<{f: number; b: number; x: number; y: number; lines: [string, number][]; size?: number}> = ({f, b, x, y, lines, size = 92}) => {
  if (f < lines[0][1] || f >= b) return null;
  const o = out(f, b);
  return <>
    <Shade x={x} y={y} w={520} h={lines.length * size * 1.15} o={interpolate(f, [lines[0][1], lines[0][1] + 16], [0, 1], cl) * o} />
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      {lines.map(([t, a]) => <div key={t} style={{fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: `${size * 1.15}px`, color: '#fff',
        textShadow: '0 2px 6px rgba(0,0,0,0.55), 0 0 40px rgba(0,0,0,0.45)', ...docIn(f, a)}}>{t}</div>)}
    </div>
  </>;
};
const Title: React.FC<{f: number; a: number; b: number; y?: number; size?: number}> = ({f, a, b, y = 470, size = 64}) => {
  if (f < a || f >= b) return null;
  const k = interpolate(f, [a, a + 40], [0, 1], {...cl, easing: ease});
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: k * out(f, b, 24), fontFamily: SERIF, fontWeight: 400,
    fontSize: size, color: '#fff', letterSpacing: `${0.42 + (1 - k) * 0.12}em`, textShadow: '0 0 30px rgba(0,0,0,0.5)', filter: `blur(${(1 - k) * 6}px)`}}>COLONY UNDERFOOT</div>;
};
const BigNum: React.FC<{f: number; a: number; b: number; x: number; y: number; num: string; cap: string; size?: number}> = ({f, a, b, x, y, num, cap, size = 110}) => {
  if (f < a || f >= b) return null;
  const o = out(f, b);
  return <>
    <Shade x={x} y={y} w={size * num.length * 0.5} h={size * 1.6} o={interpolate(f, [a, a + 14], [0, 1], cl) * o} />
    <div style={{position: 'absolute', left: x, top: y, opacity: o, textShadow: shadow}}>
      <div style={{fontFamily: SERIF, fontWeight: 400, fontSize: size, color: '#fff', fontVariantNumeric: 'lining-nums', ...docIn(f, a, 20)}}>{num}</div>
      <div style={{fontFamily: SANS, fontWeight: 400, fontSize: 24, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.85)', ...docIn(f, a + 10)}}>{cap}</div>
    </div>
  </>;
};

// ---------- ilustracije (mastilo na tamnom papiru, crtanje linijom) ----------
const Plate: React.FC<{f: number; a: number; b: number; children: (t: number) => React.ReactNode}> = ({f, a, b, children}) => {
  if (f < a || f >= b) return null;
  const o = interpolate(f, [a, a + 12, b - 12, b], [0, 1, 1, 0], cl);
  return <AbsoluteFill style={{background: BG, opacity: o}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(60,48,34,0.55), rgba(0,0,0,0) 70%)'}} />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>{children((f - a) / FPS)}</svg>
  </AbsoluteFill>;
};
const k01 = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
const Lbl: React.FC<{x: number; y: number; o: number; children: React.ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; c?: string}> = ({x, y, o, children, anchor = 'start', size = 24, c = INK}) =>
  <text x={x} y={y} opacity={o} fill={c} fontFamily={SANS} fontSize={size} letterSpacing="0.12em" textAnchor={anchor}>{children}</text>;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Tschinkelov odlivak: okno + ravne komore, mladi radnici dole, najstariji gore
const CHAMBERS = [[230, 150, 40], [330, 130, 36], [430, 118, 32], [540, 104, 30], [650, 92, 26], [760, 80, 24], [860, 70, 22], [950, 60, 20]];
const Cast: React.FC<{t: number; cues: number[]}> = ({t, cues}) => {
  const [two, young, old] = cues; const X = 860, TOP = 170, BOT = 990;
  const shaft = k01(t, 0.6, 5);
  return <g>
    <line x1={360} x2={1560} y1={TOP} y2={TOP} stroke={INK2} strokeWidth={2} />
    {Array.from({length: 90}, (_, i) => <circle key={i} cx={360 + rnd(i) * 1200} cy={TOP - 6 - rnd(i + 99) * 26} r={1.6} fill={INK2} opacity={0.5} />)}
    <Lbl x={370} y={TOP - 46} o={k01(t, 0.2, 1)} size={20} c={INK2}>SURFACE</Lbl>
    <path d={`M${X},${TOP} C${X + 14},${TOP + 200} ${X - 18},${TOP + 420} ${X + 6},${TOP + 600} S${X - 8},${BOT - 60} ${X},${BOT}`} fill="none" stroke={INK} strokeWidth={5}
      strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - shaft} />
    {CHAMBERS.map(([y, w, h], i) => { const o = k01(t, 0.9 + (y - TOP) / (BOT - TOP) * 5, 0.8); const side = i % 2 ? -1 : 1;
      return <path key={i} d={`M${X},${y} q${side * w * 0.5},${-h} ${side * w},${-h * 0.25} q${side * w * 0.35},${h * 0.5} 0,${h * 0.8} q${-side * w * 0.6},${h * 0.35} ${-side * w},${-h * 0.55}`}
        fill="rgba(236,227,207,0.10)" stroke={INK} strokeWidth={2.5} opacity={o} />; })}
    {/* merilo */}
    <g opacity={k01(t, two, 1)}>
      <line x1={1250} x2={1250} y1={TOP} y2={BOT} stroke={INK2} strokeWidth={2} />
      {[0, 1, 2].map(m => <g key={m}><line x1={1240} x2={1260} y1={TOP + m * (BOT - TOP) / 2.1} y2={TOP + m * (BOT - TOP) / 2.1} stroke={INK2} strokeWidth={2} />
        <Lbl x={1280} y={TOP + m * (BOT - TOP) / 2.1 + 8} o={1} size={22} c={INK2}>{m} m</Lbl></g>)}
      <Lbl x={1280} y={BOT - 10} o={1} size={22}>2 m +</Lbl>
    </g>
    {/* radnici: mladi (svetli) duboko, najstariji (ćilibar) pri vrhu */}
    {CHAMBERS.map(([y, w], i) => { const deep = i >= 5, top = i <= 1; if (!deep && !top) return null;
      const o = deep ? k01(t, young + i * 0.15, 0.8) : k01(t, old + i * 0.2, 0.8); const side = i % 2 ? -1 : 1;
      return <g key={i} opacity={o}>{[0.25, 0.45, 0.65, 0.8].map((p, j) => <circle key={j} cx={X + side * w * p} cy={y - 6 + (j % 2) * 7} r={5.5} fill={deep ? INK : AMBER} />)}</g>; })}
    <Lbl x={420} y={900} o={k01(t, young + 0.8, 1)} size={24}>YOUNGEST WORKERS</Lbl>
    <Lbl x={420} y={932} o={k01(t, young + 1, 1)} size={20} c={INK2}>near the queen and the brood</Lbl>
    <Lbl x={420} y={262} o={k01(t, old + 0.6, 1)} size={24} c={AMBER}>OLDEST WORKERS</Lbl>
    <Lbl x={420} y={294} o={k01(t, old + 0.8, 1)} size={20} c={INK2}>closest to the surface</Lbl>
    <Lbl x={1560} y={1040} o={k01(t, 1, 1)} anchor="end" size={18} c={INK2}>After W. R. Tschinkel's aluminum casts, Pogonomyrmex badius</Lbl>
  </g>;
};

// Gordon: brzina susreta na ulazu odlučuje da li će ant izaći
const Contacts: React.FC<{t: number; cues: number[]}> = ({t, cues}) => {
  const [fast, slow, rule] = cues; const GY = 360, EX = 960;
  const returns = [...Array.from({length: 14}, (_, i) => fast + 0.2 + i * 0.55), ...Array.from({length: 2}, (_, i) => slow + 0.6 + i * 2.2)];
  const goOut = k01(t, slow - 1.6, 1.4) * (1 - k01(t, slow - 0.1, 0.6));
  const waitX = EX + 10, waitY = GY + 170 - goOut * 200;
  const hits = returns.filter(r => t > r + 1.5).length;
  return <g>
    <path d={`M360,${GY} L${EX - 40},${GY} Q${EX - 20},${GY} ${EX - 20},${GY + 30} L${EX - 20},${GY + 420} M${EX + 40},${GY + 420} L${EX + 40},${GY + 30} Q${EX + 40},${GY} ${EX + 60},${GY} L1560,${GY}`}
      fill="none" stroke={INK2} strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k01(t, 0.3, 2)} />
    <Lbl x={1560} y={GY - 24} o={k01(t, 1, 1)} anchor="end" size={20} c={INK2}>OUTSIDE</Lbl>
    <Lbl x={1100} y={GY + 380} o={k01(t, 1.4, 1)} size={20} c={INK2}>INSIDE THE NEST</Lbl>
    {/* ant koji čeka */}
    <circle cx={waitX} cy={waitY} r={11} fill={AMBER} opacity={k01(t, 0.8, 0.8)} />
    <Lbl x={waitX + 34} y={waitY + 8} o={k01(t, 1.2, 1) * (1 - k01(t, fast + 1, 0.6))} size={22} c={AMBER}>a forager, waiting</Lbl>
    {returns.map((r, i) => { const p = interpolate(t, [r, r + 1.0, r + 1.5, r + 2.2], [0, 1, 1.25, 1.6], cl); if (t < r || t > r + 2.3) return null;
      const x = p <= 1 ? 380 + p * (EX - 380) : EX + 10; const y = p <= 1 ? GY - 12 : GY - 12 + (p - 1) * 300;
      const touch = Math.abs(p - 1.25) < 0.08;
      return <g key={i}><circle cx={x} cy={y} r={9} fill={INK} />{touch && <circle cx={waitX} cy={waitY} r={26} fill="none" stroke={INK} strokeWidth={2} opacity={0.7} />}</g>; })}
    {/* brojač susreta */}
    <g opacity={k01(t, fast, 0.6)}>
      <Lbl x={360} y={880} o={1} size={20} c={INK2}>CONTACTS PER MINUTE</Lbl>
      {Array.from({length: hits}, (_, i) => <line key={i} x1={360 + i * 26} x2={360 + i * 26} y1={900} y2={940} stroke={i < 14 ? INK : AMBER} strokeWidth={3} />)}
    </g>
    <Lbl x={360} y={990} o={k01(t, fast + 6, 0.8) * (1 - k01(t, slow - 0.3, 0.5))} size={26}>Many returns  →  go out</Lbl>
    <Lbl x={360} y={990} o={k01(t, slow + 0.8, 0.8) * (1 - k01(t, rule - 0.3, 0.5))} size={26} c={AMBER}>Few returns  →  stay home</Lbl>
    <Lbl x={360} y={990} o={k01(t, rule + 0.5, 0.8)} size={26}>One simple rule. No one sees the whole colony.</Lbl>
  </g>;
};

// splav vatrenih mrava
const Raft: React.FC<{t: number; cues: number[]}> = ({t, cues}) => {
  const [queen] = cues; const WY = 600, N = 150;
  const c = k01(t, 0.6, 3.2), bob = Math.sin(t * 1.3) * 6;
  return <g>
    <path d={Array.from({length: 61}, (_, i) => `${i ? 'L' : 'M'}${300 + i * 22},${WY + Math.sin(i * 0.6 + t * 1.6) * 5}`).join(' ')} fill="none" stroke={INK2} strokeWidth={2.5} />
    {Array.from({length: N}, (_, i) => { const a = rnd(i) * Math.PI * 2, rr = Math.sqrt(rnd(i + 7)), lx = Math.cos(a) * rr * 300, ly = Math.sin(a) * rr * 34;
      const sx = 300 + rnd(i + 3) * 1320, sy = WY - 20 + rnd(i + 5) * 90;
      return <circle key={i} cx={interpolate(c, [0, 1], [sx, 960 + lx])} cy={interpolate(c, [0, 1], [sy, WY - 8 + ly + bob])} r={6} fill={i % 9 ? INK : AMBER} opacity={0.9} />; })}
    <circle cx={960} cy={WY - 8 + bob} r={15} fill={AMBER} opacity={k01(t, queen - 0.3, 0.6)} />
    <line x1={960} x2={960} y1={WY - 30 + bob} y2={WY - 150} stroke={AMBER} strokeWidth={2} opacity={k01(t, queen, 0.6)} />
    <Lbl x={960} y={WY - 170} o={k01(t, queen, 0.6)} anchor="middle" size={24} c={AMBER}>THE QUEEN</Lbl>
    <Lbl x={960} y={WY + 150} o={k01(t, 2.5, 1)} anchor="middle" size={22} c={INK2}>thousands of workers, locked together</Lbl>
  </g>;
};

// farma gljiva: lišće → pasta → gljiva → mravi
const Farm: React.FC<{t: number; cues: number[]}> = ({t, cues}) => {
  const [fungus, ants] = cues; const items: [string, number, number, number][] = [['fresh leaves', 560, 420, 0.3], ['leaf paste', 1360, 420, 1.6], ['fungus', 1360, 760, fungus], ['ants eat the fungus', 560, 760, ants]];
  return <g>
    {items.map(([s, x, y, a], i) => <g key={s}>
      <Lbl x={x} y={y} o={k01(t, a, 0.6)} anchor="middle" size={30} c={i === 2 ? AMBER : INK}>{s.toUpperCase()}</Lbl>
      {i < 3 && (() => { const [nx, ny] = [items[i + 1][1], items[i + 1][2]]; const dx = nx - x, dy = ny - y; const L = Math.hypot(dx, dy);
        const x1 = x + dx / L * 160, y1 = y + dy / L * 60 - 10, x2 = nx - dx / L * 160, y2 = ny - dy / L * 60 - 10;
        return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK2} strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k01(t, items[i + 1][3] - 0.6, 0.6)} />; })()}
    </g>)}
    <Lbl x={960} y={250} o={k01(t, 0.2, 0.8)} anchor="middle" size={22} c={INK2}>INSIDE A LEAFCUTTER NEST</Lbl>
  </g>;
};

export type Ep01Props = {cues: Record<string, number>; pos: Record<string, [number, number]>};
export const AntEp01: React.FC<Ep01Props> = ({cues: C, pos: P}) => {
  const f = useCurrentFrame(); const F = (k: string) => s2f(C[k]);
  const sh = SH.shots.find(s => f >= s.f0 && f < s.f0 + s.nf) ?? SH.shots[0];
  const z = interpolate(f, [sh.f0, sh.f0 + sh.nf], [1.0, 1.04], cl);
  const zz = SH.shots.indexOf(sh) % 2 ? 1.04 - (z - 1) : z;   // naizmenično: potisak / odmak
  const fade = interpolate(f, [0, 30, EP01_DUR - 45, EP01_DUR], [0, 1, 1, 0], cl);
  const t0 = (k: string) => C[k] - C[k.replace(/\..*/, '') + '.a'];
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{opacity: fade}}>
      <AbsoluteFill style={{transform: `scale(${zz})`}}><OffthreadVideo src={staticFile('ant/a01/plate.mp4')} muted /></AbsoluteFill>
      <Kinetic f={f} b={F('k1.b')} x={P.k1[0]} y={P.k1[1]} lines={[['No boss.', F('k1.l1')], ['No orders.', F('k1.l2')], ['No plan.', F('k1.l3')]]} />
      <Title f={f} a={F('title.a')} b={F('title.b')} />
      <Card f={f} a={F('badius.a')} b={F('badius.b')} x={P.badius[0]} y={P.badius[1]} title="Florida harvester ants" sub={<><i>Pogonomyrmex badius</i> · Florida, USA</>} />
      <BigNum f={f} a={F('queen.a')} b={F('queen.b')} x={P.queen[0]} y={P.queen[1]} num="20–30 years" cap="A HARVESTER QUEEN" size={84} />
      <BigNum f={f} a={F('worker.a')} b={F('queen.b')} x={P.queen[0]} y={P.queen[1] + 170} num="about 1 year" cap="A WORKER" size={84} />
      <Card f={f} a={F('tschinkel.a')} b={F('tschinkel.b')} x={P.tschinkel[0]} y={P.tschinkel[1]} title="Walter Tschinkel" sub="Biologist · Florida State University" />
      <Card f={f} a={F('gordon.a')} b={F('gordon.b')} x={P.gordon[0]} y={P.gordon[1]} title="Deborah Gordon" sub="Biologist · Stanford University" />
      <Card f={f} a={F('fire.a')} b={F('fire.b')} x={P.fire[0]} y={P.fire[1]} title="Red imported fire ants" sub={<><i>Solenopsis invicta</i> · native to South America</>} w={700} />
      <Card f={f} a={F('leafc.a')} b={F('leafc.b')} x={P.leafc[0]} y={P.leafc[1]} title="Leafcutter ants" sub="Fungus farmers of the Americas" />
      <BigNum f={f} a={F('n14.a')} b={F('n14.b')} x={P.n14[0]} y={P.n14[1]} num="14,000+" cap="DESCRIBED ANT SPECIES" />
      <BigNum f={f} a={F('n20.a')} b={F('n20.b')} x={P.n20[0]} y={P.n20[1]} num="20,000,000,000,000,000" cap="ANTS ON EARTH · ESTIMATE, 2022" size={84} />
      <Kinetic f={f} b={F('k2.b')} x={P.k2[0]} y={P.k2[1]} lines={[['No boss.', F('k2.l1')], ['No orders.', F('k2.l2')]]} />
      <Title f={f} a={F('end.a')} b={EP01_DUR} />
      <Plate f={f} a={F('cast.a')} b={F('cast.b')}>{() => <Cast t={(f - F('cast.a')) / FPS} cues={['cast.two', 'cast.young', 'cast.old'].map(t0)} />}</Plate>
      <Plate f={f} a={F('cont.a')} b={F('cont.b')}>{() => <Contacts t={(f - F('cont.a')) / FPS} cues={['cont.fast', 'cont.slow', 'cont.rule'].map(t0)} />}</Plate>
      <Plate f={f} a={F('raft.a')} b={F('raft.b')}>{() => <Raft t={(f - F('raft.a')) / FPS} cues={['raft.queen'].map(t0)} />}</Plate>
      <Plate f={f} a={F('farm.a')} b={F('farm.b')}>{() => <Farm t={(f - F('farm.a')) / FPS} cues={['farm.fungus', 'farm.ants'].map(t0)} />}</Plate>
      <Grain amount={0.05} vignette={0.28} />
    </AbsoluteFill>
    <Audio src={staticFile('ant/a01/mix.wav')} />
  </AbsoluteFill>;
};
