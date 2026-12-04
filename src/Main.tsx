import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {FONT_SPECS} from './fonts';
import {BRAND, C, F} from './brand';
import {clamp, useEnter} from './anim';
import {REGISTRY, Stamp} from './components';
import {Mascot} from './Mascot';
import {El, Scene as SceneT, TL} from './types';

const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, #18202A 0%, ${C.bg} 72%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.075) 1.6px, transparent 1.8px)',
        backgroundSize: '36px 36px', backgroundPosition: `${-(f * 0.2) % 36}px ${-(f * 0.1) % 36}px`}} />
      <Img src={staticFile('grain.png')} style={{position: 'absolute', width: '100%', height: '100%', opacity: 0.07, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};

const LAYOUT: Record<string, React.CSSProperties> = {
  row: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', alignContent: 'center', gap: 60},
  col: {flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 44},
  grid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', alignContent: 'center', gap: 44},
};

const Item: React.FC<{el: El; stamps: El[]}> = ({el, stamps}) => {
  const {s, o, l} = useEnter(el.at);
  const Comp = REGISTRY[el.t];
  if (!Comp) return null;
  return (
    <div style={{position: 'relative', opacity: l < 0 ? 0 : o, transform: `translateY(${(1 - s) * 46}px) rotate(${(1 - s) * (el.t === 'title' ? 0 : -1.2)}deg)`}}>
      <Comp el={el} />
      {stamps.map((st, i) => <Stamp key={i} el={st} />)}
    </div>
  );
};

const SceneView: React.FC<{sc: SceneT}> = ({sc}) => {
  const f = useCurrentFrame(); const dur = sc.end - sc.start;
  const rel = (el: El): El => ({...el, at: el.at - sc.start, hlAt: el.hlAt !== undefined ? el.hlAt - sc.start : undefined,
    sayAt: el.sayAt !== undefined ? el.sayAt - sc.start : undefined,
    items: el.items?.map((it) => ({...it, at: it.at !== undefined ? it.at - sc.start : undefined}))});
  const els = sc.els.map(rel);
  const main = els.map((e, i) => ({e, i})).filter(({e}) => e.t !== 'mascot' && !(e.t === 'stamp' && e.on !== undefined));
  const stampsFor = (i: number) => els.filter((e) => e.t === 'stamp' && e.on === i);
  const mascot = els.find((e) => e.t === 'mascot');
  const exit = interpolate(f, [dur - 11, dur - 1], [0, 1], clamp);
  const cam = 1 + 0.028 * (f / Math.max(1, dur));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - exit, transform: `scale(${cam}) translateY(${-exit * 24}px)`}}>
        <div style={{position: 'absolute', top: 150, bottom: 110, left: 110, right: mascot ? 430 : 110, display: 'flex',
          ...(LAYOUT[sc.layout ?? 'col'] ?? LAYOUT.col)}}>
          {main.map(({e, i}) => <Item key={i} el={e} stamps={stampsFor(i)} />)}
        </div>
      </AbsoluteFill>
      {mascot && <Mascot at={mascot.at} end={dur} pose={mascot.pose} mood={mascot.mood} say={mascot.say} sayAt={mascot.sayAt} />}
    </AbsoluteFill>
  );
};

const Chrome: React.FC<{tl: TL}> = ({tl}) => {
  const f = useCurrentFrame();
  let cur: SceneT | undefined; for (const s of tl.scenes) if (s.start <= f) cur = s;
  const labelStart = (() => { let st = 0; let lab: string | undefined; for (const s of tl.scenes) { if (s.start > f) break; if (s.label !== lab) { lab = s.label; st = s.start; } } return st; })();
  const {s} = useEnter(labelStart);
  const chapters = tl.scenes.filter((s, i) => s.label && s.label !== tl.scenes[i - 1]?.label);
  return (
    <AbsoluteFill>
      {cur?.label && (
        <div style={{position: 'absolute', top: 58, left: 70, display: 'flex', alignItems: 'center', gap: 16, opacity: s,
          transform: `translateX(${(1 - s) * -30}px)`}}>
          {cur.chapter !== undefined && <span style={{fontFamily: F.mono, fontWeight: 600, fontSize: 20, color: C.bg, background: C.orange,
            padding: '4px 10px', borderRadius: 4}}>{String(cur.chapter).padStart(2, '0')}</span>}
          <span style={{fontFamily: F.mono, fontWeight: 600, fontSize: 21, letterSpacing: 4, color: C.white}}>{cur.label}</span>
        </div>
      )}
      <div style={{position: 'absolute', top: 60, right: 70, display: 'flex', alignItems: 'center', gap: 12,
        fontFamily: F.mono, fontWeight: 600, fontSize: 19, letterSpacing: 4, color: C.muted}}>
        <span style={{width: 12, height: 12, borderRadius: 6, background: C.orange, display: 'inline-block'}} />{BRAND.name}
      </div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: '100%', background: 'rgba(255,255,255,0.06)'}}>
        <div style={{height: 6, width: `${(f / tl.durationInFrames) * 100}%`, background: C.orange}} />
        {chapters.map((c, i) => <div key={i} style={{position: 'absolute', top: 0, left: `${(c.start / tl.durationInFrames) * 100}%`,
          width: 3, height: 6, background: C.bg}} />)}
      </div>
    </AbsoluteFill>
  );
};

export const Main: React.FC<{tl: TL}> = ({tl}) => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all(FONT_SPECS.map((s) => document.fonts.load(s))).then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Background />
      {tl.scenes.map((sc, i) => (
        <Sequence key={i} from={sc.start} durationInFrames={Math.max(1, sc.end - sc.start)}><SceneView sc={sc} /></Sequence>
      ))}
      <Chrome tl={tl} />
    </AbsoluteFill>
  );
};
