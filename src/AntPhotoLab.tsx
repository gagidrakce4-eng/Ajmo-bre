// Test kompozicija za foto-mrava (AntPhoto): veliki radnik ~600 px, mali radnici ~120 px na liniji zemlje, matica.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AntPhoto} from './antPhoto';

export const ANT_PHOTO_LAB_DUR = 90;

export const AntPhotoLab: React.FC<{debug?: boolean}> = ({debug = false}) => {
  const f = useCurrentFrame();
  if (debug) return <AbsoluteFill style={{background: '#222'}}><svg width={1920} height={1080}>
    {[0, 1, 2, 3].map((i) => { const d = (f + i * 4) * 7.5; return <g key={i} transform={`translate(${450 + (i % 2) * 900} ${480 + Math.floor(i / 2) * 480})`}>
      <AntPhoto d={d} f={f} seed="dbg" L={600} queen={i >= 2} /><g opacity={0.5}><AntPhoto d={d} f={f} seed="dbg" L={600} debug queen={i >= 2} /></g></g>; })}
    <line x1={0} x2={1920} y1={480} y2={480} stroke="#888" /><line x1={0} x2={1920} y1={960} y2={960} stroke="#888" />
  </svg></AbsoluteFill>;
  const bigL = 620, bigV = 7.5;                       // px/frame
  const bigD = f * bigV;
  const small = [0, 1, 2, 3].map((i) => ({x0: 60 + i * 270, v: 2.6 + i * 0.4, L: 105 + i * 14}));
  return <AbsoluteFill style={{background: 'linear-gradient(#2a1d14 0%, #3b2a1d 55%, #4a3524 100%)'}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <filter id="lab-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.17  0 0 0 0.55 0" /></filter>
      </defs>
      {/* tlo za velikog mrava */}
      <rect x={0} y={560} width={1920} height={60} fill="#5a4330" />
      <rect x={0} y={560} width={1920} height={60} filter="url(#lab-grain)" opacity={0.8} />
      <g transform={`translate(${380 + bigD} 565)`}><AntPhoto d={bigD} f={f} seed="big" L={bigL} /></g>
      {/* linija zemlje za male mrave + matica */}
      <rect x={0} y={960} width={1920} height={120} fill="#4f3a28" />
      <rect x={0} y={960} width={1920} height={120} filter="url(#lab-grain)" opacity={0.9} />
      {small.map((s, i) => <g key={i} transform={`translate(${s.x0 + f * s.v} 962)`}><AntPhoto d={f * s.v} f={f} seed={'s' + i} L={s.L} /></g>)}
      <g transform={`translate(${1530 + f * 2} 962)`}><AntPhoto d={f * 2} f={f} seed="queen" L={330} queen /></g>
    </svg>
  </AbsoluteFill>;
};
