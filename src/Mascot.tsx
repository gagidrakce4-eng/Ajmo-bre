import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './brand';
import {clamp} from './anim';

// "BIT" - originalna maskota kanala: robot sa glavom-monitorom.
// Poze: idle, point (pokazuje levo ka sadržaju), shrug, think, wave. Raspoloženja: neutral, happy, sus, wow.
type Arm = [number, number]; // [ugao nadlaktice, ugao podlaktice]; 0 = dole, 90 = ka spolja, 180 = gore
const POSES: Record<string, {L: Arm; R: Arm}> = {
  idle: {L: [12, 8], R: [12, 8]},
  point: {L: [118, 104], R: [14, 10]},
  shrug: {L: [72, 150], R: [72, 150]},
  think: {L: [12, 8], R: [28, 205]},
  wave: {L: [12, 8], R: [100, 165]},
};

const armPath = (side: -1 | 1, a: Arm, sx: number, sy: number) => {
  const r = (d: number) => (d * Math.PI) / 180; const L1 = 62, L2 = 58;
  const ex = sx + side * Math.sin(r(a[0])) * L1, ey = sy + Math.cos(r(a[0])) * L1;
  const hx = ex + side * Math.sin(r(a[1])) * L2, hy = ey + Math.cos(r(a[1])) * L2;
  return {d: `M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`, hx, hy};
};

const Eyes: React.FC<{mood: string; blink: number}> = ({mood, blink}) => {
  const ey = 112;
  if (mood === 'happy') return <g stroke={C.teal} strokeWidth={7} fill="none" strokeLinecap="round">
    <path d={`M100 ${ey + 6} Q112 ${ey - 12} 124 ${ey + 6}`} /><path d={`M176 ${ey + 6} Q188 ${ey - 12} 200 ${ey + 6}`} /></g>;
  if (mood === 'sus') return <g fill={C.teal}>
    <rect x={98} y={ey - 2} width={30} height={10} rx={5} transform={`rotate(8 113 ${ey})`} />
    <rect x={172} y={ey - 2} width={30} height={10} rx={5} transform={`rotate(-8 187 ${ey})`} /></g>;
  if (mood === 'wow') return <g fill={C.teal}><circle cx={113} cy={ey} r={15} /><circle cx={187} cy={ey} r={15} /></g>;
  return <g fill={C.teal} transform={`translate(0 ${ey}) scale(1 ${blink}) translate(0 ${-ey})`}>
    <rect x={101} y={ey - 18} width={24} height={36} rx={12} /><rect x={175} y={ey - 18} width={24} height={36} rx={12} /></g>;
};

export const Mascot: React.FC<{at: number; end: number; pose?: string; mood?: string; say?: string; sayAt?: number}> =
  ({at, end, pose = 'point', mood = 'neutral', say, sayAt}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const l = f - at;
  if (l < 0) return null;
  const s = spring({frame: l, fps, config: {damping: 14, stiffness: 140}});
  const out = interpolate(f, [end - 12, end - 2], [0, 1], clamp);
  const bob = Math.sin(f / 14) * 5;
  const blink = (f % 100) < 4 ? 0.12 : 1;
  const P = POSES[pose] ?? POSES.idle;
  const wave = pose === 'wave' ? Math.sin(f / 4) * 14 : 0;
  const Lr = armPath(-1, P.L, 92, 252);
  const Rr = armPath(1, [P.R[0], P.R[1] + wave] as Arm, 208, 252);
  const sl = sayAt !== undefined ? f - sayAt : l - 8;
  const bs = spring({frame: sl, fps, config: {damping: 15, stiffness: 190}});
  return (
    <div style={{position: 'absolute', right: 90, bottom: -10, width: 300, height: 440,
      transform: `translateY(${(1 - s) * 460 + out * 460 + bob}px)`, zIndex: 20}}>
      {say && sl >= 0 && (
        <div style={{position: 'absolute', right: 250, top: -30, width: 360, background: C.paper, color: C.paperInk,
          borderRadius: 16, padding: '16px 20px', fontFamily: F.mono, fontWeight: 600, fontSize: 24, lineHeight: 1.3,
          transform: `scale(${bs})`, transformOrigin: '100% 100%', boxShadow: '8px 8px 0 rgba(0,0,0,0.45)'}}>
          {say}
          <div style={{position: 'absolute', right: -14, bottom: 22, width: 0, height: 0, borderTop: '12px solid transparent',
            borderBottom: '12px solid transparent', borderLeft: `16px solid ${C.paper}`}} />
        </div>
      )}
      <svg viewBox="0 0 300 440" width={300} height={440} style={{overflow: 'visible'}}>
        {/* antena */}
        <line x1={150} y1={52} x2={150} y2={20} stroke={C.orange} strokeWidth={7} strokeLinecap="round" />
        <circle cx={150} cy={16} r={11} fill={C.orange} />
        {/* ruke iza tela */}
        <path d={Lr.d} stroke={C.orange} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={Rr.d} stroke={C.orange} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={Lr.hx} cy={Lr.hy} r={15} fill={C.white} stroke={C.orange} strokeWidth={5} />
        <circle cx={Rr.hx} cy={Rr.hy} r={15} fill={C.white} stroke={C.orange} strokeWidth={5} />
        {/* noge */}
        <rect x={108} y={352} width={30} height={56} rx={10} fill={C.panel2} stroke={C.orange} strokeWidth={6} />
        <rect x={162} y={352} width={30} height={56} rx={10} fill={C.panel2} stroke={C.orange} strokeWidth={6} />
        <rect x={94} y={398} width={52} height={22} rx={11} fill={C.orange} />
        <rect x={154} y={398} width={52} height={22} rx={11} fill={C.orange} />
        {/* telo */}
        <rect x={84} y={228} width={132} height={132} rx={28} fill={C.panel2} stroke={C.orange} strokeWidth={8} />
        <rect x={112} y={262} width={76} height={14} rx={7} fill={C.line} />
        <circle cx={150} cy={312} r={14} fill={C.teal} opacity={0.9} />
        {/* vrat + glava-monitor */}
        <rect x={136} y={204} width={28} height={28} fill={C.line} />
        <rect x={52} y={50} width={196} height={160} rx={30} fill={C.panel2} stroke={C.orange} strokeWidth={8} />
        <rect x={74} y={72} width={152} height={116} rx={18} fill="#090C10" />
        <Eyes mood={mood} blink={blink} />
        <rect x={132} y={156} width={36} height={7} rx={3.5} fill={C.teal} opacity={mood === 'wow' ? 0 : 0.8} />
        {mood === 'wow' && <circle cx={150} cy={160} r={8} fill={C.teal} />}
      </svg>
    </div>
  );
};
