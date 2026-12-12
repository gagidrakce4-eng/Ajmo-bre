// Demo "rucnog zanata" (PLAYBOOK §20): isecena prava fotografija, flomaster, papir, kamera iz ruke, zrno, rez u pokretu.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Cutout, Grain, MarkerStroke, MarkerText, Paper, Taped, arrowHead, land, roughArrow, roughEllipse, roughLine, useHandheld} from './craft';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const World: React.FC = () => {
  const f = useCurrentFrame();
  const hand = useHandheld('demo', 7, 0.3);
  // kamera: push-in ka licu (usporava), pa pan udesno sa rezom u pokretu
  const push = interpolate(f, [70, 130], [1, 1.16], {...cl, easing: land});
  const pan = interpolate(f, [140, 166], [0, 1920], {...cl, easing: Easing.inOut(Easing.cubic)});
  const zoomOut = interpolate(f, [140, 166], [0, 0.16], {...cl});
  const s = push - zoomOut;
  const a0 = roughArrow(760, 560, 1090, 390, 60);
  return <AbsoluteFill style={{transform: hand}}>
    <AbsoluteFill style={{transform: `translateX(${-pan}px) scale(${s})`, transformOrigin: `${1290 + pan}px 320px`}}>
      <div style={{position: 'absolute', left: -200, top: -200, width: 1920 * 2 + 400, height: 1480}}><Paper /></div>
      {/* KADAR A */}
      <Cutout src="img/craft/jh5_cut.png" at={4} x={1000} y={140} h={1000} rot={-2.5} from="right" />
      <svg width={3840} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <MarkerStroke pts={roughEllipse(1300, 300, 165, 190, 'face')} at={30} dur={16} />
        <MarkerStroke pts={a0} at={60} dur={12} size={10} />
        <MarkerStroke pts={arrowHead(1090, 390, a0[27][0], a0[27][1])} at={71} dur={5} size={10} />
        {/* KADAR B */}
        <MarkerStroke pts={roughLine(1920 + 1040, 600, 640, 'ul')} at={206} dur={12} size={14} />
      </svg>
      <MarkerText x={300} y={580} size={66} words={[{w: 'THE', at: 46}, {w: 'MAN', at: 52}, {w: 'BEHIND', at: 58}, {w: 'IT', at: 66}]} />
      <Taped src="img/e02/datacenter.jpg" at={160} x={1920 + 150} y={200} w={800} h={500} rot={-3} caption="where it runs" />
      <MarkerText x={1920 + 1040} y={330} size={150} rot={-3} color="#d7262e" words={[{w: 'EVERY', at: 182}, {w: 'AI', at: 190}]} />
      <MarkerText x={1920 + 1060} y={500} size={72} rot={-3} words={[{w: 'needs', at: 196}, {w: 'his', at: 200}, {w: 'chips', at: 204}]} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

export const CraftDemo: React.FC = () => {
  const f = useCurrentFrame();
  const fast = f >= 138 && f <= 168; // motion blur samo dok kamera brzo putuje
  return <AbsoluteFill style={{background: '#efe8da'}}>
    {fast ? <CameraMotionBlur shutterAngle={200} samples={8}><World /></CameraMotionBlur> : <World />}
    <Grain />
  </AbsoluteFill>;
};
