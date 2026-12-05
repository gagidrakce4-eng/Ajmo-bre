import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {FONT_SPECS} from './fonts';
import {C, F, KIND} from './brand';
import {Mascot} from './Mascot';

// THUMBNAIL (1280x720, still). Props: kicker, l1, l2 (narandžasta), stamps [{kind, x, y, rot}], mood, pose
export type ThumbProps = {kicker?: string; l1?: string; l2?: string; mood?: string; pose?: string;
  stamps?: {kind: string; text?: string; x: number; y: number; rot?: number; size?: number}[]};

const SHADOW = '8px 8px 0 #000, 0 18px 40px rgba(0,0,0,0.6)';

export const Thumb: React.FC<ThumbProps> = ({kicker = 'IS IT REAL?', l1 = 'RAM', l2 = 'CRISIS.', mood = 'wow', pose = 'shrug',
  stamps = [{kind: 'verified', x: 70, y: 560, rot: -7}, {kind: 'unproven', x: 420, y: 585, rot: 5}]}) => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { Promise.all(FONT_SPECS.map((s) => document.fonts.load(s))).then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 78% 55%, rgba(95,227,255,0.22) 0%, transparent 42%),
        radial-gradient(ellipse at 20% 30%, rgba(255,106,61,0.20) 0%, transparent 50%), radial-gradient(ellipse at 50% 40%, #1A2330 0%, ${C.bg} 75%)`}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1.6px, transparent 1.8px)', backgroundSize: '30px 30px'}} />
      <Img src={staticFile('grain.png')} style={{position: 'absolute', width: '100%', height: '100%', opacity: 0.08, mixBlendMode: 'overlay'}} />
      {/* kicker */}
      <div style={{position: 'absolute', left: 64, top: 52, fontFamily: F.mono, fontWeight: 600, fontSize: 40, letterSpacing: 4,
        color: C.bg, background: C.marker, padding: '6px 18px', borderRadius: 6, transform: 'rotate(-2deg)', boxShadow: '6px 6px 0 #000'}}>{kicker}</div>
      {/* veliki tekst */}
      <div style={{position: 'absolute', left: 52, top: 120, fontFamily: F.head, fontWeight: 700, lineHeight: 0.86, letterSpacing: -8}}>
        <div style={{fontSize: 230, color: C.white, textShadow: SHADOW}}>{l1}</div>
        <div style={{fontSize: 200, color: C.orange, textShadow: SHADOW}}>{l2}</div>
      </div>
      {/* pečati */}
      {stamps.map((s, i) => {
        const k = KIND[s.kind] ?? {c: C.amber, label: s.text ?? ''};
        return <div key={i} style={{position: 'absolute', left: s.x, top: s.y, transform: `rotate(${s.rot ?? -6}deg)`,
          border: `7px solid ${k.c}`, color: k.c, background: 'rgba(15,18,22,0.94)', borderRadius: 12, padding: '6px 22px',
          boxShadow: `inset 0 0 0 5px rgba(15,18,22,1), inset 0 0 0 7px ${k.c}, 8px 8px 0 #000`, fontFamily: F.head, fontWeight: 700,
          fontSize: s.size ?? 58, letterSpacing: 5, whiteSpace: 'nowrap'}}>{s.text ?? k.label}</div>;
      })}
      {/* robot */}
      <div style={{position: 'absolute', right: -40, bottom: 20, width: 460, height: 560, transform: 'scale(1.45)', transformOrigin: '100% 100%'}}>
        <Mascot at={-120} end={100000} pose={pose} mood={mood} talk={false} />
      </div>
    </AbsoluteFill>
  );
};
