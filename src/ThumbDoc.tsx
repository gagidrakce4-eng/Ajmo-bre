import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {D} from './Sample';

// YouTube thumbnail 1280x720 za dokumentarce: osoba (isečena) desno, druga osoba u krugu, veliki tekst dole levo,
// logo teme u pozadini (obojen preko maske). Sve iz props-a da se koristi za svaku epizodu.
export type ThumbDocProps = {
  bg?: string; bgTint?: string;            // pozadinska slika (zamućena) + boja preko
  logo?: string; logoColor?: string;       // crni/providni logo -> obojen
  person: string; personH?: number; personX?: number;   // isečen PNG
  circle?: string; circlePos?: string;     // slika u krugu
  lines: {t: string; box?: boolean}[];     // tekst; box = crvena kutija
  size?: number;
};

export const ThumbDoc: React.FC<ThumbDocProps> = ({bg, bgTint = 'rgba(120,10,16,0.55)', logo, logoColor = '#76B900', person, personH = 820, personX = 560,
  circle, circlePos = '50% 25%', lines, size = 104}) => (
  <AbsoluteFill style={{background: '#0B0B0D', overflow: 'hidden'}}>
    {bg && <Img src={staticFile(bg)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(6px) saturate(0.6) brightness(0.55)', transform: 'scale(1.08)'}} />}
    <AbsoluteFill style={{background: `linear-gradient(100deg, ${bgTint} 0%, rgba(11,11,13,0.5) 55%, rgba(11,11,13,0.2) 100%)`}} />
    {logo && <>
      {/* logo sa blagim RGB pomakom (glitch) */}
      {[['rgba(255,40,70,0.55)', -7], ['rgba(0,220,255,0.45)', 7], [logoColor, 0]].map(([c, dx], i) =>
        <div key={i} style={{position: 'absolute', right: -40 + (dx as number), top: 46, width: 880, height: 166, background: c as string, opacity: i < 2 ? 0.9 : 0.95,
          WebkitMaskImage: `url(${staticFile(logo)})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'right center'}} />)}
    </>}
    <Img src={staticFile(person)} style={{position: 'absolute', left: personX, bottom: -40, height: personH,
      filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.9)) drop-shadow(0 18px 40px rgba(0,0,0,0.85)) contrast(1.08) saturate(1.05)'}} />
    {circle && <div style={{position: 'absolute', left: 54, top: 40, width: 320, height: 320, borderRadius: 160, overflow: 'hidden',
      border: '9px solid #fff', boxShadow: '0 16px 50px rgba(0,0,0,0.8)'}}>
      <Img src={staticFile(circle)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: circlePos, transform: 'scale(1.25)', transformOrigin: circlePos}} />
    </div>}
    <div style={{position: 'absolute', left: 50, bottom: 46, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10}}>
      {lines.map((l, i) => <div key={i} style={{fontFamily: D.font, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -2.5, textTransform: 'uppercase',
        color: '#fff', padding: l.box ? '6px 18px 12px' : '0 4px', background: l.box ? '#E10A17' : undefined, borderRadius: l.box ? 8 : 0,
        textShadow: l.box ? '0 4px 0 rgba(0,0,0,0.35)' : '0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9), 3px 3px 0 #000, -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000',
        boxShadow: l.box ? '0 12px 40px rgba(0,0,0,0.7)' : undefined}}>{l.t}</div>)}
    </div>
  </AbsoluteFill>
);
