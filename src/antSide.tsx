// Bočni (lateralni) mrav — Myrmicinae radnica (npr. Pogonomyrmex): glava, mezozoma, petiolus + postpetiolus, gaster.
// Noge: 2-segmentna IK (femur+tibia) + tarzus; naizmenični tronožac; stopala ZAKLJUČANA na tlu tokom oslonca
// (pomeraj stopala u telu = pređeni put tela -> nema klizanja). Faza = pređeni put / dužina ciklusa (brzina preko frekvencije).
import React from 'react';
import {noise2D} from '@remotion/noise';

const BY = -0.1; // telo podignuto (duge noge zeteoca)
const HIPS = [[0.15, -0.165 + BY], [0.075, -0.155 + BY], [0.0, -0.155 + BY]];          // prednja, srednja, zadnja coxa (na mezozomi)
const LEN = [[0.2, 0.25], [0.22, 0.27], [0.27, 0.32]];                  // femur, tibia
const NEUTRAL = [0.27, 0.05, -0.27];                                     // stopalo u odnosu na kuk (x)
const CYCLE = 0.42, DUTY = 0.56, LIFT = 0.055;

const ik = (hx: number, hy: number, fx: number, fy: number, a: number, b: number) => {
  const dx = fx - hx, dy = fy - hy; let d = Math.hypot(dx, dy); d = Math.min(d, a + b - 1e-4);
  const base = Math.atan2(dy, dx), ang = Math.acos((a * a + d * d - b * b) / (2 * a * d));
  const c1 = [hx + Math.cos(base - ang) * a, hy + Math.sin(base - ang) * a], c2 = [hx + Math.cos(base + ang) * a, hy + Math.sin(base + ang) * a];
  return c1[1] < c2[1] ? c1 : c2;                         // koleno uvek IZNAD (insekatski "lakat" gore), nikad ispod tla
};

export const AntSide: React.FC<{d: number; f: number; seed: string; L: number; queen?: boolean; base?: string; dark?: string}> =
  ({d, f, seed, L, queen = false, base = '#8e3b1f', dark = '#3a150a'}) => {
  const q = queen ? 1 : 0;
  const leg = (i: number, far: boolean) => {
    const set = (i === 1) !== far ? 0.5 : 0;               // tronožac: bliža prednja+zadnja i dalja srednja zajedno
    const c = (((d / (CYCLE * L) + set + 0.03 * i) % 1) + 1) % 1, A = DUTY * CYCLE;
    let rel, lift;
    if (c < DUTY) { rel = A / 2 - (c / DUTY) * A; lift = 0; }  // oslonac: stopalo stoji u svetu
    else { const u = (c - DUTY) / (1 - DUTY), e = u * u * (3 - 2 * u); rel = -A / 2 + e * A; lift = Math.sin(Math.PI * u) * LIFT; }
    const [hx, hy] = HIPS[i], [a, b] = LEN[i], ox = far ? 0.025 : 0;
    const fx = hx + NEUTRAL[i] + rel + ox, fy = -lift - (far ? 0.012 : 0);
    const [kx, ky] = ik(hx + ox, hy, fx, fy, a * (1 + q * 0.05), b * (1 + q * 0.05));
    const tx = fx + (i === 2 ? -0.07 : 0.06) , ty = fy + 0.004;
    return <polyline key={(far ? 'f' : 'n') + i} points={`${(hx + ox) * L},${hy * L} ${kx * L},${ky * L} ${fx * L},${fy * L} ${tx * L},${ty * L}`}
      fill="none" stroke={far ? dark : base} strokeWidth={Math.max(1, L * 0.022)} strokeLinejoin="round" strokeLinecap="round" opacity={far ? 0.85 : 1} />;
  };
  const sw = noise2D(seed + 'ant', f * 0.05, 0), sw2 = noise2D(seed + 'ant2', f * 0.07, 0);
  const sx = 0.37, sy = -0.31, s1 = (-38 + sw * 9) * Math.PI / 180, ex = sx + Math.cos(s1) * 0.14, ey = sy + Math.sin(s1) * 0.14;
  const s2 = (28 + sw2 * 12) * Math.PI / 180, tx = ex + Math.cos(s2) * 0.17, ty = ey + Math.sin(s2) * 0.17;
  const g = `g${seed.replace(/[^a-z0-9]/gi, '')}`, gs = 1 + q * 0.55;
  return <g>
    <defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8603a" /><stop offset="0.45" stopColor={base} /><stop offset="1" stopColor={dark} /></linearGradient></defs>
    {[0, 1, 2].map((i) => leg(i, true))}
    <g transform={`translate(0 ${BY * L})`}>
    <polyline points={`${0.36 * L},${-0.3 * L} ${(sx + 0.05) * L},${(sy - 0.05) * L} ${(ex + 0.03) * L},${(ey - 0.01) * L} ${(tx + 0.02) * L},${(ty + 0.02) * L}`}
      fill="none" stroke={dark} strokeWidth={L * 0.016} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
    {/* gaster (kod matice veći), postpetiolus, petiolus */}
    <ellipse cx={-0.36 * L * (1 + q * 0.12)} cy={-0.205 * L} rx={0.17 * L * gs} ry={0.125 * L * gs} transform={`rotate(-14 ${-0.36 * L} ${-0.2 * L})`} fill={`url(#${g})`} stroke={dark} strokeWidth={L * 0.008} />
    <circle cx={-0.165 * L} cy={-0.2 * L} r={0.048 * L} fill={`url(#${g})`} stroke={dark} strokeWidth={L * 0.007} />
    <path d={`M ${-0.12 * L} ${-0.19 * L} Q ${-0.1 * L} ${-0.27 * L} ${-0.075 * L} ${-0.19 * L} Z`} fill={`url(#${g})`} stroke={dark} strokeWidth={L * 0.007} />
    {/* mezozoma (kod matice krupnija, ožiljci krila) */}
    <path d={`M ${-0.075 * L} ${-0.19 * L} C ${-0.06 * L} ${(-0.3 - q * 0.05) * L} ${0.12 * L} ${(-0.335 - q * 0.05) * L} ${0.2 * L} ${-0.255 * L} C ${0.22 * L} ${-0.21 * L} ${0.18 * L} ${-0.15 * L} ${0.1 * L} ${-0.145 * L} C ${0.03 * L} ${-0.14 * L} ${-0.05 * L} ${-0.145 * L} ${-0.075 * L} ${-0.19 * L} Z`}
      fill={`url(#${g})`} stroke={dark} strokeWidth={L * 0.008} />
    </g>
    {[0, 1, 2].map((i) => leg(i, false))}
    <g transform={`translate(0 ${BY * L})`}>
    {/* glava, oko, mandibule */}
    <ellipse cx={0.3 * L} cy={-0.255 * L} rx={0.11 * L} ry={0.095 * L} transform={`rotate(12 ${0.3 * L} ${-0.255 * L})`} fill={`url(#${g})`} stroke={dark} strokeWidth={L * 0.008} />
    <ellipse cx={0.315 * L} cy={-0.275 * L} rx={0.028 * L} ry={0.022 * L} fill="#1a0b06" />
    <path d={`M ${0.385 * L} ${-0.215 * L} L ${0.455 * L} ${-0.19 * L} L ${0.4 * L} ${-0.185 * L} Z`} fill={dark} />
    <polyline points={`${sx * L},${sy * L} ${ex * L},${ey * L} ${tx * L},${ty * L}`} fill="none" stroke={base} strokeWidth={L * 0.018} strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={0.06 * L} cy={-0.285 * L} rx={0.05 * L} ry={0.015 * L} fill="rgba(255,220,190,0.18)" />
    </g>
  </g>;
};

// kretanje po horizontalnoj putanji (pod komore): pređeni put sa varijacijom i zastojima; na kraju polako okret (skaliranje X kroz 0)
export const roam = (f: number, seed: string, x0: number, x1: number, speed: number, start: number) => {
  let d = 0; const span = x1 - x0;
  for (let i = 0; i < f; i++) { const n = noise2D(seed + 'v', i * 0.03, 0); d += n < -0.5 ? 0 : speed * (0.7 + 0.4 * n); }
  const lap = (start * 2 * span + d) % (2 * span), back = lap > span, u = back ? 2 * span - lap : lap;
  const edge = Math.min(u, span - u), turn = Math.min(1, edge / (speed * 6));
  return {x: x0 + u, dir: back ? -1 : 1, d, sx: Math.max(0.15, turn)};
};
