// Foto-mrav (bočni pogled) — pravi fotografski isečci Pogonomyrmex radnice/matice (iNaturalist, CC BY / CC0; vidi public/ant/photo/credits.json).
// Telo = 4 foto-sloja (glava, mezozoma, struk, gaster); noge i antene = foto-trake (femur/tibia/tarzus/funikulus) iz iste fotografije,
// rotirane 2-segmentnom IK (koleno uvek gore). Naizmenični tronožac, stopala ZAKLJUČANA na tlu tokom oslonca (faza = pređeni put).
// Drop-in zamena za AntSide: iste props ({d, f, seed, L, queen?}); koordinate: x napred (+), tlo y=0, telo iznad (y<0).
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {noise2D} from '@remotion/noise';
import {ANT_PHOTO_DATA} from './antPhotoData';
export {roam} from './antSide';

type V = [number, number];
const CYCLE = 0.4, DUTY = 0.6, LIFT = 0.045;     // dužina ciklusa (u L), udeo oslonca, visina zamaha (u L)

// ---- učitavanje slika (SVG <image> ne čeka sam; zadržimo render dok se sve ne dekodira) ----
const cache: Record<string, Promise<void>> = {};
const load = (u: string) => cache[u] ?? (cache[u] = new Promise<void>((res) => {
  const i = new Image(); i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).catch(() => undefined).then(() => res()); };
  i.onerror = () => res(); i.src = u;
}));
const useAssets = (urls: string[]) => {
  const key = urls.join('|');
  const [h] = useState(() => delayRender('antPhoto ' + urls.length));
  useEffect(() => {
    let done = false;
    Promise.all(urls.map(load)).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (!done) { done = true; continueRender(h); } })));
    return () => { if (!done) { done = true; continueRender(h); } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
};

// ---- geometrija po vrsti foto-izvora (u px fotografije, okrenuto da gleda desno) ----
type Leg = {hip: V; fem: number; tib: number; tar: number; nx: number; tarA: number; back: boolean; bend: 1 | 2};
type Rig = {
  kind: string; len: number; ox: number; gy: number;
  headRot: number; gasterRot: number;
  legs: Leg[]; farOff: V;
  scape: number; funic: number; scapeA: number; funicA: number;
  legThick: number; shadow: [number, number, number];
  legKind?: string; legFilter?: string; waistRot?: number;
};
const RIGS: Record<string, Rig> = {
  worker: {
    kind: 'worker', len: 1578, ox: 1009, gy: 1060,
    headRot: -34, gasterRot: 6,
    legs: [
      {hip: [1178, 675], fem: 350, tib: 300, tar: 210, nx: 480, tarA: 25, back: false, bend: 1},   // prednja
      {hip: [988, 700], fem: 300, tib: 320, tar: 230, nx: 90, tarA: 35, back: true, bend: 1},      // srednja
      {hip: [820, 645], fem: 470, tib: 430, tar: 280, nx: -640, tarA: 25, back: true, bend: 2},    // zadnja (duga, ispruzena iza gastera)
    ],
    farOff: [26, -14],
    scape: 320, funic: 460, scapeA: -2, funicA: 52,
    legThick: 0.9, shadow: [960, 600, 46],
  },
  // matica: P. occidentalis (krila uklonjena -> dealata), gaster na fotografiji visi pa ga rotiramo nazad; noge = foto-trake radnice
  queen: {
    kind: 'queen', len: 1332, ox: 1110, gy: 1010,
    headRot: -6, gasterRot: 90, waistRot: -12,
    legs: [
      {hip: [1330, 650], fem: 255, tib: 220, tar: 150, nx: 360, tarA: 25, back: false, bend: 1},
      {hip: [1205, 668], fem: 205, tib: 250, tar: 165, nx: 40, tarA: 35, back: true, bend: 1},
      {hip: [1062, 640], fem: 340, tib: 310, tar: 200, nx: -470, tarA: 25, back: true, bend: 2},
    ],
    farOff: [18, -10],
    scape: 200, funic: 290, scapeA: -20, funicA: 55,
    legThick: 0.9 * 0.82, shadow: [1050, 470, 34],
    legKind: 'worker', legFilter: 'brightness(1.08) saturate(0.92) hue-rotate(5deg)',
  },
};

// bend: 1 = koleno ispred linije kuk-zglob (prednja/srednja), 2 = iza (zadnja) — fiksno, da koleno nikad ne "preskoči"
const ik = (h: V, f: V, a: number, b: number, bend: 1 | 2): V => {
  const dx = f[0] - h[0], dy = f[1] - h[1]; let d = Math.hypot(dx, dy); d = Math.min(Math.max(d, Math.abs(a - b) + 1e-3), a + b - 1e-3);
  const base = Math.atan2(dy, dx), ang = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const c1: V = [h[0] + Math.cos(base - ang) * a, h[1] + Math.sin(base - ang) * a], c2: V = [h[0] + Math.cos(base + ang) * a, h[1] + Math.sin(base + ang) * a];
  return bend === 1 ? c1 : c2;
};

export const AntPhoto: React.FC<{d: number; f: number; seed: string; L: number; queen?: boolean; base?: string; dark?: string;
  grade?: number; filter?: string; shadow?: number; debug?: boolean}> =
  ({d, f, seed, L, queen = false, grade = 0, filter, shadow = 1, debug = false}) => {
  const kind = queen && ANT_PHOTO_DATA.queen ? 'queen' : 'worker';
  const R = RIGS[kind] ?? RIGS.worker, M = ANT_PHOTO_DATA[kind] ?? ANT_PHOTO_DATA.worker, P = M.pts as Record<string, V>;
  const tier = L < 300 ? 'lo' : 'hi';
  const lk = R.legKind ?? kind, SM = ANT_PHOTO_DATA[lk];
  const bodyN = ['gaster', 'waist', 'meso', 'head'];
  const url = (n: string) => staticFile(`ant/photo/${bodyN.includes(n) ? kind : lk}/${tier}/${n}.png`);
  const names = [...bodyN, 'femur', 'tibia', 'tibia2', 'tibia3', 'tarsus', 'funic'];
  useAssets(names.map(url));
  const k = L / R.len, uid = `ap${seed.replace(/[^a-z0-9]/gi, '')}`;

  // faza: pređeni put u jedinicama ciklusa
  const ph = d / (CYCLE * L);
  const A = DUTY * CYCLE * R.len;                    // stance pomeraj stopala (px foto)
  const n1 = noise2D(seed + 'a', f * 0.045, 0), n2 = noise2D(seed + 'b', f * 0.06, 3), n3 = noise2D(seed + 'c', f * 0.03, 7);
  const stepW = Math.sin(ph * Math.PI * 4);           // dva tronošca po ciklusu
  const bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 7 + 3.5, sway = stepW * 0.5;
  const strip = (n: string) => SM.layers[n];

  const seg = (n: string, a: V, b: V, th: number, key: string) => {
    const S = strip(n), dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.hypot(dx, dy), deg = Math.atan2(dy, dx) * 180 / Math.PI;
    return <image key={key} href={url(n)} x={-S.ext} y={-S.h / 2} width={S.w} height={S.h} preserveAspectRatio="none"
      transform={`translate(${a[0]} ${a[1]}) rotate(${deg}) scale(${ln / S.len} ${th})`} />;
  };

  // telo (sa bob/sway) — tačke kukova moraju pratiti isti transform
  const bodyT = (p: V): V => {
    const r = sway * Math.PI / 180, cx = R.ox, cy = 600;
    const x = p[0] - cx, y = p[1] - cy;
    return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r) + bob];
  };

  const footShadows: React.ReactNode[] = [];
  const leg = (i: number, far: boolean) => {
    const Lg = R.legs[i];
    const set = (i === 1) !== far ? 0.5 : 0;            // tronožac: bliža prednja+zadnja i dalja srednja zajedno
    const c = (((ph + set + 0.04 * i) % 1) + 1) % 1;
    let rel: number, lift: number, u = 0;
    if (c < DUTY) { rel = A / 2 - (c / DUTY) * A; lift = 0; }
    else { u = (c - DUTY) / (1 - DUTY); const e = u * u * (3 - 2 * u); rel = -A / 2 + e * A; lift = Math.sin(Math.PI * u) * LIFT * R.len; }
    const off: V = far ? R.farOff : [0, 0];
    const hip = bodyT([Lg.hip[0] + off[0], Lg.hip[1] + off[1]]);
    const gy = R.gy + (far ? -10 : 0);
    const claw: V = [Lg.hip[0] + off[0] + Lg.nx + rel, gy - lift];
    const ta = (Lg.tarA + (lift > 0 ? 28 * Math.sin(Math.PI * u) : 0)) * Math.PI / 180;
    const sgn = Lg.back ? -1 : 1;
    const ankle: V = [claw[0] - sgn * Math.cos(ta) * Lg.tar, claw[1] - Math.sin(ta) * Lg.tar];
    const knee = ik(hip, ankle, Lg.fem, Lg.tib, Lg.bend);
    if (!far) footShadows.push(<ellipse key={'fs' + i} cx={claw[0] - sgn * 0.15 * Lg.tar} cy={R.gy} rx={Lg.tar * 0.45} ry={9}
      fill="black" opacity={0.22 * (1 - Math.min(1, lift / 25))} />);
    const th = R.legThick * (far ? 0.92 : 1);
    if (debug) return <polyline key={(far ? 'f' : 'n') + i} points={[hip, knee, ankle, claw].map((p) => p.join(',')).join(' ')} fill="none"
      stroke={['#ff0', '#0ff', '#f0f'][i]} strokeWidth={far ? 6 : 14} opacity={far ? 0.6 : 1} />;
    return <g key={(far ? 'f' : 'n') + i}>
      {seg('tarsus', ankle, claw, th * 0.95, 'ta')}
      {seg(far ? 'tibia2' : 'tibia3', knee, ankle, th, 'ti')}
      {seg('femur', hip, knee, th * (i === 2 ? 0.95 : 0.9), 'fe')}
    </g>;
  };

  // antena (unutar glave): skapus + funikulus, njišu se šumom
  const antenna = (far: boolean) => {
    const b: V = [P.antBase[0] - (far ? 30 : 0), P.antBase[1] - (far ? 22 : 0)];
    const a1 = (R.scapeA + n1 * 10 + (far ? -14 : 0)) * Math.PI / 180;
    const e: V = [b[0] + Math.cos(a1) * R.scape, b[1] + Math.sin(a1) * R.scape];
    const a2 = (R.funicA + (far ? n1 : n2) * 16 + (far ? -12 : 0) - R.headRot * 0.6) * Math.PI / 180;
    const t: V = [e[0] + Math.cos(a2) * R.funic, e[1] + Math.sin(a2) * R.funic];
    return <g key={far ? 'af' : 'an'}>
      {seg('tibia', b, e, 0.42 * R.legThick / 0.9, 'sc')}
      {seg('funic', [e[0] - Math.cos(a2) * 8, e[1] - Math.sin(a2) * 8], t, 0.72 * R.legThick / 0.9, 'fu')}
    </g>;
  };

  const neck = P.neck, waist = P.waist, gp = P.gpivot;
  const L0 = (n: string) => { const l = M.layers[n]; return <image href={url(n)} x={l.x} y={l.y} width={l.w} height={l.h} />; };
  const headA = R.headRot + n3 * 3 + stepW * 0.4;
  const gasterA = R.gasterRot + Math.sin(ph * Math.PI * 4 - 1.2) * 1.4 + n2 * 1.2;
  const waistA = (R.waistRot ?? 0) + Math.sin(ph * Math.PI * 4 - 0.6) * 0.6;
  const gradeF = grade ? `brightness(${1 - 0.22 * grade}) saturate(${1 - 0.15 * grade}) hue-rotate(${-6 * grade}deg)` : '';
  const fl = [gradeF, filter].filter(Boolean).join(' ') || undefined;
  const [sx, sw, sh] = R.shadow;

  return <g transform={`scale(${k}) translate(${-R.ox} ${-R.gy})`}>
    <defs>
      <radialGradient id={uid + 'sh'}><stop offset="0" stopColor="#000" stopOpacity={0.55} /><stop offset="0.55" stopColor="#000" stopOpacity={0.22} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
    </defs>
    {shadow ? <g opacity={shadow}>
      <ellipse cx={sx} cy={R.gy + 4} rx={sw} ry={sh} fill={`url(#${uid}sh)`} />
      {footShadows}
    </g> : null}
    <g style={fl ? {filter: fl} : undefined}>
      <g style={{filter: `${R.legFilter ?? ''} brightness(0.6) saturate(0.85)`}}>{[0, 1, 2].map((i) => leg(i, true))}</g>
      <g transform={`translate(0 ${bob}) rotate(${sway} ${R.ox} 600)`}>
        <g transform={`rotate(${waistA} ${waist[0]} ${waist[1]}) rotate(${gasterA} ${gp[0]} ${gp[1]})`}>{L0('gaster')}</g>
        <g transform={`rotate(${waistA} ${waist[0]} ${waist[1]})`}>{L0('waist')}</g>
        {L0('meso')}
        <g transform={`rotate(${headA} ${neck[0]} ${neck[1]})`}>
          <g style={{filter: `${R.legFilter ?? ''} brightness(0.6)`}}>{antenna(true)}</g>
          {L0('head')}
          <g style={R.legFilter ? {filter: R.legFilter} : undefined}>{antenna(false)}</g>
        </g>
      </g>
      <g style={R.legFilter ? {filter: R.legFilter} : undefined}>{[0, 1, 2].map((i) => leg(i, false))}</g>
    </g>
  </g>;
};
