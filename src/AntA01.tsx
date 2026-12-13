// a01 — probni klip 15 s po playbook v9/v9b: samo pravi snimci P. badius, široko→srednje→krupno, tvrdi rezovi,
// isti grade na svim kadrovima, tekst samo 2× i samo na mestima koja je freespace.py proverio (overlap 0.0).
import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/source-serif-4/600.css';
import '@fontsource/ibm-plex-sans/500.css';
import {Grain} from './craft';

const SERIF = '"Source Serif 4", serif', SANS = '"IBM Plex Sans", sans-serif';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const A01_DUR = 450;
// [klip, početak, kraj] u frejmovima; rezovi na reči naracije (a01_mix: "Thousands"@6.43 s, "No"@9.88 s, "Yet"@12.2 s)
const SHOTS: [string, number, number][] = [['b15_seed', 0, 102], ['b15_carry', 102, 192], ['b15_nest', 192, 291], ['b15_worker', 291, 365], ['b15_crowd', 365, 450]];
const docIn = (f: number, a: number, d = 16) => { const k = interpolate(f, [a, a + d], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return {opacity: k, filter: `blur(${(1 - k) * 9}px)`, transform: `translateY(${(1 - k) * 10}px)`}; };
const shadow = '0 1px 3px rgba(0,0,0,0.85), 0 0 26px rgba(0,0,0,0.6)';
// mekа senka ispod teksta na svetlom pesku (bez ivica, ne izgleda kao kutija)
const Shade: React.FC<{x: number; y: number; w: number; h: number; o: number}> = ({x, y, w, h, o}) => <div style={{position: 'absolute', left: x - w * 0.25, top: y - h * 0.35,
  width: w * 1.5, height: h * 1.7, opacity: o, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.2) 45%, rgba(0,0,0,0) 72%)'}} />;

const Shot: React.FC<{src: string; from: number; to: number}> = ({src, from, to}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [from, to], [1, 1.035], cl); // spor potisak = promena unutar kadra
  return <Sequence from={from} durationInFrames={to - from}>
    <AbsoluteFill style={{transform: `scale(${z})`}}><OffthreadVideo src={staticFile(`ant/clips/${src}.mp4`)} muted /></AbsoluteFill>
  </Sequence>;
};

export const AntA01: React.FC = () => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 12, A01_DUR - 18, A01_DUR], [0, 1, 1, 0], cl);
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{opacity: fade}}>
      {SHOTS.map(([s, a, b]) => <Shot key={s} src={s} from={a} to={b} />)}
      <Grain amount={0.05} vignette={0.28} />
      {f >= 110 && f < 192 && <Shade x={72} y={816} w={560} h={120} o={interpolate(f, [110, 124], [0, 1], cl)} />}
      {f >= 110 && f < 192 && <div style={{position: 'absolute', left: 72, top: 816, textShadow: shadow}}>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 44, color: '#fff', ...docIn(f, 110)}}>Florida harvester ants</div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 21, color: 'rgba(255,255,255,0.88)', marginTop: 6, ...docIn(f, 117)}}><i>Pogonomyrmex badius</i> · Juno Dunes, Florida</div>
      </div>}
      {f >= 291 && f < 365 && <Shade x={504} y={784} w={500} h={220} o={interpolate(f, [296, 312], [0, 1], cl)} />}
      {f >= 291 && f < 365 && <div style={{position: 'absolute', left: 504, top: 784}}>
        {([['No boss.', 296], ['No orders.', 318]] as const).map(([t, a]) => <div key={t} style={{fontFamily: SERIF, fontWeight: 600, fontSize: 92,
          lineHeight: '106px', color: '#fff', textShadow: '0 2px 6px rgba(0,0,0,0.55), 0 0 40px rgba(0,0,0,0.45)', ...docIn(f, a)}}>{t}</div>)}
      </div>}
    </AbsoluteFill>
    <Audio src={staticFile('ant/a01_mix.wav')} />
  </AbsoluteFill>;
};
