import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {D} from './Sample';

// YouTube thumbnail 1280x720 za dokumentarce: osoba (isečena) desno, druga osoba u krugu, veliki tekst dole levo,
// logo teme u pozadini (obojen preko maske). Sve iz props-a da se koristi za svaku epizodu.
export type ThumbDocProps = {
  bg?: string; bgTint?: string;            // pozadinska slika (zamućena) + boja preko
  logo?: string; logoColor?: string;       // crni/providni logo -> obojen
  person: string; personH?: number; personX?: number;   // isečen PNG
  circle?: string; circlePos?: string; circleD?: number;  // slika u krugu
  chart?: boolean;                         // crvena linija pada berze u pozadini
  bgBlur?: number;
  lines: {t: string; box?: boolean; c?: string; quote?: boolean}[];  // tekst; box = crvena kutija, c = boja slova, quote = citat (kurziv)
  size?: number;
  rim?: string;                            // obojen sjaj oko osobe (odvaja je od pozadine, kao Moon/Magnates)
  halo?: string;                           // topao oreol iza glave
  arrow?: {x1: number; y1: number; x2: number; y2: number; c?: string; bend?: number};   // ručno nacrtana strelica (bend: -1 = luk na drugu stranu)
  badge?: {src: string; d?: number; pos?: string};          // mala značka (npr. zastava) na ivici kruga, dole desno
  stamp?: {t: string; x: number; y: number; rot?: number; size?: number}; // pečat (npr. CLASSIFIED / SPY?)
  textBottom?: number; textLeft?: number;
};

export const ThumbDoc: React.FC<ThumbDocProps> = ({bg, bgTint = 'rgba(120,10,16,0.55)', logo, logoColor = '#76B900', person, personH = 900,
  circle, circlePos = '50% 25%', circleD = 390, chart = false, bgBlur = 10, lines, size = 104, rim, halo, arrow, badge, stamp, textBottom = 46, textLeft = 50}) => (
  <AbsoluteFill style={{background: '#0B0B0D', overflow: 'hidden'}}>
    {bg && <Img src={staticFile(bg)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${bgBlur}px) saturate(0.7) brightness(0.5)`, transform: 'scale(1.1)'}} />}
    <AbsoluteFill style={{background: `linear-gradient(100deg, ${bgTint} 0%, rgba(11,11,13,0.5) 55%, rgba(11,11,13,0.2) 100%)`}} />
    {logo && <>
      {/* logo sa blagim RGB pomakom (glitch) */}
      {[['rgba(255,40,70,0.55)', -7], ['rgba(0,220,255,0.45)', 7], [logoColor, 0]].map(([c, dx], i) =>
        <div key={i} style={{position: 'absolute', right: -40 + (dx as number), top: 46, width: 880, height: 166, background: c as string, opacity: i < 2 ? 0.9 : 0.95,
          WebkitMaskImage: `url(${staticFile(logo)})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'right center'}} />)}
    </>}
    {chart && <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><filter id="gl"><feGaussianBlur stdDeviation="6" /></filter></defs>
      {[0, 1].map((k) => <polyline key={k} points="0,150 90,135 160,190 230,170 300,250 370,225 450,320 520,300 600,390 680,370 760,470 840,450 930,560 1010,540 1100,650 1280,720"
        fill="none" stroke="#FF2D3A" strokeWidth={k ? 7 : 16} opacity={k ? 0.75 : 0.35} filter={k ? undefined : 'url(#gl)'} strokeLinejoin="round" />)}
    </svg>}
    {halo && <div style={{position: 'absolute', right: 80, top: -60, width: 760, height: 760, borderRadius: 380,
      background: `radial-gradient(circle, ${halo} 0%, transparent 65%)`, opacity: 0.75}} />}
    {/* osoba: isečak poravnat uz desnu i donju ivicu kadra (ramena izlaze iz kadra, nema odsečenih ivica) */}
    <Img src={staticFile(person)} style={{position: 'absolute', right: 0, bottom: 0, height: personH,
      filter: (rim ? `drop-shadow(0 0 3px ${rim}) drop-shadow(0 0 14px ${rim}) ` : '') + 'drop-shadow(-14px 10px 30px rgba(0,0,0,0.85)) contrast(1.1) saturate(1.12) brightness(1.04)'}} />
    {/* vinjeta: ivice tamnije, pogled ide na sredinu */}
    <AbsoluteFill style={{boxShadow: 'inset 0 0 180px rgba(0,0,0,0.75)', pointerEvents: 'none'}} />
    {circle && <div style={{position: 'absolute', left: 46, top: 28, width: circleD, height: circleD, borderRadius: circleD / 2, overflow: 'hidden',
      border: '9px solid #fff', boxShadow: '0 16px 50px rgba(0,0,0,0.8)'}}>
      <Img src={staticFile(circle)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: circlePos, transform: 'scale(1.25)', transformOrigin: circlePos}} />
    </div>}
    {circle && badge && (() => { const bd = badge.d ?? 120; const cx = 46 + circleD / 2 + circleD * 0.36, cy = 28 + circleD / 2 + circleD * 0.36;
      return <div style={{position: 'absolute', left: cx - bd / 2, top: cy - bd / 2, width: bd, height: bd, borderRadius: bd / 2, overflow: 'hidden',
        border: '6px solid #fff', boxShadow: '0 8px 24px rgba(0,0,0,0.8)'}}>
        <Img src={staticFile(badge.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: badge.pos ?? '25% 30%'}} /></div>; })()}
    {arrow && (() => { const {x1, y1, x2, y2} = arrow; const c = arrow.c ?? '#fff';
      const b = arrow.bend ?? 1; const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25 * b, my = (y1 + y2) / 2 - (x2 - x1) * 0.25 * b;
      const ang = Math.atan2(y2 - my, x2 - mx), L = 34;
      const h1 = [x2 - L * Math.cos(ang - 0.5), y2 - L * Math.sin(ang - 0.5)], h2 = [x2 - L * Math.cos(ang + 0.5), y2 - L * Math.sin(ang + 0.5)];
      return <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.8))'}}>
        <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2} M ${h1[0]} ${h1[1]} L ${x2} ${y2} L ${h2[0]} ${h2[1]}`} fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>; })()}
    {stamp && <div style={{position: 'absolute', left: stamp.x, top: stamp.y, transform: `rotate(${stamp.rot ?? -8}deg)`, border: '7px solid #E10A17', color: '#E10A17',
      background: 'rgba(10,10,12,0.55)', fontFamily: D.font, fontWeight: 900, fontSize: stamp.size ?? 64, letterSpacing: 4, padding: '4px 22px', borderRadius: 8,
      textShadow: '0 2px 0 rgba(0,0,0,0.4)', boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{stamp.t}</div>}
    <div style={{position: 'absolute', left: textLeft, bottom: textBottom, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10}}>
      {lines.map((l, i) => <div key={i} style={{fontFamily: D.font, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -2.5, textTransform: 'uppercase',
        color: l.c === 'yellow' ? '#FFD400' : l.c === 'red' ? '#FF2D3A' : '#fff', fontStyle: l.quote ? 'italic' : undefined, padding: l.box ? '6px 18px 12px' : '0 4px', background: l.box ? '#E10A17' : undefined, borderRadius: l.box ? 8 : 0,
        textShadow: l.box ? '0 4px 0 rgba(0,0,0,0.35)' : '0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9), 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000',
        boxShadow: l.box ? '0 12px 40px rgba(0,0,0,0.7)' : undefined}}>{l.t}</div>)}
    </div>
  </AbsoluteFill>
);
