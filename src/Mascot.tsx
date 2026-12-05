import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './brand';
import {clamp} from './anim';

// NAŠ ROBOT ("PIXEL"): beli sjajni robot, okrugla kaciga, tamni vizir sa svetloplavim kružnim očima,
// disk sa strane glave, plavi zglobovi i pojas. Originalan crtež (inspiracija: referenca korisnika).
// Dok priča (talk=true): glava klima i naginje se u ritmu, ruke gestikuliraju.
// Poze: idle, point (pokazuje levo ka sadržaju), shrug, think, wave. Raspoloženja: neutral, happy, sus, wow.
type Arm = [number, number]; // [nadlaktica, podlaktica]: 0 = dole, 90 = u stranu, 180 = gore
const POSES: Record<string, {L: Arm; R: Arm}> = {
  idle: {L: [10, 6], R: [10, 6]},
  point: {L: [112, 100], R: [12, 14]},
  shrug: {L: [62, 140], R: [62, 140]},
  think: {L: [10, 6], R: [30, 200]},
  wave: {L: [10, 6], R: [104, 168]},
};
const BLUE = '#1E5B8C', BLUE2 = '#2E86C1', CYAN = '#5FE3FF', WHITE = '#F4F7FA', SHADE = '#C9D3DD';

const limb = (side: -1 | 1, a: Arm, sx: number, sy: number, L1 = 64, L2 = 60) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const ex = sx + side * Math.sin(r(a[0])) * L1, ey = sy + Math.cos(r(a[0])) * L1;
  const hx = ex + side * Math.sin(r(a[1])) * L2, hy = ey + Math.cos(r(a[1])) * L2;
  return {ex, ey, hx, hy};
};

const ArmG: React.FC<{side: -1 | 1; a: Arm; sx: number; sy: number}> = ({side, a, sx, sy}) => {
  const {ex, ey, hx, hy} = limb(side, a, sx, sy);
  return (
    <g>
      <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="url(#gWhite)" strokeWidth={26} strokeLinecap="round" />
      <line x1={ex} y1={ey} x2={hx} y2={hy} stroke="url(#gWhite)" strokeWidth={28} strokeLinecap="round" />
      <circle cx={sx} cy={sy} r={19} fill="url(#gBlue)" />
      <circle cx={ex} cy={ey} r={13} fill="url(#gBlue)" />
      <circle cx={(ex + hx) / 2 + (hx - ex) * 0.32} cy={(ey + hy) / 2 + (hy - ey) * 0.32} r={15} fill="none" stroke={BLUE2} strokeWidth={4} opacity={0.9} />
      <circle cx={hx} cy={hy} r={19} fill="url(#gWhite)" stroke={SHADE} strokeWidth={2} />
      <circle cx={hx - 6 * side} cy={hy - 6} r={6} fill="#ffffff" opacity={0.8} />
    </g>
  );
};

const Eyes: React.FC<{mood: string; blink: number; look: number}> = ({mood, blink, look}) => {
  const y = 128, lx = 116 + look, rx = 184 + look;
  if (mood === 'happy') return <g stroke={CYAN} strokeWidth={8} fill="none" strokeLinecap="round" filter="url(#glow)">
    <path d={`M${lx - 17} ${y + 6} Q${lx} ${y - 16} ${lx + 17} ${y + 6}`} /><path d={`M${rx - 17} ${y + 6} Q${rx} ${y - 16} ${rx + 17} ${y + 6}`} /></g>;
  if (mood === 'sus') return <g stroke={CYAN} strokeWidth={7} fill="none" filter="url(#glow)">
    <circle cx={lx} cy={y + 4} r={16} /><circle cx={rx} cy={y + 4} r={16} />
    <rect x={lx - 26} y={y - 22} width={52} height={20} fill="#0B1620" stroke="none" />
    <rect x={rx - 26} y={y - 22} width={52} height={20} fill="#0B1620" stroke="none" /></g>;
  const r = mood === 'wow' ? 25 : 21;
  return <g stroke={CYAN} strokeWidth={7} fill="none" filter="url(#glow)" transform={`translate(0 ${y}) scale(1 ${blink}) translate(0 ${-y})`}>
    <circle cx={lx} cy={y} r={r} /><circle cx={rx} cy={y} r={r} opacity={0.85} />
    <circle cx={lx - 6} cy={y - 7} r={3} fill={CYAN} stroke="none" /></g>;
};

export const Mascot: React.FC<{at: number; end: number; pose?: string; mood?: string; say?: string; sayAt?: number; talk?: boolean; amp?: number[]; offset?: number}> =
  ({at, end, pose = 'point', mood = 'neutral', say, sayAt, talk = true, amp, offset = 0}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const l = f - at;
  if (l < 0) return null;
  const s = spring({frame: l, fps, config: {damping: 14, stiffness: 130}});
  const out = interpolate(f, [end - 12, end - 2], [0, 1], clamp);
  const bob = Math.sin(f / 13) * 4;
  // "priča": glava klima i naginje se, ruke blago gestikuliraju (pseudo-ritam govora)
  // glasnoća glasa u ovom kadru (0..1), uglađena preko par kadrova
  const A = (k: number) => (amp ? amp[offset + k] ?? 0 : 0.5);
  const lvl = amp ? (A(f) * 0.5 + A(f - 1) * 0.25 + A(f - 2) * 0.15 + A(f - 3) * 0.1) : 0.5;
  const tk = talk ? Math.min(1, lvl * 1.6) : 0;
  const speak = tk * (Math.sin(f / 3.1) * 0.5 + Math.sin(f / 5.3) * 0.35 + Math.sin(f / 8.7) * 0.15) + (amp ? (A(f) - 0.4) * 0.8 : 0);
  const nod = speak * 4.5, tilt = tk * (Math.sin(f / 17) * 5 + speak * 2);
  const blink = ((f + 40) % 96) < 4 ? 0.1 : 1;
  const look = Math.sin(f / 40) * 4 - (pose === 'point' ? 6 : 0);
  const P = POSES[pose] ?? POSES.idle;
  const g = tk * Math.sin(f / 7) * 7;
  const wave = pose === 'wave' ? Math.sin(f / 4) * 16 : 0;
  const L: Arm = [P.L[0] + (pose === 'idle' || pose === 'think' ? g : g * 0.4), P.L[1] + g * 0.6];
  const R: Arm = [P.R[0] - (pose === 'idle' || pose === 'point' ? g : 0), P.R[1] + wave - g * 0.5];
  const sl = sayAt !== undefined ? f - sayAt : l - 8;
  const bs = spring({frame: sl, fps, config: {damping: 15, stiffness: 190}});
  return (
    <div style={{position: 'absolute', right: 70, bottom: -24, width: 320, height: 480,
      transform: `translateY(${(1 - s) * 500 + out * 500 + bob}px) rotate(${(1 - s) * 8}deg)`, zIndex: 20}}>
      {say && sl >= 0 && (
        <div style={{position: 'absolute', right: 10, bottom: 470, width: 'max-content', maxWidth: 360, background: C.paper, color: C.paperInk,
          borderRadius: 16, padding: '16px 20px', fontFamily: F.mono, fontWeight: 600, fontSize: 24, lineHeight: 1.3,
          transform: `scale(${bs})`, transformOrigin: '75% 100%', boxShadow: '8px 8px 0 rgba(0,0,0,0.45)'}}>
          {say}
          <div style={{position: 'absolute', right: 110, bottom: -15, width: 0, height: 0, borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent', borderTop: `16px solid ${C.paper}`}} />
        </div>
      )}
      <svg viewBox="0 0 300 450" width={320} height={480} style={{overflow: 'visible'}}>
        <defs>
          <radialGradient id="gWhite" cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#FFFFFF" /><stop offset="55%" stopColor={WHITE} /><stop offset="100%" stopColor="#AEBBC8" />
          </radialGradient>
          <radialGradient id="gBlue" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#5AA7DD" /><stop offset="60%" stopColor={BLUE2} /><stop offset="100%" stopColor={BLUE} />
          </radialGradient>
          <linearGradient id="gVisor" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#24414F" /><stop offset="100%" stopColor="#081118" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {/* senka na podu */}
        <ellipse cx={150} cy={440} rx={92} ry={12} fill="rgba(0,0,0,0.35)" />
        {/* noge */}
        <rect x={104} y={338} width={34} height={70} rx={14} fill="url(#gWhite)" />
        <rect x={162} y={338} width={34} height={70} rx={14} fill="url(#gWhite)" />
        <circle cx={121} cy={350} r={13} fill="url(#gBlue)" /><circle cx={179} cy={350} r={13} fill="url(#gBlue)" />
        <path d="M86 432 Q86 404 120 404 Q146 404 148 432 Z" fill="url(#gWhite)" stroke={BLUE2} strokeWidth={5} />
        <path d="M152 432 Q154 404 180 404 Q214 404 214 432 Z" fill="url(#gWhite)" stroke={BLUE2} strokeWidth={5} />
        {/* ruke iza tela */}
        <ArmG side={-1} a={L} sx={96} sy={250} />
        <ArmG side={1} a={R} sx={204} sy={250} />
        {/* telo */}
        <rect x={88} y={228} width={124} height={104} rx={34} fill="url(#gWhite)" />
        <rect x={98} y={316} width={104} height={18} rx={6} fill="url(#gBlue)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={104 + i * 12} y={319} width={4} height={12} fill="#0E2E48" opacity={0.75} />)}
        <path d="M104 244 Q150 236 196 244" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.7} fill="none" />
        {/* svetlo na grudima: pulsira sa glasom */}
        <circle cx={150} cy={276} r={17} fill="#0B1620" stroke={SHADE} strokeWidth={3} />
        <circle cx={150} cy={276} r={9 + tk * 3} fill={CYAN} opacity={0.45 + tk * 0.55} filter="url(#glow)" />
        {/* vrat */}
        <rect x={138} y={208} width={24} height={26} rx={6} fill={SHADE} />
        {/* GLAVA (klima/naginje se dok priča) */}
        <g transform={`translate(150 ${206 + nod}) rotate(${tilt}) translate(-150 -206)`}>
          <rect x={146} y={20} width={8} height={22} rx={3} fill={CYAN} opacity={0.9} />
          <ellipse cx={150} cy={122} rx={104} ry={96} fill="url(#gWhite)" />
          <path d="M150 28 L150 70" stroke={SHADE} strokeWidth={3} />
          <path d="M106 34 Q96 70 104 92" stroke={SHADE} strokeWidth={3} fill="none" />
          <path d="M194 34 Q204 70 196 92" stroke={SHADE} strokeWidth={3} fill="none" />
          <ellipse cx={104} cy={62} rx={22} ry={14} fill="#ffffff" opacity={0.75} transform="rotate(-25 104 62)" />
          {/* disk sa strane */}
          <circle cx={48} cy={130} r={26} fill="url(#gWhite)" stroke={SHADE} strokeWidth={3} />
          <circle cx={46} cy={130} r={16} fill={BLUE2} opacity={0.85} />
          <circle cx={46} cy={130} r={7} fill={CYAN} opacity={0.6} />
          {/* vizir */}
          <rect x={72} y={88} width={156} height={86} rx={36} fill="url(#gVisor)" stroke={SHADE} strokeWidth={4} />
          <path d="M92 96 Q140 90 190 98" stroke="#ffffff" strokeWidth={5} opacity={0.12} fill="none" strokeLinecap="round" />
          <Eyes mood={mood} blink={blink} look={look} />
          <path d="M108 196 Q150 206 192 196" stroke={SHADE} strokeWidth={3} fill="none" />
        </g>
      </svg>
    </div>
  );
};
