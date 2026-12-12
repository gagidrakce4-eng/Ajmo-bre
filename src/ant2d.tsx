// 2D mrav (dorzalni pogled, kao kroz staklo formikarijuma) sa naizmenicnim tronoznim hodom.
// Anatomija: glava (mandibule, kolenaste antene) · mezozoma (SVIH 6 nogu) · petiolus+postpetiolus (Myrmicinae) · gaster.
// Faza koraka = predjeni put / duzina koraka -> stopala ne klize (KNOWLEDGE_BASE: brzina preko frekvencije koraka).
import React from 'react';
import {noise2D} from '@remotion/noise';

export type AntPose = {x: number; y: number; angle: number; phase: number; seed: string; f: number; L?: number; color?: string; queen?: boolean};

export const Ant: React.FC<AntPose> = ({x, y, angle, phase, seed, f, L = 22, color = '#b8322a', queen = false}) => {
  const s = L / 22;
  const legs = [
    // [ugao korena na mezozomi (x), osnovni ugao noge, set tronosca]
    [3.2, -55, 0], [0.6, -95, 1], [-2.2, -130, 0],   // leva: L1 (A), L2 (B), L3 (A)
    [3.2, 55, 1], [0.6, 95, 0], [-2.2, 130, 1],      // desna: R1 (B), R2 (A), R3 (B)
  ];
  const leg = ([rx, base, set]: number[], i: number) => {
    const side = base < 0 ? -1 : 1;
    const p = phase * Math.PI * 2 + (set ? Math.PI : 0);
    const swing = Math.sin(p) * 22;                     // zamah napred/nazad
    const a1 = ((base - side * swing * 0.6) * Math.PI) / 180;
    const knee = [rx + Math.cos(a1) * 5.2, side * 1.5 + Math.sin(a1) * 5.2];
    const a2 = a1 + side * 0.55;
    const foot = [knee[0] + Math.cos(a2) * 6.5, knee[1] + Math.sin(a2) * 6.5];
    return <polyline key={i} points={`${rx},${side * 1.2} ${knee[0]},${knee[1]} ${foot[0]},${foot[1]}`} fill="none" stroke={color} strokeWidth={0.9} strokeLinejoin="round" strokeLinecap="round" />;
  };
  // antene: kolenaste, nezavisno lagano pipaju (malo, ne preterano)
  const ant = (side: number) => {
    const sw = noise2D(seed + 'an' + side, f * 0.06, 0) * 14;
    const a1 = ((side * 28 + sw) * Math.PI) / 180, a2 = a1 + side * 0.9;
    const k = [9.2 + Math.cos(a1) * 4.2, side * 0.8 + Math.sin(a1) * 4.2];
    const t = [k[0] + Math.cos(a2 - side * 1.25) * 5, k[1] + Math.sin(a2 - side * 1.25) * 5];
    return <polyline points={`9,${side * 0.8} ${k[0]},${k[1]} ${t[0]},${t[1]}`} fill="none" stroke={color} strokeWidth={0.75} strokeLinecap="round" />;
  };
  const g = queen ? 1.45 : 1;
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    {legs.map(leg)}{ant(-1)}{ant(1)}
    <ellipse cx={-7.5 * g} cy={0} rx={5.2 * g} ry={4.1 * g} fill={color} />            {/* gaster */}
    <ellipse cx={-1.9} cy={0} rx={1.1} ry={1.0} fill={color} />                          {/* postpetiolus */}
    <ellipse cx={-0.4} cy={0} rx={0.9} ry={0.8} fill={color} />                          {/* petiolus */}
    <ellipse cx={2.4} cy={0} rx={2.9} ry={1.7} fill={color} />                           {/* mezozoma */}
    <ellipse cx={7.4} cy={0} rx={2.6} ry={2.5} fill={color} />                           {/* glava */}
    <path d="M 9.6 -1.4 L 11.2 -0.5 M 9.6 1.4 L 11.2 0.5" stroke={color} strokeWidth={0.8} strokeLinecap="round" /> {/* mandibule */}
  </g>;
};

// Kretanje po putanji: polilinija, brzina varira (noise) sa povremenim zastojima, ide tamo-amo.
export const walk = (pts: number[][], f: number, seed: string, base = 1.6, stride = 14, offset = 0) => {
  const segL = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segL.reduce((a, b) => a + b, 0);
  let d = offset * total;
  for (let i = 0; i < f; i++) {
    const n = noise2D(seed + 'v', i * 0.035, 0);
    d += n < -0.55 ? 0 : base * (0.75 + 0.35 * n);         // ponekad stane (pipanje), inace promenljiva brzina
  }
  const lap = d % (2 * total), back = lap > total, u = back ? 2 * total - lap : lap;
  let acc = 0, k = 0;
  while (k < segL.length - 1 && acc + segL[k] < u) acc += segL[k++];
  const t = (u - acc) / segL[k], a = pts[k], b = pts[k + 1];
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + (back ? 180 : 0);
  return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, angle: ang, phase: d / stride};
};
