import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';

// Dokumentarni stil: crna / bela / prigušeno zelena / crveni akcenti. Ništa ne drhti: animacije su ulazi bez trzanja,
// posle toga samo spor "Ken Burns" zum.
// pravi Montserrat sa svim debljinama (sistemski nema 800/900 pa su naslovi bili tanji)
const MONT = '"Montserrat"'; // lokalni font (@fontsource), bez interneta
export const D = {bg: '#0A0B0D', white: '#F4F5F2', muted: 'rgba(244,245,242,0.55)', green: '#7FD99A', red: '#E5484D', font: `${MONT}, sans-serif`};
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

export type Word = {w: string; s: number; e: number};
export type Mark = {x: number; y: number; w: number; h: number};

export const DocBackground: React.FC = () => (
  <AbsoluteFill style={{background: D.bg}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 35%, rgba(127,217,154,0.07) 0%, transparent 55%), radial-gradient(ellipse at 80% 80%, rgba(229,72,77,0.05) 0%, transparent 50%)'}} />
    <Img src={staticFile('grain.png')} style={{position: 'absolute', width: '100%', height: '100%', opacity: 0.05, mixBlendMode: 'overlay'}} />
    <AbsoluteFill style={{boxShadow: 'inset 0 0 260px rgba(0,0,0,0.85)'}} />
  </AbsoluteFill>
);

// ulaz/izlaz bez odskakanja
const useInOut = (from: number, to: number, dist = 120) => {
  const f = useCurrentFrame();
  const i = interpolate(f, [from, from + 16], [0, 1], {...cl, easing: ease});
  const o = interpolate(f, [to - 10, to], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
  return {f, visible: f >= from && f <= to, opacity: i * (1 - o), x: (1 - i) * dist - o * dist * 1.6, blur: (1 - i) * 8 + o * 10};
};

// Prava fotografija (sa izvorom)
export const PhotoCard: React.FC<{src: string; from: number; to: number; w: number; h: number; label: string; credit: string; x?: number; y?: number}> =
  ({src, from, to, w, h, label, credit, x = 0, y = 0}) => {
  const {f, visible, opacity, x: dx, blur} = useInOut(from, to);
  if (!visible) return null;
  const kb = interpolate(f, [from, to], [1.0, 1.08], cl);
  return (
    <div style={{position: 'absolute', left: 960 - w / 2 + x, top: 500 - h / 2 + y, width: w, opacity, transform: `translateX(${dx}px)`, filter: `blur(${blur}px)`}}>
      <div style={{width: w, height: h, overflow: 'hidden', borderRadius: 10, boxShadow: '0 30px 80px rgba(0,0,0,0.7)', outline: '1px solid rgba(255,255,255,0.12)'}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', transform: `scale(${kb})`}} />
      </div>
      <div style={{marginTop: 16, fontFamily: D.font}}>
        <div style={{fontWeight: 800, fontSize: 24, letterSpacing: 3, color: D.white}}>{label}</div>
        <div style={{fontWeight: 600, fontSize: 17, color: D.muted, marginTop: 6}}>{credit}</div>
      </div>
    </div>
  );
};

// Isečak prave web stranice + crveni marker koji prelazi frazu dok se izgovara
export const SnapCard: React.FC<{src: string; iw: number; ih: number; marks: Mark[]; from: number; to: number; markFrom: number; markTo: number;
  site: string; page: string; width?: number; y?: number}> = ({src, iw, ih, marks, from, to, markFrom, markTo, site, page, width = 1500, y = 0}) => {
  const {f, visible, opacity, x: dx, blur} = useInOut(from, to);
  if (!visible) return null;
  const s = width / iw;
  const push = interpolate(f, [from, to], [1.0, 1.1], cl);
  const mx = marks.length ? (marks[marks.length - 1].x + marks[marks.length - 1].w / 2) * s : width / 2;
  const my = marks.length ? (marks[0].y + 40) * s : 0;
  const total = marks.reduce((a, m) => a + m.w, 0);
  const p = interpolate(f, [markFrom, markTo], [0, total], {...cl, easing: Easing.inOut(Easing.quad)});
  let acc = 0;
  return (
    <div style={{position: 'absolute', left: 960 - width / 2, top: 470 - (ih * s) / 2 - 40 + y, width, opacity,
      transform: `translateX(${dx}px) scale(${push})`, transformOrigin: `${mx}px ${my + 60}px`, filter: `blur(${blur}px)`}}>
      <div style={{background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,0.75)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', background: '#F3F4F6', borderBottom: '1px solid #E2E4E8',
          fontFamily: D.font, fontWeight: 600, fontSize: 20, color: '#3B3F46'}}>
          <span style={{width: 30, height: 30, borderRadius: 15, background: '#fff', border: '1px solid #C9CDD3', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 18, color: '#202122'}}>W</span>
          {site} <span style={{color: '#9AA0A8'}}>›</span> {page}
        </div>
        <div style={{position: 'relative', width, height: ih * s}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%'}} />
          {marks.map((m, i) => {
            const len = Math.max(0, Math.min(m.w, p - acc)); acc += m.w;
            return <div key={i} style={{position: 'absolute', left: m.x * s - 4, top: m.y * s - 2, width: len * s + (len > 0 ? 8 : 0), height: m.h * s + 6,
              background: 'rgba(229,52,58,0.6)', borderRadius: 4, mixBlendMode: 'multiply'}} />;
          })}
        </div>
      </div>
    </div>
  );
};

// Veliki kinetički naslov (ulazi jednom, pa miruje)
export const Kinetic: React.FC<{at: number; to: number; lines: {t: string; c?: string}[]; x: number; y: number; size?: number}> = ({at, to, lines, x, y, size = 118}) => {
  const f = useCurrentFrame();
  if (f < at || f > to) return null;
  const o = interpolate(f, [to - 10, to], [1, 0], cl);
  return (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: D.font, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3, opacity: o}}>
      {lines.map((l, i) => {
        const k = interpolate(f, [at + i * 5, at + i * 5 + 14], [0, 1], {...cl, easing: ease});
        return <div key={i} style={{color: l.c ?? D.white, opacity: k, transform: `translateY(${(1 - k) * 40}px)`, clipPath: `inset(0 0 ${(1 - k) * 100}% 0)`}}>{l.t}</div>;
      })}
    </div>
  );
};

// Titlovi: izgovorena reč menja boju (karaoke), grupisano po rečenicama
export const Captions: React.FC<{words: Word[]; groups: [number, number][]; right?: number}> = ({words, groups, right = 120}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  let g = groups[0];
  for (const gr of groups) if (t >= words[gr[0]].s - 0.15) g = gr;
  const end = words[g[1]].e;
  if (t > end + 1.2) return null;
  const gi = interpolate(t, [words[g[0]].s - 0.15, words[g[0]].s], [0, 1], cl);
  return (
    <div style={{position: 'absolute', left: 120, right, bottom: 86, textAlign: 'center', fontFamily: D.font, fontWeight: 800, fontSize: 56,
      letterSpacing: 0.5, lineHeight: 1.25, opacity: gi, textShadow: '0 4px 22px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.8)'}}>
      {words.slice(g[0], g[1] + 1).map((w, i) => {
        const active = t >= w.s && t < w.e + 0.04;
        const done = t >= w.e + 0.04;
        const a = spring({frame: Math.round((t - w.s) * fps), fps, config: {damping: 30, stiffness: 300}});
        return <span key={i} style={{display: 'inline-block', margin: '0 9px', color: active ? D.green : done ? D.white : D.muted,
          transform: `scale(${active ? 1 + 0.06 * a : 1})`}}>{w.w.toUpperCase()}</span>;
      })}
    </div>
  );
};

export const Sample: React.FC<{words: Word[]; snap: {w: number; h: number; marks: Mark[]}}> = ({words, snap}) => {
  const {fps} = useVideoConfig();
  const fr = (s: number) => Math.round(s * fps);
  const W = (i: number) => words[i];
  const cut = fr(W(8).s - 0.25);
  return (
    <AbsoluteFill>
      <DocBackground />
      <PhotoCard src="img/jensen.jpg" from={0} to={cut} w={640} h={720} x={-330} y={-30} label="JENSEN HUANG · CEO, NVIDIA" credit="Photo: Wikimedia Commons" />
      <Kinetic at={fr(W(6).s)} to={cut} x={1010} y={300} lines={[{t: "NVIDIA'S"}, {t: 'SECRETS?', c: D.red}]} size={132} />
      <SnapCard src="img/wiki_smuggling.png" iw={snap.w} ih={snap.h} marks={snap.marks} from={cut - 4} to={fr(W(words.length - 1).e + 1.6)}
        markFrom={fr(W(11).s)} markTo={fr(W(words.length - 1).e)} site="Wikipedia" page="Nvidia" width={1560} />
      <Captions words={words} groups={[[0, 7], [8, words.length - 1]]} />
    </AbsoluteFill>
  );
};
