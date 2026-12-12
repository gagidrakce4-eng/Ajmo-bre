// "Rucni zanat" komponente: sve sto smanjuje AI izgled (PLAYBOOK §20).
// Grain + vinjeta, kamera iz ruke, papirna pozadina, flomaster potezi (perfect-freehand),
// isecene fotografije (tools/cutout.py) koje sleću iz prevelikog, motion blur na brzim ulascima.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {getStroke} from 'perfect-freehand';
import '@fontsource/permanent-marker/400.css';

export const MARKER = '"Permanent Marker", cursive';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const land = Easing.bezier(0.16, 1, 0.3, 1);   // sletanje: usporava
export const leave = Easing.bezier(0.7, 0, 0.84, 0);  // odlazak: ubrzava

// Filmsko zrno koje se menja svaki kadar + blaga vinjeta. Stavi kao poslednji sloj.
export const Grain: React.FC<{amount?: number; vignette?: number}> = ({amount = 0.09, vignette = 0.45}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width="100%" height="100%" style={{position: 'absolute', opacity: amount, mixBlendMode: 'overlay'}}>
      <filter id={`g${f}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 97} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter={`url(#g${f})`} />
    </svg>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`}} />
  </AbsoluteFill>;
};

// Kamera iz ruke: spor organski drift (noise, ne sinus). amp u px, rot u stepenima.
export const useHandheld = (seed = 'cam', amp = 6, rot = 0.25, speed = 0.012) => {
  const f = useCurrentFrame();
  const x = noise2D(seed + 'x', f * speed, 0) * amp, y = noise2D(seed + 'y', f * speed, 0) * amp * 0.7;
  const r = noise2D(seed + 'r', f * speed * 0.7, 0) * rot;
  return `translate(${x}px, ${y}px) rotate(${r}deg)`;
};

// Topla papirna pozadina sa vlaknima (statican seed - papir se ne "kuva").
export const Paper: React.FC<{color?: string}> = ({color = '#efe8da'}) => <AbsoluteFill style={{background: color}}>
  <svg width="100%" height="100%" style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
    <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="3" seed={7} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.6 0" /></filter>
    <rect width="100%" height="100%" filter="url(#paper)" />
  </svg>
</AbsoluteFill>;

const toPath = (pts: number[][]) => !pts.length ? '' :
  'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ') + ' Z';

// Potez flomasterom: lista tacaka se iscrtava od 'at' za 'dur' kadrova, debljina varira kao rukom.
export const MarkerStroke: React.FC<{pts: number[][]; at: number; dur?: number; color?: string; size?: number}> =
  ({pts, at, dur = 14, color = '#d7262e', size = 12}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + dur], [0, 1], {...cl, easing: Easing.out(Easing.quad)});
  if (k <= 0) return null;
  const n = Math.max(2, Math.round(pts.length * k));
  const outline = getStroke(pts.slice(0, n), {size, thinning: 0.55, smoothing: 0.6, streamline: 0.4,
    start: {taper: 18}, end: {taper: k < 1 ? 0 : 26}, simulatePressure: true});
  return <path d={toPath(outline)} fill={color} style={{filter: 'drop-shadow(0 2px 1px rgba(0,0,0,0.25))'}} />;
};

// Rukom nacrtan krug: elipsa sa drhtajem, prebacuje preko pocetka (~1.12 kruga) kao pravi potez.
export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed = 'c') => {
  const pts: number[][] = []; const turns = 1.12, N = 70, a0 = -2.1;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = a0 + t * turns * Math.PI * 2;
    const w = 1 + (random(seed + i) - 0.5) * 0.03 + t * 0.06;
    pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
  }
  return pts;
};
// Rukom podvucena linija (blago zakrivljena, kraj malo podignut).
export const roughLine = (x: number, y: number, w: number, seed = 'u') =>
  Array.from({length: 30}, (_, i) => { const t = i / 29; return [x + t * w, y + Math.sin(t * Math.PI) * 6 - t * 10 + (random(seed + i) - 0.5) * 2]; });
// Rukom nacrtana strelica (luk + vrh).
export const roughArrow = (x1: number, y1: number, x2: number, y2: number, bend = 60) => {
  const pts: number[][] = [];
  const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2 - bend;
  for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2]); }
  return pts;
};
export const arrowHead = (x2: number, y2: number, fromX: number, fromY: number, len = 34) => {
  const a = Math.atan2(y2 - fromY, x2 - fromX);
  return [[x2 + Math.cos(a + 2.6) * len, y2 + Math.sin(a + 2.6) * len], [x2, y2], [x2 + Math.cos(a - 2.6) * len, y2 + Math.sin(a - 2.6) * len]];
};

// Isecena fotografija (PNG iz tools/cutout.py) koja sleće iz prevelikog (1.35 -> 1) sa senkom na papiru.
export const Cutout: React.FC<{src: string; at: number; x: number; y: number; h: number; rot?: number; from?: 'left' | 'right' | 'top'}> =
  ({src, at, x, y, h, rot = -2.5, from = 'left'}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 16], [0, 1], {...cl, easing: land});
  if (f < at) return null;
  const dx = from === 'left' ? -260 : from === 'right' ? 260 : 0, dy = from === 'top' ? -220 : 40;
  const s = interpolate(k, [0, 1], [1.35, 1]);
  const sh = interpolate(k, [0, 1], [60, 14]); // senka se skuplja kad slika "legne"
  return <Img src={staticFile(src)} style={{position: 'absolute', left: x, top: y, height: h, opacity: Math.min(1, k * 4),
    transform: `translate(${(1 - k) * dx}px, ${(1 - k) * dy}px) scale(${s}) rotate(${rot * (0.4 + 0.6 * k)}deg)`, transformOrigin: '50% 60%',
    filter: `drop-shadow(${sh * 0.3}px ${sh * 0.5}px ${sh * 0.5}px rgba(40,25,10,0.38))`}} />;
};

// Polaroid/odsecak sa trakom - fotografija koja izgleda zalepljena rukom.
export const Taped: React.FC<{src: string; at: number; x: number; y: number; w: number; h: number; rot?: number; caption?: string}> =
  ({src, at, x, y, w, h, rot = 3, caption}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f, [at, at + 14], [0, 1], {...cl, easing: land});
  return <div style={{position: 'absolute', left: x, top: y, width: w, padding: '16px 16px 0', background: '#fbf8f1',
    transform: `translateY(${(1 - k) * -120}px) scale(${1.25 - 0.25 * k}) rotate(${rot + (1 - k) * 6}deg)`, opacity: Math.min(1, k * 3),
    boxShadow: `0 ${8 + (1 - k) * 40}px ${18 + (1 - k) * 40}px rgba(40,25,10,0.35)`}}>
    <Img src={staticFile(src)} style={{width: w - 32, height: h, objectFit: 'cover', filter: 'contrast(1.05) saturate(0.9)'}} />
    <div style={{height: caption ? 70 : 34, fontFamily: MARKER, fontSize: 34, color: '#2a2420', textAlign: 'center', lineHeight: '64px'}}>{caption}</div>
    <div style={{position: 'absolute', top: -18, left: '50%', width: 150, height: 40, marginLeft: -75, background: 'rgba(235,225,190,0.75)',
      transform: 'rotate(-4deg)', boxShadow: '0 1px 2px rgba(0,0,0,0.15)'}} />
  </div>;
};

// Tekst flomasterom koji se pojavljuje rec po rec (ritam govora), blago nakrivljen.
export const MarkerText: React.FC<{words: {w: string; at: number}[]; x: number; y: number; size?: number; color?: string; rot?: number}> =
  ({words, x, y, size = 64, color = '#1f1b18', rot = -2}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: x, top: y, fontFamily: MARKER, fontSize: size, color, transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap'}}>
    {words.map((w, i) => {
      const k = interpolate(f, [w.at, w.at + 6], [0, 1], {...cl, easing: land});
      return <span key={i} style={{display: 'inline-block', marginRight: size * 0.28, opacity: k, transform: `translateY(${(1 - k) * 14}px) scale(${1.15 - 0.15 * k})`}}>{w.w}</span>;
    })}
  </div>;
};
