import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AntSide} from './antSide';
export const AntLab: React.FC = () => {
  const f = useCurrentFrame(); const L = 520, d = f * 6;
  return <AbsoluteFill style={{background: '#2a1d16'}}>
    <svg width={1920} height={1080}><line x1={0} y1={760} x2={1920} y2={760} stroke="#efe6d2" strokeWidth={2} />
      <g transform={`translate(${700 + 0} 760)`}><AntSide d={d} f={f} seed="lab" L={L} /></g>
      <g transform={`translate(1500 760)`}><AntSide d={0} f={f} seed="q" L={300} queen /></g>
    </svg></AbsoluteFill>;
};
