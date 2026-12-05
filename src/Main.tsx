import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_SPECS} from './fonts';
import {BRAND, C, F, colorOf} from './brand';
import {clamp, useEnter} from './anim';
import {REGISTRY, Stamp} from './components';
import {Mascot} from './Mascot';
import {El, Scene as SceneT, TL} from './types';

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const b1x = 30 + 18 * Math.sin(f / 260), b1y = 30 + 12 * Math.cos(f / 310);
  const b2x = 72 + 15 * Math.cos(f / 290), b2y = 70 + 14 * Math.sin(f / 240);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, #18202A 0%, ${C.bg} 72%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at ${b1x}% ${b1y}%, rgba(255,106,61,0.07) 0%, transparent 32%),
        radial-gradient(circle at ${b2x}% ${b2y}%, rgba(47,211,181,0.06) 0%, transparent 30%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.075) 1.6px, transparent 1.8px)',
        backgroundSize: '36px 36px', backgroundPosition: `${-(f * 0.2) % 36}px ${-(f * 0.1) % 36}px`}} />
      <Img src={staticFile('grain.png')} style={{position: 'absolute', width: '100%', height: '100%', opacity: 0.07, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};

// Procena veličine elemenata (da kamera zna gde je šta, bez merenja DOM-a)
const SIZE = (e: El): [number, number] => {
  const n = e.items?.length ?? 0;
  switch (e.t) {
    case 'headline': return [e.w ?? 780, 230];
    case 'quote': return [e.w ?? 880, 280];
    case 'note': return [e.w ?? 760, 190];
    case 'checklist': return [e.w ?? 780, 110 + n * 72];
    case 'timeline': return [(e.w ?? 1400) + 180, 340];
    case 'bars': return [(e.w ?? 760) + 610, 120 + n * 66];
    case 'stat': return [700, e.caption ? 340 : 260];
    case 'title': return [e.w ?? 1500, 280];
    case 'icons': return [n * ((e.size ?? 230) + 34), (e.size ?? 230) + 60];
    default: return [600, 200];
  }
};
const GAP = {row: 60, col: 44};

const Item: React.FC<{el: El; stamps: El[]; idx: number}> = ({el, stamps, idx}) => {
  const f = useCurrentFrame();
  const {s, o, l} = useEnter(el.at);
  const Comp = REGISTRY[el.t];
  if (!Comp) return null;
  const float = l > 20 ? Math.sin((f + idx * 37) / 46) * 4 : 0;
  return (
    <div style={{position: 'relative', flexShrink: 0, opacity: l < 0 ? 0 : o,
      transform: `translateY(${(1 - s) * 50 + float}px) rotate(${(1 - s) * (el.t === 'title' ? 0 : -1.4)}deg) scale(${0.94 + 0.06 * s})`}}>
      <Comp el={el} />
      {stamps.map((st, i) => <Stamp key={i} el={st} />)}
    </div>
  );
};

// Udarna reč preko celog ekrana ("NO." "YES." "40%")
const Punch: React.FC<{el: El}> = ({el}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const l = f - el.at;
  const dur = Math.round((el.dur ?? 1.1) * fps);
  if (l < 0 || l > dur + 8) return null;
  const s = spring({frame: l, fps, config: {damping: 11, stiffness: 240}});
  const out = interpolate(l, [dur, dur + 8], [0, 1], clamp);
  const col = colorOf(el.c ?? 'orange');
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', zIndex: 30}}>
      <AbsoluteFill style={{background: 'rgba(8,10,13,0.62)', opacity: interpolate(l, [0, 4], [0, 1], clamp) * (1 - out)}} />
      <div style={{fontFamily: F.head, fontWeight: 700, fontSize: el.size ?? 300, letterSpacing: -8, color: col, lineHeight: 1,
        transform: `scale(${interpolate(s, [0, 1], [2.1, 1]) * (1 + out * 0.15)}) rotate(${(1 - s) * -6}deg)`,
        opacity: (l < 1 ? 0 : 1) * (1 - out), textShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>{el.text}</div>
      {el.sub && <div style={{position: 'absolute', top: '66%', fontFamily: F.mono, fontWeight: 600, fontSize: 32, letterSpacing: 5,
        color: C.white, opacity: interpolate(l, [6, 12], [0, 1], clamp) * (1 - out)}}>{el.sub}</div>}
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{sc: SceneT; idx: number; chapterStart: boolean; amp?: number[]}> = ({sc, idx, chapterStart, amp}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const dur = sc.end - sc.start;
  const rel = (el: El): El => ({...el, at: el.at - sc.start, hlAt: el.hlAt !== undefined ? el.hlAt - sc.start : undefined,
    sayAt: el.sayAt !== undefined ? el.sayAt - sc.start : undefined,
    items: el.items?.map((it) => ({...it, at: it.at !== undefined ? it.at - sc.start : undefined}))});
  // kad je robot na ekranu, široki elementi se sužavaju da ne izađu van kadra (kamera još zumira ~12%)
  const hasMascot = sc.els.some((e) => e.t === 'mascot');
  const NARROW: Record<string, number> = {timeline: 1050, bars: 620, title: 1150};
  const els = sc.els.map(rel).map((e) => (hasMascot && e.w === undefined && NARROW[e.t] ? {...e, w: NARROW[e.t]} : e));
  const main = els.map((e, i) => ({e, i})).filter(({e}) => !['mascot', 'punch'].includes(e.t) && !(e.t === 'stamp' && e.on !== undefined));
  const stampsFor = (i: number) => els.filter((e) => e.t === 'stamp' && e.on === i);
  const mascot = els.find((e) => e.t === 'mascot');
  const punches = els.filter((e) => e.t === 'punch');

  // raspored: "row" samo ako sve staje u širinu, inače kolona
  const avail = 1920 - 220 - (mascot ? 320 : 0);
  const sizes = main.map(({e}) => SIZE(e));
  const rowW = sizes.reduce((a, s) => a + s[0], 0) + GAP.row * Math.max(0, sizes.length - 1);
  const layout = sc.layout === 'row' && rowW <= avail ? 'row' : 'col';
  const total = layout === 'row' ? rowW : sizes.reduce((a, s) => a + s[1], 0) + GAP.col * Math.max(0, sizes.length - 1);
  let acc = -total / 2;
  const anchors = sizes.map((s) => { const len = layout === 'row' ? s[0] : s[1]; const c = acc + len / 2; acc += len + (layout === 'row' ? GAP.row : GAP.col); return c; });

  // kamera: blago "prati" najnoviji element i zumira; vraća se na celinu kad su svi tu
  const timesSorted = main.map(({e}, k) => ({at: e.at, k})).sort((a, b) => a.at - b.at);
  let camX = 0, camY = 0, camS = 1;
  const target = (k: number) => {
    if (main.length <= 1) return [0, 0, 1.0];
    const a = -anchors[k] * 0.32;
    return layout === 'row' ? [a, 0, 1.045] : [0, a, 1.045];
  };
  let prev = [0, 0, 1];
  for (const {at, k} of timesSorted) {
    if (f < at) break;
    const t = target(k); const p = spring({frame: f - at, fps, config: {damping: 20, stiffness: 60}});
    const cur = [prev[0] + (t[0] - prev[0]) * p, prev[1] + (t[1] - prev[1]) * p, prev[2] + (t[2] - prev[2]) * p];
    prev = cur;
  }
  [camX, camY, camS] = prev;
  const lastAt = timesSorted.length ? timesSorted[timesSorted.length - 1].at : 0;
  const settle = spring({frame: f - lastAt - 45, fps, config: {damping: 20, stiffness: 40}});
  if (main.length > 1) { camX *= 1 - settle; camY *= 1 - settle; camS = 1 + (camS - 1) * (1 - settle); }
  camS = camS * 1.12 + 0.025 * (f / Math.max(1, dur));

  // drmanje ekrana kad lupi pečat ili udarna reč
  const hits = els.filter((e) => e.t === 'punch' || e.t === 'stamp').map((e) => f - e.at).filter((d) => d >= 1 && d < 10);
  const shake = hits.length ? (10 - hits[0]) / 10 : 0;
  const shx = Math.sin(f * 2.7) * 9 * shake, shy = Math.cos(f * 3.3) * 7 * shake;

  // prelazi: ulazak sa desne (ili odozdo na novom poglavlju), izlazak na levo
  const inP = spring({frame: f, fps, config: {damping: 22, stiffness: 140}});
  const exit = interpolate(f, [dur - 10, dur - 1], [0, 1], {...clamp, easing: (t) => t * t});
  const tx = chapterStart ? 0 : (1 - inP) * 160 - exit * 220;
  const ty = chapterStart ? (1 - inP) * 120 - exit * 0 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: Math.min(1, inP * 1.4) * (1 - exit),
        transform: `translate(${tx + shx}px, ${ty + shy}px) skewX(${exit * -6}deg)`}}>
        <AbsoluteFill style={{transform: `translate(${camX}px, ${camY}px) scale(${camS})`}}>
          <div style={{position: 'absolute', top: 150, bottom: 110, left: 110, right: mascot ? 430 : 110, display: 'flex',
            flexDirection: layout === 'row' ? 'row' : 'column', justifyContent: 'center', alignItems: 'center',
            gap: layout === 'row' ? GAP.row : GAP.col}}>
            {main.map(({e, i}, k) => <Item key={i} el={e} stamps={stampsFor(i)} idx={k} />)}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {mascot && <Mascot at={mascot.at} end={dur} pose={mascot.pose} mood={mascot.mood} say={mascot.say} sayAt={mascot.sayAt} amp={amp} offset={sc.start} />}
      {punches.map((p, i) => <Punch key={i} el={p} />)}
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
    <AbsoluteFill style={{zIndex: 40}}>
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
        <Sequence key={i} from={sc.start} durationInFrames={Math.max(1, sc.end - sc.start)}>
          <SceneView sc={sc} idx={i} amp={tl.amp} chapterStart={!!sc.label && sc.label !== tl.scenes[i - 1]?.label && i > 0} />
        </Sequence>
      ))}
      <Chrome tl={tl} />
    </AbsoluteFill>
  );
};
