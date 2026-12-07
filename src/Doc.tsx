import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {LightLeak} from '@remotion/light-leaks';
import {fitText} from '@remotion/layout-utils';
import {D, DocBackground, Captions, Word, Mark} from './Sample';
import {geoMercator, geoPath, geoInterpolate, geoGraticule10} from 'd3-geo';
import {feature} from 'topojson-client';
import world110 from 'world-atlas/countries-110m.json';
import world50 from 'world-atlas/countries-50m.json';

// Dokumentarac: niz "kadrova" (shots) sa apsolutnim frejmovima + karaoke titlovi. Pravila: docs/PLAYBOOK.md
// Ništa ne drhti. Prelazi se smenjuju (slide / zoom / up / fade); unutar kadra "taktovi" (beats) daju blagi zum na
// ključnu reč da se nešto menja najkasnije na ~2.5 s; anotacije (podvlačenje/krug/strelica) crtaju se na reč.
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const img = (s: string) => staticFile(s);

type Shot = {type: string; from: number; to: number; [k: string]: any};
export type DocProps = {fps: number; dur: number; words: Word[]; groups: [number, number][]; shots: Shot[]; robots: {from: number; to: number; say: string; sayAt?: number}[]};

const VarCtx = React.createContext<string>('slide');
const OutCtx = React.createContext<string | undefined>(undefined);
// "pokrivajući" prelazi: novi kadar prekriva stari (zavesa, krug, guranje, švrk) -> bez pretapanja unutar kadra
const COVER = ['wipe', 'iris', 'push', 'whip'];
const useIO = (from: number, to: number, dist0 = 90) => {
  const f = useCurrentFrame();
  const v = React.useContext(VarCtx);
  const vo = React.useContext(OutCtx);
  const dist = v === 'slide' ? dist0 : 0;
  const i = COVER.includes(v) ? 1 : interpolate(f, [from, from + 14], [0, 1], {...cl, easing: ease});
  const o = vo && COVER.includes(vo) ? 0 : interpolate(f, [to - 9, to], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
  return {f, p: (f - from) / Math.max(1, to - from), opacity: i * (1 - o), dx: (1 - i) * dist - o * dist * 1.4, blur: (1 - i) * 8 + o * 8, i};
};

// tekst koji se otkriva liniju po liniju i onda miruje
const Lines: React.FC<{lines: {t: string; c?: string; ulAt?: number; d?: number; inAt?: number}[]; at: number; size?: number; align?: 'left' | 'center' | 'right'; weight?: number; typing?: boolean; maxW?: number}> =
  ({lines, at, size: size0 = 100, align = 'left', weight = 900, typing = false, maxW}) => {
  const f = useCurrentFrame();
  // najduža linija mora da stane u maxW (bez prelamanja i izlaska iz kadra)
  const size = React.useMemo(() => !maxW ? size0 : Math.min(size0, ...lines.map((l) =>
    fitText({text: l.t, withinWidth: maxW, fontFamily: D.font, fontWeight: weight, letterSpacing: size0 > 70 ? '-2px' : '0px'}).fontSize)), [lines, maxW, size0, weight]);
  if (typing) {   // kucanje: ~1.2 slova po frejmu, kursor treperi samo dok kuca
    let budget = Math.max(0, (f - at - 4) * 1.2);
    return <div style={{fontFamily: D.font, fontWeight: weight, fontSize: size, lineHeight: 1.0, letterSpacing: size > 70 ? -2 : 0, textAlign: align, textShadow: '0 6px 30px rgba(0,0,0,0.6)'}}>
      {lines.map((l, k) => { const n = Math.min(l.t.length, Math.floor(budget)); budget -= l.t.length;
        const typingNow = n > 0 && n < l.t.length;
        return <div key={k} style={{color: l.c === 'red' ? D.red : l.c === 'green' ? D.green : l.c === 'muted' ? D.muted : D.white, minHeight: size}}>
          <span style={{display: 'inline-block'}}>{l.t.slice(0, n)}<span style={{display: 'inline-block', width: 0, overflow: 'visible', opacity: typingNow ? 1 : 0, color: D.green}}>▍</span><span style={{opacity: 0}}>{l.t.slice(n)}</span>
          {l.ulAt !== undefined && l.ulAt !== null && <Underline at={l.ulAt} size={size} />}</span></div>; })}
    </div>;
  }
  return (
    <div style={{fontFamily: D.font, fontWeight: weight, fontSize: size, lineHeight: 1.0, letterSpacing: size > 70 ? -2 : 0, textAlign: align,
      textShadow: '0 6px 30px rgba(0,0,0,0.6)'}}>
      {lines.map((l, k) => {
        const d0 = typeof (l as any).inAt === 'number' ? (l as any).inAt - 3 : at + 4 + k * 6 + (l.d ?? 0);   // inAt = linija se pojavi na izgovorenu reč; d = kašnjenje
        const q = interpolate(f, [d0, d0 + 14], [0, 1], {...cl, easing: ease});
        return <div key={k} style={{color: l.c === 'red' ? D.red : l.c === 'green' ? D.green : l.c === 'muted' ? D.muted : D.white,
          opacity: q, transform: `translateY(${(1 - q) * 34}px)`}}>
          <span style={{display: 'inline-block'}}><span style={{position: 'relative', display: 'inline-block', clipPath: `inset(-20% -5% ${(1 - q) * 100}% -5%)`}}>{l.t}</span>
          {l.ulAt !== undefined && l.ulAt !== null && <Underline at={l.ulAt} size={size} />}</span></div>;
      })}
    </div>
  );
};

// podvlačenje koje se iscrta ispod linije teksta (na izgovorenu reč)
const Underline: React.FC<{at: number; size: number}> = ({at, size}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 12], [0, 1], {...cl, easing: ease});
  return <div style={{height: Math.max(6, size * 0.07), width: `${k * 100}%`, background: D.red, borderRadius: 4, marginTop: size * 0.04}} />;
};

// anotacije preko kadra (koordinate ekrana 1920x1080): krug / podvlačenje / strelica, crtaju se kao potez olovke
const Annotations: React.FC<{ann?: {kind: string; x: number; y: number; w: number; h: number; at: number}[]}> = ({ann}) => {
  const f = useCurrentFrame();
  if (!ann || !ann.length) return null;
  return <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
    {ann.filter((a) => a.at !== null && f >= a.at).map((a, i) => {
      const k = interpolate(f, [a.at, a.at + 14], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
      const st = {fill: 'none', stroke: D.red, strokeWidth: 7, strokeLinecap: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - k,
        filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.6))'};
      if (a.kind === 'circle') {
        const cx = a.x + a.w / 2, cy = a.y + a.h / 2, rx = a.w / 2 + 18, ry = a.h / 2 + 14;
        return <path key={i} d={`M ${cx - rx * 0.2} ${cy - ry} A ${rx} ${ry} 0 1 1 ${cx - rx * 0.32} ${cy - ry * 0.96}`} {...st} />;
      }
      if (a.kind === 'arrow') {
        const x2 = a.x + a.w, y2 = a.y + a.h;
        return <g key={i}><path d={`M ${a.x} ${a.y} Q ${(a.x + x2) / 2 + 40} ${(a.y + y2) / 2 - 40} ${x2} ${y2}`} {...st} />
          {k > 0.9 && <path d={`M ${x2 - 26} ${y2 - 8} L ${x2} ${y2} L ${x2 - 10} ${y2 - 28}`} {...st} strokeDashoffset={0} />}</g>;
      }
      return <path key={i} d={`M ${a.x} ${a.y + a.h + 8} q ${a.w / 2} 10 ${a.w} -4`} {...st} />;
    })}
  </svg>;
};

// ujednačen "grade" za fotografije: hladne senke + blago zrno (preko slike)
const Grade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,70,80,0.18), rgba(10,30,40,0.28))', mixBlendMode: 'soft-light', pointerEvents: 'none'}} />;

const Tag: React.FC<{t?: string; at: number}> = ({t, at}) => {
  const f = useCurrentFrame();
  if (!t) return null;
  const q = interpolate(f, [at + 8, at + 20], [0, 1], cl);
  return <div style={{position: 'absolute', left: 80, top: 56, opacity: q, fontFamily: D.font, fontWeight: 700, fontSize: 20, letterSpacing: 3,
    color: D.muted, display: 'flex', alignItems: 'center', gap: 12}}>
    <span style={{width: 10, height: 10, borderRadius: 5, background: D.red}} />{t.toUpperCase()}</div>;
};

// zamućena pozadina od slike (dubina, bez pomeranja osim sporog zuma)
const BgBlur: React.FC<{src?: string; from: number; to: number; opacity?: number}> = ({src, from, to, opacity = 0.32}) => {
  const {f, opacity: o} = useIO(from, to, 0);
  if (!src) return null;
  const z = interpolate(f, [from, to], [1.12, 1.2], cl);
  return <AbsoluteFill style={{opacity: o * opacity}}>
    <Img src={img(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: 'blur(22px) saturate(0.7)'}} />
  </AbsoluteFill>;
};

const Credit: React.FC<{label?: string; credit?: string}> = ({label, credit}) => (
  <div style={{marginTop: 14, fontFamily: D.font}}>
    {label && <div style={{fontWeight: 800, fontSize: 24, letterSpacing: 3, color: D.white}}>{label}</div>}
    {credit && <div style={{fontWeight: 600, fontSize: 16, color: D.muted, marginTop: 5}}>{credit}</div>}
  </div>
);

const PhotoShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity, dx, blur} = useIO(s.from, s.to);
  const kb = interpolate(f, [s.from, s.to], [1.02, 1.07], cl);
  const pos = s.pos ?? '50% 30%';
  const layout = s.layout ?? 'full';
  // kretanje kamere po fotografiji: in (podrazumevano), out, left, right, up, down
  const mp = interpolate(f, [s.from, s.to], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)});
  const mv = `scale(${1.02 + 0.05 * mp})`;   // samo lagani zoom in (bez panovanja)
  if (layout === 'full') {
    return <AbsoluteFill style={{opacity}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <Img src={img(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: mv,
          filter: `blur(${blur * 0.6}px) saturate(0.82) contrast(1.07)`}} />
        <Grade />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,11,13,0.88) 0%, rgba(10,11,13,0.45) 45%, rgba(10,11,13,0.1) 75%), linear-gradient(0deg, rgba(10,11,13,0.92) 0%, rgba(10,11,13,0) 38%)'}} />
      {s.lines && <div style={{position: 'absolute', left: 110, top: s.textTop ?? 250, width: 1100, transform: `translateX(${dx * 0.6}px)`}}>
        <Lines lines={s.lines} at={s.from} size={s.size ?? 104} maxW={1080} /></div>}
      <div style={{position: 'absolute', right: 60, top: 48, textAlign: 'right', background: 'rgba(10,11,13,0.72)', padding: '10px 16px', borderRadius: 8}}>
        {s.label && <div style={{fontFamily: D.font, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: D.white}}>{s.label}</div>}
        {s.credit && <div style={{fontFamily: D.font, fontWeight: 600, fontSize: 15, color: D.muted, marginTop: 4}}>{s.credit}</div>}
      </div>
    </AbsoluteFill>;
  }
  const side = layout === 'left' ? -1 : layout === 'right' ? 1 : 0;
  const w = side ? (s.w ?? 640) : (s.w ?? 1240), h = side ? (s.h ?? 700) : (s.h ?? 660);
  const left = side === 0 ? 960 - w / 2 : side < 0 ? 150 : 1920 - 150 - w;
  const top = s.top ?? Math.max(50, Math.round((950 - h - 60) / 2));   // centrirano iznad titlova
  return <>
    <BgBlur src={s.src} from={s.from} to={s.to} />
    <div style={{position: 'absolute', left, top, width: w, opacity, transform: `translateX(${dx * (side || 1)}px)`, filter: `blur(${blur}px)`}}>
      <div style={{width: w, height: h, overflow: 'hidden', borderRadius: 10, boxShadow: '0 30px 80px rgba(0,0,0,0.7)', outline: '1px solid rgba(255,255,255,0.12)', background: s.white ? '#fff' : '#111'}}>
        <Img src={img(s.src)} style={{width: '100%', height: '100%', objectFit: s.contain ? 'contain' : 'cover', objectPosition: pos, transform: s.contain ? undefined : mv,
          filter: s.contain ? undefined : 'saturate(0.85) contrast(1.06)'}} />
        {!s.contain && <Grade />}
      </div>
      <Credit label={s.label} credit={s.credit} />
    </div>
    {s.lines && side !== 0 && <div style={{position: 'absolute', top: s.textTop ?? top + h / 2, transform: 'translateY(-50%)', width: 900, opacity,
      ...(side < 0 ? {left: 150 + w + 90} : {right: 150 + w + 90, textAlign: 'right' as const})}}>
      <Lines lines={s.lines} at={s.from} size={s.size ?? 96} align={side < 0 ? 'left' : 'right'} maxW={880} /></div>}
  </>;
};

const SnapShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity, dx, blur} = useIO(s.from, s.to);
  const width = s.width ?? 1440;
  const sc = width / s.iw;
  const hImg = s.ih * sc;
  const marks: Mark[] = s.marks ?? [];
  const total = marks.reduce((a, m) => a + m.w, 0);
  const p = interpolate(f, [s.markFrom, s.markTo], [0, total], {...cl, easing: Easing.inOut(Easing.quad)});
  const push = interpolate(f, [s.from, s.to], [1.0, 1.02], cl);
  const my = marks.length ? (marks[0].y + marks[marks.length - 1].y + marks[marks.length - 1].h) / 2 * sc : hImg / 2;
  const top = Math.max(60, 470 - hImg / 2 - 30);
  let acc = 0;
  return <>
    <BgBlur src={s.bg} from={s.from} to={s.to} />
    <div style={{position: 'absolute', left: 960 - width / 2, top, width, opacity, transform: `translateX(${dx}px) scale(${push})`,
      transformOrigin: `50% ${my + 60}px`, filter: `blur(${blur}px)`}}>
      <div style={{background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,0.75)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 22px', background: '#F1F3F5', borderBottom: '1px solid #E2E4E8',
          fontFamily: D.font, fontWeight: 600, fontSize: 19, color: '#3B3F46'}}>
          <span style={{display: 'flex', gap: 7}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}</span>
          <span style={{marginLeft: 10, padding: '5px 16px', background: '#fff', borderRadius: 8, border: '1px solid #DDE0E4', color: '#5A6069'}}>{s.site}</span>
          <span style={{color: '#9AA0A8'}}>{s.page}</span>
        </div>
        <div style={{position: 'relative', width, height: hImg, maxHeight: 760, overflow: 'hidden'}}>
          <Img src={img(s.src)} style={{width: '100%', height: hImg, display: 'block'}} />
          {marks.map((m, i) => {
            const len = Math.max(0, Math.min(m.w, p - acc)); acc += m.w;
            return <div key={i} style={{position: 'absolute', left: m.x * sc - 4, top: m.y * sc - 1, width: len * sc + (len > 0 ? 8 : 0), height: m.h * sc + 4,
              background: 'rgba(229,52,58,0.55)', borderRadius: 4, mixBlendMode: 'multiply'}} />;
          })}
        </div>
      </div>
    </div>
    <Tag t={s.tag} at={s.from} />
  </>;
};

const KineticShot: React.FC<{s: Shot}> = ({s}) => {
  const {opacity} = useIO(s.from, s.to, 0);
  return <>
    <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.4} />
    <AbsoluteFill style={{opacity, justifyContent: 'center', alignItems: s.align === 'left' ? 'flex-start' : 'center', padding: '0 140px 140px'}}>
      <Lines lines={s.lines} at={s.from} size={s.size ?? 130} align={s.align ?? 'center'} typing={s.typing} maxW={1600} />
      {s.sub && <div style={{marginTop: 28, fontFamily: D.font, fontWeight: 600, fontSize: 30, color: D.muted, textAlign: s.align ?? 'center'}}>{s.sub}</div>}
    </AbsoluteFill>
    <Tag t={s.tag} at={s.from} />
  </>;
};

const StatShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity, dx} = useIO(s.from, s.to, 60);
  const k = interpolate(f, [s.from + 4, s.from + 34], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const v = (s.value * k).toFixed(s.decimals ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return <>
    <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.45} />
    <AbsoluteFill style={{opacity, justifyContent: 'center', alignItems: 'center', paddingBottom: 150, transform: `translateX(${dx}px)`}}>
      {s.over && <div style={{fontFamily: D.font, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: D.muted, marginBottom: 10}}>{s.over}</div>}
      <div style={{fontFamily: D.font, fontWeight: 900, fontSize: s.size ?? 230, lineHeight: 1, letterSpacing: -6, color: s.color === 'red' ? D.red : s.color === 'white' ? D.white : D.green,
        textShadow: '0 10px 50px rgba(0,0,0,0.6)', fontVariantNumeric: 'tabular-nums'}}>{s.prefix ?? ''}{v}{s.suffix ?? ''}</div>
      {s.label && <div style={{marginTop: 18, fontFamily: D.font, fontWeight: 800, fontSize: 44, color: D.white, textAlign: 'center', maxWidth: 1400}}>{s.label}</div>}
      {s.sub && <div style={{marginTop: 12, fontFamily: D.font, fontWeight: 600, fontSize: 24, color: D.muted}}>{s.sub}</div>}
    </AbsoluteFill>
    <Tag t={s.tag} at={s.from} />
  </>;
};

const QuoteShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity, dx, blur} = useIO(s.from, s.to);
  const kb = interpolate(f, [s.from, s.to], [1.0, 1.06], cl);
  const words = (s.text as string).split(' ');
  const n = words.length;
  const rev = interpolate(f, [s.from + 8, s.from + 8 + n * 2.2], [0, n], cl);
  return <>
    <BgBlur src={s.img} from={s.from} to={s.to} opacity={0.25} />
    <div style={s.img ? {position: 'absolute', left: 150, top: 110, opacity, transform: `translateX(${dx}px)`, filter: `blur(${blur}px)`, display: 'flex', gap: 80, alignItems: 'center', width: 1620}
      : {position: 'absolute', left: 260, width: 1400, top: 0, height: 950, opacity, transform: `translateX(${dx}px)`, filter: `blur(${blur}px)`, display: 'flex', alignItems: 'center'}}>
      {s.img && <div style={{flex: '0 0 auto'}}>
        <div style={{width: 470, height: 580, overflow: 'hidden', borderRadius: 10, boxShadow: '0 30px 80px rgba(0,0,0,0.7)', outline: '1px solid rgba(255,255,255,0.12)'}}>
          <Img src={img(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 20%', transform: `scale(${kb})`, filter: 'grayscale(0.25)'}} />
        </div>
        <Credit label={s.who} credit={s.credit} />
      </div>}
      <div style={{flex: 1}}>
        <div style={{fontFamily: 'Georgia, serif', fontSize: 170, lineHeight: 0.6, color: D.red, height: 70}}>“</div>
        <div style={{fontFamily: D.font, fontWeight: 800, fontSize: s.size ?? (s.img ? 62 : 76), lineHeight: 1.18, color: D.white}}>
          {words.map((w, i) => <span key={i} style={{opacity: i < rev ? 1 : 0.12, color: s.hl && (s.hl as string[]).some((h) => w.toLowerCase().includes(h)) ? D.red : undefined}}>{w} </span>)}
        </div>
        {!s.img && s.who && <div style={{marginTop: 34, fontFamily: D.font, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: D.white}}>— {s.who}</div>}
        <div style={{marginTop: s.img ? 30 : 8, fontFamily: D.font, fontWeight: 700, fontSize: 24, letterSpacing: 2, color: D.muted}}>{s.role}</div>
      </div>
    </div>
    <Tag t={s.tag} at={s.from} />
  </>;
};

const DossierShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity, dx, blur} = useIO(s.from, s.to);
  const sa0 = typeof s.stampAt === 'number' ? s.stampAt : s.from + 30;
  const st = interpolate(f, [sa0, sa0 + 10], [0, 1], {...cl, easing: Easing.out(Easing.back(2))});
  return <>
    <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.3} />
    <div style={{position: 'absolute', left: 260, top: 90, width: 1400, height: 700, opacity, transform: `translateX(${dx}px)`, filter: `blur(${blur}px)`,
      background: 'linear-gradient(160deg, #15171B, #0E0F12)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 30px 90px rgba(0,0,0,0.75)', display: 'flex', padding: 50, gap: 56}}>
      <div style={{width: 400, height: 520, borderRadius: 10, background: 'radial-gradient(circle at 50% 38%, #2A2D33 0%, #16181C 70%)', position: 'relative', overflow: 'hidden', flex: '0 0 auto',
        border: '1px solid rgba(255,255,255,0.08)'}}>
        {s.img ? <Img src={img(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <svg viewBox="0 0 400 520" width={400} height={520}>
          <circle cx={200} cy={190} r={92} fill="#0A0B0D" /><path d="M40 520 Q50 330 200 318 Q350 330 360 520 Z" fill="#0A0B0D" />
          <text x={200} y={205} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={84} fill="#2A2D33">?</text></svg>}
        <div style={{position: 'absolute', bottom: 14, left: 0, right: 0, textAlign: 'center', fontFamily: D.font, fontWeight: 700, fontSize: 15, letterSpacing: 2, color: D.muted}}>{s.photoNote ?? ''}</div>
      </div>
      <div style={{flex: 1, fontFamily: D.font}}>
        <div style={{fontWeight: 700, fontSize: 20, letterSpacing: 5, color: D.red}}>{s.kicker ?? 'PROFILE'}</div>
        <div style={{fontWeight: 900, fontSize: 84, color: D.white, letterSpacing: -2, marginTop: 6}}>{s.name}</div>
        <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 18}}>
          {(s.rows as any[]).map((r, i) => {
            const [k, v] = Array.isArray(r) ? r : [r.k, r.v];
            const t0 = !Array.isArray(r) && typeof r.inAt === 'number' ? r.inAt - 4 : s.from + 10 + i * 7;
            const q = interpolate(f, [t0, t0 + 12], [0, 1], {...cl, easing: ease});
            return <div key={i} style={{display: 'flex', gap: 24, opacity: q, transform: `translateX(${(1 - q) * 30}px)`, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 14}}>
              <div style={{width: 210, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: D.muted}}>{k}</div>
              <div style={{flex: 1, fontWeight: 700, fontSize: 32, color: D.white}}>{v}</div></div>;
          })}
        </div>
      </div>
      {s.stamp && <div style={{position: 'absolute', right: 60, bottom: 50, transform: `rotate(-8deg) scale(${2 - st})`, opacity: st, border: `5px solid ${D.red}`, color: D.red,
        fontFamily: D.font, fontWeight: 900, fontSize: 40, letterSpacing: 4, padding: '10px 26px', borderRadius: 8}}>{s.stamp}</div>}
    </div>
  </>;
};

const FlowShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity} = useIO(s.from, s.to, 0);
  const nodes = s.nodes as {t: string; sub?: string; img?: string; c?: string}[];
  const n = nodes.length; const span = s.to - s.from;
  const step = Math.min(40, (span - 30) / Math.max(1, n));
  const W = 1600, gap = W / n;
  return <>
    <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.3} />
    <AbsoluteFill style={{opacity}}>
      {s.title && <div style={{position: 'absolute', top: 110, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 64, color: D.white}}>{s.title}</div>}
      {nodes.map((nd, i) => {
        const q = interpolate(f, [s.from + 6 + i * step, s.from + 20 + i * step], [0, 1], {...cl, easing: ease});
        const a = interpolate(f, [s.from + 14 + i * step, s.from + 6 + (i + 1) * step], [0, 1], cl);
        const cx = 160 + gap * i + gap / 2;
        return <React.Fragment key={i}>
          <div style={{position: 'absolute', left: cx - 190, top: 300, width: 380, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, textAlign: 'center'}}>
            <div style={{width: 300, height: 220, margin: '0 auto', borderRadius: 12, overflow: 'hidden', background: '#16181C', border: `2px solid ${nd.c === 'red' ? D.red : 'rgba(255,255,255,0.15)'}`,
              boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
              {nd.img && <Img src={img(nd.img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
            </div>
            <div style={{marginTop: 20, fontFamily: D.font, fontWeight: 900, fontSize: 40, color: nd.c === 'red' ? D.red : D.white}}>{nd.t}</div>
            {nd.sub && <div style={{marginTop: 6, fontFamily: D.font, fontWeight: 600, fontSize: 22, color: D.muted}}>{nd.sub}</div>}
          </div>
          {i < n - 1 && <div style={{position: 'absolute', left: cx + 160, top: 405, width: (gap - 320) * a, height: 6, background: s.dashed?.includes(i) ? 'transparent' : D.green,
            borderTop: s.dashed?.includes(i) ? `6px dashed ${D.red}` : undefined, borderRadius: 3}} />}
          {i < n - 1 && a > 0.95 && <div style={{position: 'absolute', left: cx + gap - 172, top: 394, width: 0, height: 0, borderTop: '14px solid transparent', borderBottom: '14px solid transparent',
            borderLeft: `20px solid ${s.dashed?.includes(i) ? D.red : D.green}`}} />}
        </React.Fragment>;
      })}
      {s.note && <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 600, fontSize: 26, color: D.muted}}>{s.note}</div>}
    </AbsoluteFill>
    <Tag t={s.tag} at={s.from} />
  </>;
};

const TimelineShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity} = useIO(s.from, s.to, 0);
  const items = s.items as {d: string; t: string; c?: string; at?: number}[];
  const n = items.length; const W = 1560, x0 = 180;
  const line = interpolate(f, [s.from, s.from + 20], [0, 1], {...cl, easing: ease});
  return <AbsoluteFill style={{opacity}}>
    {s.title && <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 60, color: D.white}}>{s.title}</div>}
    <div style={{position: 'absolute', left: x0, top: 470, width: W * line, height: 4, background: 'rgba(255,255,255,0.25)'}} />
    {items.map((it, i) => {
      const at = it.at ?? s.from + 10 + i * ((s.to - s.from - 30) / n);
      const q = interpolate(f, [at, at + 12], [0, 1], {...cl, easing: ease});
      const x = x0 + (W / (n - 1 || 1)) * i;
      const up = i % 2 === 0;
      return <div key={i} style={{position: 'absolute', left: x - 170, top: up ? 250 : 500, width: 340, textAlign: 'center', opacity: q, transform: `translateY(${(1 - q) * (up ? -20 : 20)}px)`}}>
        {!up && <div style={{width: 22, height: 22, borderRadius: 11, background: it.c === 'red' ? D.red : D.green, margin: '-41px auto 20px', boxShadow: '0 0 20px rgba(127,217,154,0.5)'}} />}
        <div style={{fontFamily: D.font, fontWeight: 900, fontSize: 36, color: it.c === 'red' ? D.red : D.green}}>{it.d}</div>
        <div style={{fontFamily: D.font, fontWeight: 700, fontSize: 25, color: D.white, marginTop: 8, lineHeight: 1.25}}>{it.t}</div>
        {up && <div style={{width: 22, height: 22, borderRadius: 11, background: it.c === 'red' ? D.red : D.green, margin: '20px auto 0', boxShadow: '0 0 20px rgba(127,217,154,0.5)'}} />}
      </div>;
    })}
    <Tag t={s.tag} at={s.from} />
  </AbsoluteFill>;
};

const GridShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity} = useIO(s.from, s.to, 0);
  const items = s.items as {img: string; label: string; sub?: string; at?: number}[];
  const n = items.length; const w = Math.min(460, 1600 / n - 40);
  return <>
    <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.25} />
    <AbsoluteFill style={{opacity, justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
      {s.title && <div style={{width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 60, color: D.white, marginBottom: 56}}>{s.title}</div>}
      <div style={{width: '100%', display: 'flex', justifyContent: 'center', gap: 40}}>
        {items.map((it, i) => {
          const at = it.at ?? s.from + 6 + i * 9;
          const q = interpolate(f, [at, at + 14], [0, 1], {...cl, easing: ease});
          return <div key={i} style={{width: w, opacity: q, transform: `translateY(${(1 - q) * 40}px)`}}>
            <div style={{width: w, height: w * 0.75, borderRadius: 10, overflow: 'hidden', background: it.img.includes('logo') || it.img.endsWith('.png') ? '#fff' : '#111', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
              <Img src={img(it.img)} style={{width: '100%', height: '100%', objectFit: it.img.endsWith('.png') ? 'contain' : 'cover'}} />
            </div>
            <div style={{marginTop: 16, fontFamily: D.font, fontWeight: 900, fontSize: 34, color: D.white}}>{it.label}</div>
            {it.sub && <div style={{marginTop: 4, fontFamily: D.font, fontWeight: 600, fontSize: 21, color: D.muted}}>{it.sub}</div>}
          </div>;
        })}
      </div>
    </AbsoluteFill>
    <Tag t={s.tag} at={s.from} />
  </>;
};

const VersusShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity} = useIO(s.from, s.to, 0);
  const side = (d: {head: string; text: string; img?: string; c?: string}, i: number) => {
    const at = s.from + 6 + i * (s.second ? s.second - s.from : 30);
    const q = interpolate(f, [at, at + 14], [0, 1], {...cl, easing: ease});
    return <div style={{width: 760, opacity: q, transform: `translateY(${(1 - q) * 40}px)`, background: 'rgba(20,22,26,0.92)', borderRadius: 14, padding: 44,
      border: `2px solid ${d.c === 'red' ? D.red : 'rgba(127,217,154,0.6)'}`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        {d.img && <Img src={img(d.img)} style={{width: 96, height: 96, borderRadius: 48, objectFit: 'cover', objectPosition: '50% 20%'}} />}
        <div style={{fontFamily: D.font, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: d.c === 'red' ? D.red : D.green}}>{d.head}</div>
      </div>
      <div style={{marginTop: 26, fontFamily: D.font, fontWeight: 800, fontSize: 44, lineHeight: 1.2, color: D.white}}>{d.text}</div>
    </div>;
  };
  return <AbsoluteFill style={{opacity}}>
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
      <div style={{display: 'flex', justifyContent: 'center', gap: 60, alignItems: 'stretch'}}>{side(s.a, 0)}{side(s.b, 1)}</div>
    </AbsoluteFill>
    <Tag t={s.tag} at={s.from} />
  </AbsoluteFill>;
};

const ChapterShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity} = useIO(s.from, s.to, 0);
  const kb = interpolate(f, [s.from, s.to], [1.05, 1.15], cl);
  const bar = interpolate(f, [s.from + 4, s.from + 22], [0, 1], {...cl, easing: ease});
  return <AbsoluteFill style={{opacity}}>
    {s.bg && <AbsoluteFill style={{overflow: 'hidden'}}><Img src={img(s.bg)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 40%', transform: `scale(${kb})`, filter: 'saturate(0.6) brightness(0.45)'}} /></AbsoluteFill>}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(10,11,13,0.2) 0%, rgba(10,11,13,0.85) 75%)'}} />
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
      <div style={{fontFamily: D.font, fontWeight: 700, fontSize: 28, letterSpacing: 10, color: D.green}}>{s.num}</div>
      <div style={{width: 520 * bar, height: 3, background: D.red, margin: '22px 0'}} />
      <Lines lines={[{t: s.title}]} at={s.from} size={110} align="center" maxW={1600} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

const DevicesShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity, dx} = useIO(s.from, s.to);
  const st = interpolate(f, [s.stampAt ?? s.from + 30, (s.stampAt ?? s.from + 30) + 9], [0, 1], {...cl, easing: Easing.out(Easing.back(2))});
  const kb = interpolate(f, [s.from, s.to], [1.0, 1.06], cl);
  return <AbsoluteFill style={{opacity}}>
    <div style={{position: 'absolute', left: 230, top: 120, display: 'flex', gap: 50, transform: `translateX(${dx}px)`}}>
      {(s.imgs as string[]).map((src, i) => <div key={i} style={{width: i === 0 ? 420 : 860, height: 600, borderRadius: 12, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.7)'}}>
        <Img src={img(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`, filter: 'saturate(0.5) brightness(0.8)'}} /></div>)}
    </div>
    {s.stamp && <div style={{position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `rotate(-6deg) scale(${2.2 - st * 1.2})`, opacity: st, border: `7px solid ${D.red}`, color: D.red, background: 'rgba(10,11,13,0.75)',
        fontFamily: D.font, fontWeight: 900, fontSize: 76, letterSpacing: 6, padding: '14px 40px', borderRadius: 10}}>{s.stamp}</div></div>}
    {s.note && <div style={{position: 'absolute', right: 80, top: 60, fontFamily: D.font, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: D.muted}}>{s.note}</div>}
  </AbsoluteFill>;
};


// grafik cene (pravi podaci): linija se iscrtava, tačka sa cenom prati vrh, događaji iskaču na reč (items: {i, t, at})
const ChartShot: React.FC<{s: Shot}> = ({s}) => {
  const {f, opacity} = useIO(s.from, s.to, 0);
  const data = s.data as number[]; const n = data.length;
  const X0 = 230, X1 = 1690, Y0 = 250, Y1 = 760;
  const lo = s.min ?? Math.floor(Math.min(...data) / 10000) * 10000, hi = s.max ?? Math.ceil(Math.max(...data) / 10000) * 10000;
  const px = (i: number) => X0 + (X1 - X0) * i / (n - 1), py = (v: number) => Y1 - (Y1 - Y0) * (v - lo) / (hi - lo);
  const end = s.drawTo ?? s.from + 75;
  const p = interpolate(f, [s.from + 8, end], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const k = p * (n - 1); const ki = Math.floor(k);
  const pts: [number, number][] = [];
  for (let i = 0; i <= ki; i++) pts.push([px(i), py(data[i])]);
  const vk = ki < n - 1 ? data[ki] + (data[ki + 1] - data[ki]) * (k - ki) : data[n - 1];
  if (ki < n - 1) pts.push([px(k), py(vk)]);
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const tip = pts[pts.length - 1];
  const ticks: number[] = []; for (let v = lo; v <= hi; v += s.step ?? 20000) ticks.push(v);
  const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
  return <AbsoluteFill style={{opacity}}>
    {s.title && <div style={{position: 'absolute', top: 92, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 58, color: D.white}}>{s.title}</div>}
    {s.sub && <div style={{position: 'absolute', top: 166, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 600, fontSize: 24, color: D.muted}}>{s.sub}</div>}
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={D.red} stopOpacity={0.35} /><stop offset="1" stopColor={D.red} stopOpacity={0} /></linearGradient>
        <filter id="lg"><feGaussianBlur stdDeviation="7" /></filter></defs>
      {ticks.map((v) => <g key={v}><line x1={X0} x2={X1} y1={py(v)} y2={py(v)} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
        <text x={X0 - 18} y={py(v) + 9} textAnchor="end" fontFamily="Montserrat" fontWeight={700} fontSize={26} fill="rgba(244,245,242,0.5)">{s.tick === 'usd' ? `$${v}` : s.tick === 'k' ? `${(v / 1000).toLocaleString('en-US')}K` : `$${v / 1000}K`}</text></g>)}
      {(s.xt as [number, string][] | undefined)?.map(([i, t]) => <text key={t} x={px(i)} y={Y1 + 46} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={24} fill="rgba(244,245,242,0.5)">{t}</text>)}
      {pts.length > 1 && <path d={`${d} L${tip[0]},${Y1} L${X0},${Y1} Z`} fill="url(#ar)" />}
      {pts.length > 1 && <path d={d} fill="none" stroke={D.red} strokeWidth={14} opacity={0.45} filter="url(#lg)" />}
      {pts.length > 1 && <path d={d} fill="none" stroke={D.red} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />}
      {(s.items as {i: number; t: string; at?: number}[] | undefined)?.map((e, j) => {
        const a = e.at ?? s.from + 20 + j * 20; const q = interpolate(f, [a, a + 12], [0, 1], {...cl, easing: ease});
        if (q <= 0) return null; const x = px(e.i), y = py(data[e.i]);
        return <g key={j} opacity={q}><line x1={x} x2={x} y1={Y0 - 10} y2={Y1} stroke="rgba(244,245,242,0.6)" strokeWidth={3} strokeDasharray="10 10" />
          <circle cx={x} cy={y} r={11} fill={D.white} /></g>;
      })}
      {pts.length > 0 && <circle cx={tip[0]} cy={tip[1]} r={13} fill={D.red} stroke="#fff" strokeWidth={4} />}
    </svg>
    {(s.items as {i: number; t: string; at?: number}[] | undefined)?.map((e, j) => {
      const a = e.at ?? s.from + 20 + j * 20; const q = interpolate(f, [a, a + 12], [0, 1], {...cl, easing: ease});
      if (q <= 0) return null; const x = px(e.i);
      return <div key={j} style={{position: 'absolute', left: Math.min(x - 150, X1 - 300), top: Y0 - 70 - (j % 2) * 0, width: 300, textAlign: 'center', opacity: q,
        transform: `translateY(${(1 - q) * -16}px)`, fontFamily: D.font, fontWeight: 800, fontSize: 24, color: D.white, background: 'rgba(20,22,26,0.92)',
        border: '1px solid rgba(255,255,255,0.18)', borderRadius: 8, padding: '8px 10px'}}>{e.t}</div>;
    })}
    {pts.length > 0 && <div style={{position: 'absolute', left: Math.min(tip[0] + 24, 1880 - 260), top: tip[1] - 34, fontFamily: D.font, fontWeight: 900, fontSize: 44,
      color: '#fff', background: D.red, borderRadius: 8, padding: '2px 14px', fontVariantNumeric: 'tabular-nums', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>{money(vk)}</div>}
    <Tag t={s.tag} at={s.from} />
  </AbsoluteFill>;
};


// =================== NOVI KADROVI (2026-12-05): sadržaj se menja na izgovorene reči (inAt / sayAt = frejm reči) ===================
const isN = (v: any): v is number => typeof v === 'number';
const fitQ = (t: string, base: number) => t.length < 45 ? base : t.length < 80 ? base * 0.86 : t.length < 130 ? base * 0.74 : base * 0.64;
const outBack = Easing.bezier(0.34, 1.56, 0.64, 1);
const snappy = Easing.bezier(0.16, 1, 0.3, 1);

// kartice razgovora: kartica uleti sa svoje strane ~0.2 s pre imena (inAt - 6), prazna (skelet + "kuca..."),
// citat se ispiše reč po reč kad se izgovori "said / rekao" (sayAt). Starija kartica se blago zatamni kad uđe nova.
type Card = {side?: string; img?: string; name: string; role?: string; inAt?: number; sayAt?: number; quote?: string; hl?: string[]; c?: string;
  stamp?: string; stampAt?: number; pos?: string; kicker?: string; plain?: boolean};
const TalkCard: React.FC<{c: Card; x: number; w: number; dim: number; from: number; to: number; single: boolean}> = ({c, x, w, dim, from, to, single}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(from, to, 0);
  const a = isN(c.inAt) ? Math.max(from, c.inAt - 6) : from;
  if (f < a) return null;
  const k = interpolate(f, [a, a + 16], [0, 1], {...cl, easing: snappy});
  const dir = c.side === 'right' ? 1 : -1;
  const acc = c.c === 'red' ? D.red : D.green;
  const words = (c.quote ?? '').split(' ').filter(Boolean);
  const sa = isN(c.sayAt) ? c.sayAt - 2 : a + 24;
  const rev = interpolate(f, [sa, sa + Math.max(8, words.length * 2.0)], [0, words.length], cl);
  const said = f >= sa && words.length > 0;
  const hasQ = words.length > 0;
  const logo = !!c.img && c.img.endsWith('.png');
  const fs = fitQ(c.quote ?? '', single ? 78 : 60);
  const ph = single ? 300 : 230;
  const sk = interpolate(f, [sa - 2, sa + 6], [1, 0], cl);
  const glow = interpolate(f, [sa, sa + 5, sa + 22], [0, 1, 0], cl);
  const st = isN(c.stampAt) ? interpolate(f, [c.stampAt, c.stampAt + 9], [0, 1], {...cl, easing: Easing.out(Easing.back(2))}) : 0;
  const kb = interpolate(f, [a, a + 240], [1.0, 1.08], cl);
  return <div style={{position: 'absolute', left: x, top: 110, width: w, height: 650, opacity: opacity * Math.min(1, k * 1.6),
    transform: `translateX(${dir * (1 - k) * (w * 0.7)}px) rotate(${dir * (1 - k) * 4}deg)`, filter: `brightness(${dim})`}}>
    <div style={{width: '100%', height: '100%', background: 'linear-gradient(165deg, rgba(24,27,32,0.97), rgba(13,14,17,0.97))', borderRadius: 18,
      border: `1px solid rgba(255,255,255,${0.1 + glow * 0.4})`, boxShadow: `0 40px 100px rgba(0,0,0,0.7), 0 0 ${60 * glow}px ${acc}`, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative'}}>
      <div style={{height: 7, background: acc}} />
      <div style={{display: 'flex', gap: 30, padding: '32px 36px 0', alignItems: 'flex-end'}}>
        <div style={{width: logo ? ph * 1.3 : ph * 0.82, height: ph, borderRadius: 12, overflow: 'hidden', flex: '0 0 auto', background: logo ? '#fff' : '#16181C',
          boxShadow: '0 16px 40px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {c.img ? <Img src={img(c.img)} style={logo ? {width: '84%', height: '70%', objectFit: 'contain'} : {width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos ?? '50% 20%', transform: `scale(${kb})`}} />
            : <svg viewBox="0 0 400 520" width="100%" height="100%"><circle cx={200} cy={200} r={92} fill="#0A0B0D" /><path d="M40 520 Q50 330 200 318 Q350 330 360 520 Z" fill="#0A0B0D" />
              <text x={200} y={232} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={96} fill="#2A2D33">?</text></svg>}
        </div>
        <div style={{fontFamily: D.font, paddingBottom: 6, minWidth: 0}}>
          <div style={{fontWeight: 800, fontSize: 20, letterSpacing: 4, color: acc}}>{(c.kicker ?? '').toUpperCase()}</div>
          <div style={{fontWeight: 900, fontSize: single ? 66 : 50, lineHeight: 1.02, color: D.white, letterSpacing: -1, marginTop: 6}}>{c.name}</div>
          {c.role && <div style={{fontWeight: 600, fontSize: single ? 27 : 23, color: D.muted, marginTop: 8, lineHeight: 1.2}}>{c.role}</div>}
          {!said && hasQ && <div style={{display: 'flex', gap: 9, marginTop: 18}}>{[0, 1, 2].map((d) =>
            <span key={d} style={{width: 12, height: 12, borderRadius: 6, background: D.white, opacity: 0.45}} />)}</div>}
        </div>
      </div>
      <div style={{position: 'relative', flex: 1, padding: '26px 38px 30px'}}>
        {hasQ && !c.plain && <div style={{fontFamily: 'Georgia, serif', fontSize: 120, lineHeight: 0.62, height: 46, color: acc, opacity: said ? 1 : 0.35}}>“</div>}
        {hasQ && c.plain && <div style={{width: 70, height: 6, background: acc, opacity: said ? 1 : 0.35, marginTop: 14, marginBottom: 26}} />}
        {hasQ && sk > 0 && <div style={{position: 'absolute', left: 38, right: 38, top: 86, opacity: sk}}>
          {[0.94, 0.8, 0.56].map((wd, q) => <div key={q} style={{height: fs * 0.5, width: `${wd * 100}%`, marginBottom: fs * 0.45, borderRadius: 8,
            background: 'rgba(255,255,255,0.08)'}} />)}
        </div>}
        {said && <div style={{fontFamily: D.font, fontWeight: 800, fontSize: fs, lineHeight: 1.2, color: D.white, marginTop: 6}}>
          {words.map((wd, i) => { const q = Math.max(0, Math.min(1, rev - i));
            return <span key={i} style={{opacity: q, display: 'inline-block', transform: `translateY(${(1 - q) * 14}px)`, marginRight: fs * 0.26,
              color: c.hl && c.hl.some((h) => wd.toLowerCase().includes(h)) ? D.red : undefined}}>{wd}</span>; })}
        </div>}
      </div>
      {c.stamp && st > 0 && <div style={{position: 'absolute', right: 34, bottom: 30, transform: `rotate(-8deg) scale(${2 - st})`, opacity: st, border: `5px solid ${D.red}`, color: D.red,
        background: 'rgba(10,11,13,0.8)', fontFamily: D.font, fontWeight: 900, fontSize: single ? 46 : 36, letterSpacing: 4, padding: '8px 24px', borderRadius: 8}}>{c.stamp}</div>}
    </div>
  </div>;
};

const TalkShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const cards = s.cards as Card[];
  const single = cards.length === 1;
  const app = cards.map((c) => isN(c.inAt) ? Math.max(s.from, c.inAt - 6) : s.from);
  return <>
    <BgBlur src={s.bg ?? cards[0].img} from={s.from} to={s.to} opacity={0.3} />
    {s.title && <div style={{position: 'absolute', top: 44, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: D.muted}}>{s.title}</div>}
    {cards.map((c, i) => {
      const w = single ? 1240 : 820;
      const right = c.side === 'right' || (!c.side && i === 1);
      const x = single ? 340 : right ? 1920 - 110 - w : 110;
      const later = app.slice(i + 1).filter((t) => f >= t);
      const dim = later.length ? interpolate(f, [Math.min(...later), Math.min(...later) + 10], [1, 0.58], cl) : 1;
      return <TalkCard key={i} c={{...c, side: right ? 'right' : 'left'}} x={x} w={w} dim={dim} from={s.from} to={s.to} single={single} />;
    })}
    <Tag t={s.tag} at={s.from} />
  </>;
};

// mapa sveta (prave granice, world-atlas): kamera leti između pogleda na reč, iglice i rute se crtaju na reč
const W110 = (feature(world110 as any, (world110 as any).objects.countries) as any).features as any[];
const W50 = (feature(world50 as any, (world50 as any).objects.countries) as any).features as any[];
type View = {c: [number, number]; z: number; at?: number};
const MapShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const views = s.views as View[];
  let lon = views[0].c[0], lat = views[0].c[1], lz = Math.log(views[0].z);
  views.slice(1).forEach((v) => {
    const t0 = isN(v.at) ? v.at - 4 : s.from;
    const p = interpolate(f, [t0, t0 + 40], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
    lon += (v.c[0] - lon) * p; lat += (v.c[1] - lat) * p; lz += (Math.log(v.z) - lz) * p;
  });
  const z = Math.exp(lz);
  const proj = geoMercator().rotate([-lon, 0]).center([0, lat]).scale(305 * z).translate([960, 450]);
  const path = geoPath(proj);
  const feats = z > 2.5 ? W50 : W110;
  const pins = (s.pins ?? []) as {n: string; ll: [number, number]; inAt?: number; c?: string; sub?: string; img?: string; lx?: number; ly?: number}[];
  const routes = (s.routes ?? []) as {a: number; b: number; inAt?: number; c?: string; dash?: boolean; t?: string; bend?: number}[];
  const hl = (s.hl ?? []) as {n: string; c?: string; inAt?: number}[];
  return <AbsoluteFill style={{opacity}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #10161C 0%, #08090B 80%)'}} />
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <defs><filter id="pinGlow"><feGaussianBlur stdDeviation="6" /></filter></defs>
      <path d={path(geoGraticule10()) ?? ''} fill="none" stroke="rgba(127,217,154,0.06)" strokeWidth={1} />
      {feats.map((ft, i) => <path key={i} d={path(ft) ?? ''} fill="#1C2128" stroke="rgba(244,245,242,0.16)" strokeWidth={1} />)}
      {hl.map((h, i) => {
        const ft = feats.find((x) => x.properties.name === h.n); if (!ft) return null;
        const t = isN(h.inAt) ? h.inAt : s.from + 6;
        const q = interpolate(f, [t, t + 12], [0, 1], cl);
        return <path key={`h${i}`} d={path(ft) ?? ''} fill={h.c === 'green' ? D.green : D.red} fillOpacity={0.42 * q} stroke={h.c === 'green' ? D.green : D.red} strokeOpacity={q} strokeWidth={2} />;
      })}
      {routes.map((r, i) => {
        const A = pins[r.a], B = pins[r.b]; if (!A || !B) return null;
        const t = isN(r.inAt) ? r.inAt : s.from + 20 + i * 30;
        const p = interpolate(f, [t, t + 26], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
        if (p <= 0) return null;
        const gi = geoInterpolate(A.ll, B.ll);
        const dl = ((B.ll[0] - A.ll[0] + 540) % 360) - 180;
        const P = (u: number) => ((r as any).geo ? proj(gi(u)) : proj([A.ll[0] + dl * u, A.ll[1] + (B.ll[1] - A.ll[1]) * u])) as [number, number];
        const p0 = P(0), p1 = P(1); const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const L = Math.hypot(dx, dy) || 1;
        const bend = (r.bend ?? 0.18) * L;
        const pt = (u: number): [number, number] => { const q = P(u); const b = Math.sin(Math.PI * u) * bend; return [q[0] + dy / L * b, q[1] - dx / L * b]; };
        const N = 60; const pts: [number, number][] = []; for (let j = 0; j <= N * p; j++) pts.push(pt(j / N)); pts.push(pt(p));
        const d = pts.map((q, j) => `${j ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
        const col = r.c === 'green' ? D.green : r.c === 'white' ? D.white : D.red; const tip = pts[pts.length - 1];
        const mid = pt(0.5);
        return <g key={`r${i}`}>
          <path d={d} fill="none" stroke={col} strokeWidth={14} opacity={0.35} filter="url(#pinGlow)" />
          <path d={d} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" strokeDasharray={r.dash ? '14 12' : undefined} strokeDashoffset={r.dash ? -(f - t) * 1.5 : undefined} />
          {p < 1 && <circle cx={tip[0]} cy={tip[1]} r={10} fill="#fff" />}
          {r.t && p >= 1 && <g opacity={interpolate(f, [t + 26, t + 34], [0, 1], cl)}>
            <rect x={mid[0] - (r.t.length * 9.5 + 22)} y={mid[1] - 58} width={r.t.length * 19 + 44} height={44} rx={8} fill="rgba(10,11,13,0.9)" stroke={col} strokeWidth={2} />
            <text x={mid[0]} y={mid[1] - 27} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} fill={D.white}>{r.t}</text></g>}
        </g>;
      })}
    </svg>
    {pins.map((pn, i) => {
      const t = isN(pn.inAt) ? pn.inAt - 2 : s.from + 10 + i * 12;
      const q = interpolate(f, [t, t + 10], [0, 1], {...cl, easing: outBack});
      if (f < t) return null;
      const [x, y] = proj(pn.ll) as [number, number];
      const col = pn.c === 'green' ? D.green : pn.c === 'white' ? D.white : D.red;
      const lx = pn.lx ?? 26, ly = pn.ly ?? -34;
      return <React.Fragment key={`p${i}`}>
        <div style={{position: 'absolute', left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 11, background: col, border: '4px solid #fff', transform: `scale(${q})`, boxShadow: '0 4px 16px rgba(0,0,0,0.6)'}} />
        <div style={{position: 'absolute', left: lx >= 0 ? x + lx : undefined, right: lx < 0 ? 1920 - x - lx : undefined, top: y + ly, opacity: Math.min(1, q),
          transform: `translateY(${(1 - Math.min(1, q)) * 10}px)`, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(10,11,13,0.88)', padding: pn.img ? '8px 18px 8px 8px' : '8px 18px',
          borderRadius: 10, borderLeft: `5px solid ${col}`, boxShadow: '0 10px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>
          {pn.img && <Img src={img(pn.img)} style={{width: 64, height: 64, borderRadius: 8, objectFit: 'cover'}} />}
          <div style={{fontFamily: D.font}}><div style={{fontWeight: 900, fontSize: 30, color: D.white}}>{pn.n}</div>
            {pn.sub && <div style={{fontWeight: 600, fontSize: 19, color: D.muted, marginTop: 2}}>{pn.sub}</div>}</div>
        </div>
      </React.Fragment>;
    })}
    {s.title && <div style={{position: 'absolute', left: 80, top: 60, fontFamily: D.font, fontWeight: 900, fontSize: 48, color: D.white, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{s.title}</div>}
    {s.sub && <div style={{position: 'absolute', left: 80, top: 122, fontFamily: D.font, fontWeight: 600, fontSize: 24, color: D.muted}}>{s.sub}</div>}
    <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(0,0,0,0.9)', pointerEvents: 'none'}} />
  </AbsoluteFill>;
};

// kolaž: isečci/fotografije "tresnu" na sto jedan po jedan (na reč), stariji se zatamne
const SLOTS: Record<number, [number, number][]> = {1: [[960, 440]], 2: [[580, 430], [1340, 450]], 3: [[470, 400], [960, 470], [1450, 400]],
  4: [[540, 290], [1380, 300], [580, 600], [1340, 610]], 5: [[420, 290], [960, 270], [1500, 290], [660, 610], [1260, 610]], 6: [[420, 290], [960, 270], [1500, 290], [420, 610], [960, 630], [1500, 610]]};
const CollageShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const items = s.items as {src: string; inAt?: number; label?: string; w?: number; x?: number; y?: number; rot?: number; ar?: number; white?: boolean; pos?: string}[];
  const n = items.length; const slots = SLOTS[Math.min(6, n)] ?? SLOTS[6];
  const ats = items.map((it, i) => { const t = isN(it.inAt) ? it.inAt - 2 : s.from + 4 + i * 14; return i === 0 ? Math.min(t, s.from + 4) : t; });
  return <AbsoluteFill style={{opacity}}>
    <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.25} />
    {s.title && <div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 50, color: D.white, textShadow: '0 4px 20px rgba(0,0,0,0.8)', zIndex: 50}}>{s.title}</div>}
    {items.map((it, i) => {
      const t = ats[i]; if (f < t) return null;
      const q = interpolate(f, [t, t + 10], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
      const sc = interpolate(f, [t, t + 9, t + 14], [1.45, 0.97, 1], cl);
      const newer = ats.slice(i + 1).filter((x) => f >= x);
      const dim = newer.length ? interpolate(f, [Math.min(...newer), Math.min(...newer) + 8], [1, 0.55], cl) : 1;
      const [cx, cy] = [it.x ?? slots[i % slots.length][0], it.y ?? slots[i % slots.length][1]];
      const snap = it.src.endsWith('.png');
      const w = it.w ?? (snap ? (n <= 2 ? 900 : 800) : (n <= 1 ? 1100 : n <= 2 ? 760 : n <= 3 ? 600 : 540));
      const rot = it.rot ?? ((i % 2 ? 1 : -1) * (1.5 + (i * 1.7) % 3));
      const flash = interpolate(f, [t + 6, t + 9, t + 20], [0, 1, 0], cl);
      return <div key={i} style={{position: 'absolute', left: cx - w / 2, top: cy - w * (it.ar ?? 0.6) / 2, width: w, opacity: q, filter: `brightness(${dim})`,
        transform: `rotate(${rot}deg) scale(${sc})`, zIndex: i + 1}}>
        <div style={{width: w, height: w * (it.ar ?? 0.6), overflow: 'hidden', borderRadius: 8, background: it.white || it.src.endsWith('.png') ? '#fff' : '#111',
          boxShadow: `0 30px 70px rgba(0,0,0,0.75), 0 0 0 ${4 * flash}px ${D.red}`, border: '5px solid #F4F5F2'}}>
          <Img src={img(it.src)} style={{width: '100%', height: '100%', objectFit: snap ? 'contain' : 'cover', objectPosition: it.pos ?? (snap ? '50% 0%' : '50% 30%')}} />
        </div>
        {it.label && <div style={{position: 'absolute', left: 14, top: -22, background: D.red, color: '#fff', fontFamily: D.font, fontWeight: 900, fontSize: 22, letterSpacing: 2,
          padding: '6px 14px', borderRadius: 6, boxShadow: '0 6px 18px rgba(0,0,0,0.5)'}}>{it.label}</div>}
      </div>;
    })}
    <Tag t={s.tag} at={s.from} />
  </AbsoluteFill>;
};

// zum na detalj: cela slika/isečak, pa kamera uleti na označeni deo (na reč), ostalo se zatamni, crveni okvir + natpis
const FocusShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const iw = s.iw as number, ih = s.ih as number;
  const steps = s.steps as {inAt?: number; x: number; y: number; w: number; h: number; label?: string}[];
  const fit = Math.min(1500 / iw, 760 / ih);
  let cx = 0.5, cy = 0.5, sc = fit; let cur = -1; let arr = 0;
  steps.forEach((st, i) => {
    const t = isN(st.inAt) ? st.inAt - 3 : s.from + 20 + i * 45;
    const p = interpolate(f, [t, t + 24], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
    const tsc = Math.min(1500 / (st.w * iw), 600 / (st.h * ih), fit * 3.2);
    cx += (st.x + st.w / 2 - cx) * p; cy += (st.y + st.h / 2 - cy) * p; sc = sc * Math.pow(tsc / sc, p);
    if (p > 0) { cur = i; arr = p; }
  });
  const tx = 960 - cx * iw * sc, ty = 450 - cy * ih * sc;
  const st = cur >= 0 ? steps[cur] : null;
  const q = interpolate(arr, [0.75, 1], [0, 1], cl);
  const rx = st ? st.x * iw * sc + tx : 0, ry = st ? st.y * ih * sc + ty : 0, rw = st ? st.w * iw * sc : 0, rh = st ? st.h * ih * sc : 0;
  return <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
    <BgBlur src={s.bg ?? s.src} from={s.from} to={s.to} opacity={0.22} />
    <div style={{position: 'absolute', left: 0, top: 0, width: iw, height: ih, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '0 0',
      boxShadow: '0 40px 120px rgba(0,0,0,0.8)', background: '#fff'}}>
      <Img src={img(s.src)} style={{width: iw, height: ih, display: 'block'}} />
    </div>
    {st && q > 0 && <>
      <div style={{position: 'absolute', left: rx - 14, top: ry - 10, width: rw + 28, height: rh + 20, borderRadius: 10, boxShadow: `0 0 0 3000px rgba(6,7,9,${0.6 * q})`}} />
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={rx - 14} y={ry - 10} width={rw + 28} height={rh + 20} rx={10} fill="none" stroke={D.red} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q} />
      </svg>
      {st.label && <div style={{position: 'absolute', left: Math.max(80, Math.min(rx, 1920 - 900)), top: ry + rh + 28 > 800 ? ry - 84 : ry + rh + 28, opacity: q, background: D.red, color: '#fff',
        fontFamily: D.font, fontWeight: 900, fontSize: 34, padding: '8px 20px', borderRadius: 8, boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{st.label}</div>}
    </>}
    {s.site && <div style={{position: 'absolute', left: 80, top: 50, fontFamily: D.font, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: D.white, background: 'rgba(10,11,13,0.8)', padding: '8px 16px', borderRadius: 8}}>{s.site}</div>}
    <Tag t={s.tag} at={s.from} />
  </AbsoluteFill>;
};

// lista: stavke se redom pojavljuju na reč (ikona iskoči), poslednja je istaknuta; opciono fotografija levo
const ListShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity, dx} = useIO(s.from, s.to);
  const items = s.items as {t: string; inAt?: number; icon?: string; sub?: string}[];
  const ats = items.map((it, i) => { const t = isN(it.inAt) ? it.inAt - 2 : s.from + 8 + i * 20; return i === 0 ? Math.min(t, s.from + 8) : t; });
  const n = items.length; const rowH = n > 5 ? 92 : 112;
  const hasImg = !!s.img;
  const H = (s.title ? 110 : 0) + n * rowH;
  const top = Math.max(60, (880 - H) / 2);
  const lastOn = ats.filter((t) => f >= t).length - 1;
  return <>
    <BgBlur src={s.bg ?? s.img} from={s.from} to={s.to} opacity={0.28} />
    {hasImg && <div style={{position: 'absolute', left: 120, top: 100, width: 600, height: 690, borderRadius: 12, overflow: 'hidden', opacity, transform: `translateX(${-dx}px)`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.7)'}}>
      <Img src={img(s.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 30%', transform: `scale(${interpolate(f, [s.from, s.to], [1.04, 1.14], cl)})`}} />
      <Grade />
    </div>}
    <div style={{position: 'absolute', left: hasImg ? 800 : 330, top, width: hasImg ? 1020 : 1260, opacity, transform: `translateX(${dx}px)`}}>
      {s.title && <div style={{fontFamily: D.font, fontWeight: 900, fontSize: 58, color: D.white, marginBottom: 40, letterSpacing: -1}}>{s.title}</div>}
      {items.map((it, i) => {
        const t = ats[i]; const q = interpolate(f, [t, t + 12], [0, 1], {...cl, easing: snappy});
        const ic = interpolate(f, [t + 2, t + 12], [0, 1], {...cl, easing: outBack});
        const icon = it.icon ?? s.icon ?? 'num';
        const col = icon === 'x' ? D.red : icon === 'check' ? D.green : D.white;
        const active = i === lastOn;
        return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, height: rowH, opacity: q * (active || lastOn < 0 ? 1 : 0.55), transform: `translateX(${(1 - q) * 60}px)`}}>
          <div style={{width: 66, height: 66, borderRadius: 33, flex: '0 0 auto', transform: `scale(${ic})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: icon === 'num' ? 'rgba(244,245,242,0.1)' : col, border: icon === 'num' ? `3px solid ${active ? D.red : 'rgba(244,245,242,0.3)'}` : undefined,
            fontFamily: D.font, fontWeight: 900, fontSize: 32, color: icon === 'num' ? D.white : '#0A0B0D'}}>{icon === 'x' ? '✕' : icon === 'check' ? '✓' : icon === 'dot' ? '' : i + 1}</div>
          <div style={{fontFamily: D.font}}>
            <div style={{fontWeight: 900, fontSize: n > 5 ? 44 : 52, color: D.white, lineHeight: 1.05}}>{it.t}</div>
            {it.sub && <div style={{fontWeight: 600, fontSize: 24, color: D.muted, marginTop: 4}}>{it.sub}</div>}
          </div>
        </div>;
      })}
    </div>
    <Tag t={s.tag} at={s.from} />
  </>;
};

// paneli: ekran podeljen na uske vertikalne fotografije, svaka uleti (gore/dole naizmenično) na reč
const PanelsShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const items = s.items as {img: string; label?: string; sub?: string; inAt?: number; pos?: string; c?: string}[];
  const n = items.length; const w = 1920 / n;
  return <AbsoluteFill style={{opacity}}>
    {items.map((it, i) => {
      const t = i === 0 ? Math.min(isN(it.inAt) ? it.inAt - 3 : s.from, s.from + 2) : isN(it.inAt) ? it.inAt - 3 : s.from + i * 8;
      const q = interpolate(f, [t, t + 16], [0, 1], {...cl, easing: snappy});
      if (f < t) return null;
      const kb = interpolate(f, [t, s.to], [1.02, 1.07], cl);
      return <div key={i} style={{position: 'absolute', left: i * w, top: 0, width: w + 1, height: 1080, overflow: 'hidden',
        clipPath: i % 2 ? `inset(${(1 - q) * 100}% 0 0 0)` : `inset(0 0 ${(1 - q) * 100}% 0)`, borderRight: '4px solid #0A0B0D'}}>
        <Img src={img(it.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: it.pos ?? '50% 35%', transform: `scale(${kb})`, filter: 'saturate(0.85) contrast(1.06)'}} />
        <Grade />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(10,11,13,0.95) 0%, rgba(10,11,13,0.2) 45%, rgba(10,11,13,0) 70%)'}} />
        {it.label && <div style={{position: 'absolute', left: 36, right: 30, bottom: 230, opacity: interpolate(f, [t + 10, t + 20], [0, 1], cl), fontFamily: D.font}}>
          <div style={{width: 60, height: 6, background: it.c === 'green' ? D.green : D.red, marginBottom: 14}} />
          <div style={{fontWeight: 900, fontSize: n > 3 ? 40 : 52, color: D.white, lineHeight: 1.05}}>{it.label}</div>
          {it.sub && <div style={{fontWeight: 600, fontSize: 22, color: D.muted, marginTop: 8}}>{it.sub}</div>}
        </div>}
      </div>;
    })}
    {s.title && <div style={{position: 'absolute', top: 54, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 54, color: D.white, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>{s.title}</div>}
  </AbsoluteFill>;
};

// natpis sa imenom (lower third) preko bilo kog kadra: s.lt = {name, role, inAt}
const LowerThird: React.FC<{lt?: {name: string; role?: string; inAt?: number}; from: number; to: number}> = ({lt, from, to}) => {
  const f = useCurrentFrame();
  if (!lt) return null;
  const t = isN(lt.inAt) ? lt.inAt - 3 : from + 10;
  const bar = interpolate(f, [t, t + 10], [0, 1], {...cl, easing: snappy});
  const tx = interpolate(f, [t + 4, t + 16], [0, 1], {...cl, easing: snappy});
  const out = interpolate(f, [to - 10, to], [1, 0], cl);
  if (f < t) return null;
  return <div style={{position: 'absolute', left: 110, bottom: 210, opacity: out, display: 'flex', alignItems: 'stretch'}}>
    <div style={{width: 10, background: D.red, transform: `scaleY(${bar})`}} />
    <div style={{overflow: 'hidden'}}>
      <div style={{transform: `translateX(${(tx - 1) * 105}%)`, background: 'rgba(10,11,13,0.9)', padding: '14px 26px', fontFamily: D.font}}>
        <div style={{fontWeight: 900, fontSize: 40, color: D.white}}>{lt.name}</div>
        {lt.role && <div style={{fontWeight: 600, fontSize: 22, color: D.muted, marginTop: 4}}>{lt.role}</div>}
      </div>
    </div>
  </div>;
};

// ---- nove animacije 2026-12-05 (lekcije sa YT: MagnatesMedia 3D kamera, ColdFusion mesto/datum, detektivska tabla) ----

// 2.5D dubina: pozadinska fotografija (blago mutna) + isečena osoba (PNG, rembg) ispred; obe se lagano približavaju,
// osoba brže -> paralaksa bez levo-desno pomeranja. s.src, s.cut, s.cutX (centar, px), s.cutH (visina px), s.lines, s.side
const DepthShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const p = interpolate(f, [s.from, s.to], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)});
  const cutX = s.cutX ?? (s.side === 'right' ? 560 : 1360), cutH = s.cutH ?? 1000;
  const fgIn = interpolate(f, [s.from, s.from + 18], [0, 1], {...cl, easing: snappy});
  return <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
    <Img src={img(s.src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 40%',
      transform: `scale(${1.06 + 0.04 * p})`, filter: `blur(${s.bgBlur ?? 3}px) brightness(0.62) saturate(0.85)`}} />
    <Grade />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)'}} />
    {s.cut && <Img src={img(s.cut)} style={{position: 'absolute', bottom: -10, left: cutX, height: cutH, transform: `translateX(-50%) translateY(${(1 - fgIn) * 60}px) scale(${1.0 + 0.1 * p})`,
      transformOrigin: '50% 100%', opacity: fgIn, filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.7)) contrast(1.05)'}} />}
    {s.lines && <div style={{position: 'absolute', left: s.side === 'right' ? 1040 : 110, top: s.textTop ?? 300, width: 780}}>
      <Lines lines={s.lines} at={s.from} size={s.size ?? 96} maxW={780} /></div>}
  </AbsoluteFill>;
};

// članak u 3D: stranica nagnuta u prostoru (perspektiva), pa na izgovorenu reč uleti traka sa citatom, a članak se zamuti
// (kao "rack focus"). s.src (snap .png), s.ar, s.quote, s.quoteAt, s.site, s.cut (opciono osoba levo)
const ArticleShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const qa = isN(s.quoteAt) ? s.quoteAt - 3 : s.from + 30;
  const q = interpolate(f, [qa, qa + 16], [0, 1], {...cl, easing: snappy});
  const tx = interpolate(f, [qa + 6, qa + 30], [0, 1], cl);
  const p = interpolate(f, [s.from, s.to], [0, 1], cl);
  const W = s.cut ? 1040 : 1240, ar = s.ar ?? 0.62;
  const quote = String(s.quote ?? '');
  return <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
    <BgBlur src={s.bg ?? s.src} from={s.from} to={s.to} opacity={0.2} />
    <div style={{position: 'absolute', left: s.cut ? 760 : 340, top: 470 - W * ar / 2, width: W, height: W * ar, perspective: 1800}}>
      <div style={{width: '100%', height: '100%', transform: `rotateY(${-16 + 4 * p}deg) rotateX(5deg) scale(${1.0 + 0.04 * p})`, transformStyle: 'preserve-3d',
        background: '#fff', borderRadius: 6, overflow: 'hidden', boxShadow: '0 50px 120px rgba(0,0,0,0.8)', filter: `blur(${q * 3}px) brightness(${1 - q * 0.3})`}}>
        <Img src={img(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 0%'}} />
      </div>
    </div>
    {s.cut && <Img src={img(s.cut)} style={{position: 'absolute', bottom: 0, left: 380, height: 980, transform: `translateX(-50%) scale(${1 + 0.06 * p})`, transformOrigin: '50% 100%',
      filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.8))'}} />}
    {f >= qa && <div style={{position: 'absolute', left: s.cut ? 700 : 260, right: 160, top: 560, transform: `translateX(${(1 - q) * 120}px)`, opacity: q,
      background: 'rgba(14,38,46,0.96)', borderLeft: `10px solid ${D.red}`, padding: '28px 40px', boxShadow: '0 30px 80px rgba(0,0,0,0.7)'}}>
      <div style={{fontFamily: 'Georgia, "Times New Roman", serif', fontSize: fitQ(quote, 66), lineHeight: 1.2, color: '#F4F1E8',
        clipPath: `inset(0 ${(1 - tx) * 100}% 0 0)`}}>{quote}</div>
    </div>}
    {s.site && <div style={{position: 'absolute', left: 80, top: 50, fontFamily: D.font, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: D.white, background: 'rgba(10,11,13,0.8)', padding: '8px 16px', borderRadius: 8}}>{s.site}</div>}
  </AbsoluteFill>;
};

// detektivska tabla: polaroid fotografije se zakače na tamnu tablu (na reč), crveni konac se iscrta između njih (na reč)
// s.items [{src, label, inAt, x, y, rot}], s.links [{a, b, inAt, label}]
const BOARD: Record<number, [number, number][]> = {2: [[560, 450], [1360, 470]], 3: [[480, 330], [1440, 340], [960, 640]], 4: [[460, 300], [1460, 300], [600, 680], [1320, 680]],
  5: [[440, 290], [960, 250], [1480, 290], [640, 680], [1280, 680]], 6: [[420, 280], [960, 240], [1500, 280], [420, 700], [960, 690], [1500, 700]]};
const BoardShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const items = s.items as {src: string; label?: string; inAt?: number; x?: number; y?: number; rot?: number; w?: number}[];
  const links = (s.links ?? []) as {a: number; b: number; inAt?: number; label?: string}[];
  const n = items.length; const slots = BOARD[Math.max(2, Math.min(6, n))];
  const ats = items.map((it, i) => { const t = isN(it.inAt) ? it.inAt - 2 : s.from + 4 + i * 16; return i === 0 ? Math.min(t, s.from + 4) : t; });
  const pos = items.map((it, i) => [it.x ?? slots[i % slots.length][0], it.y ?? slots[i % slots.length][1]]);
  const W = (i: number) => items[i].w ?? (n <= 3 ? 400 : 330);
  const z = interpolate(f, [s.from, s.to], [1.0, 1.05], cl);
  return <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a2420 0%, #15110f 70%, #0b0908 100%)'}} />
    {s.bg && <BgBlur src={s.bg} from={s.from} to={s.to} opacity={0.12} />}
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, zIndex: 40, overflow: 'visible'}}>
        {links.map((l, i) => {
          const t = isN(l.inAt) ? l.inAt - 2 : s.from + 30 + i * 20;
          if (f < t || f < ats[l.a] || f < ats[l.b]) return null;
          const k = interpolate(f, [t, t + 18], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
          const [x1, y1] = pos[l.a], [x2, y2] = pos[l.b];
          const ya = y1 - W(l.a) * 0.42, yb = y2 - W(l.b) * 0.42;
          const mx = (x1 + x2) / 2, my = (ya + yb) / 2 + 70;
          return <g key={i}>
            <path d={`M ${x1} ${ya} Q ${mx} ${my} ${x2} ${yb}`} fill="none" stroke="#D11F2F" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k}
              style={{filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.6))'}} />
            {l.label && k > 0.95 && <foreignObject x={mx - 220} y={(ya + yb) / 2 + 35 - 20} width={440} height={50}>
              <div style={{display: 'flex', justifyContent: 'center'}}><span style={{background: '#D11F2F', color: '#fff', fontFamily: D.font, fontWeight: 900, fontSize: 24, letterSpacing: 2,
                padding: '6px 14px', borderRadius: 4, opacity: interpolate(f, [t + 16, t + 24], [0, 1], cl)}}>{l.label}</span></div></foreignObject>}
          </g>;
        })}
      </svg>
      {items.map((it, i) => {
        const t = ats[i]; if (f < t) return null;
        const q = interpolate(f, [t, t + 10], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
        const sc = interpolate(f, [t, t + 10], [1.25, 1], {...cl, easing: Easing.out(Easing.cubic)});
        const w = W(i); const [cx, cy] = pos[i];
        const rot = it.rot ?? ((i % 2 ? 1 : -1) * (2 + (i * 1.3) % 3));
        return <div key={i} style={{position: 'absolute', left: cx - w / 2, top: cy - w * 0.5, width: w, opacity: q, transform: `rotate(${rot}deg) scale(${sc})`, zIndex: 10 + i,
          background: '#F2EFE6', padding: '14px 14px 0 14px', boxShadow: `0 ${10 + 30 * (sc - 1) * 4}px ${30 + 60 * (sc - 1) * 4}px rgba(0,0,0,0.7)`}}>
          <div style={{width: w - 28, height: (w - 28) * 0.8, overflow: 'hidden', background: '#ddd'}}>
            <Img src={img(it.src)} style={{width: '100%', height: '100%', objectFit: it.src.endsWith('.png') ? 'contain' : 'cover', objectPosition: '50% 30%', filter: 'saturate(0.8) sepia(0.12)'}} />
          </div>
          <div style={{height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: D.font, fontWeight: 800, fontSize: w > 360 ? 26 : 22, color: '#1d1b18', letterSpacing: 1}}>{it.label ?? ''}</div>
          <div style={{position: 'absolute', left: w / 2 - 13, top: -12, width: 26, height: 26, borderRadius: 13, background: 'radial-gradient(circle at 35% 35%, #ff6b6b, #b3121f 70%)',
            boxShadow: '0 4px 8px rgba(0,0,0,0.6)'}} />
        </div>;
      })}
    </AbsoluteFill>
    {s.title && <div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: D.font, fontWeight: 900, fontSize: 50, color: D.white, textShadow: '0 4px 20px rgba(0,0,0,0.8)', zIndex: 60}}>{s.title}</div>}
  </AbsoluteFill>;
};

// velika godina sa toplim sjajem; broji od fromYear do year, pa podnaslov na reč. s.year, s.fromYear, s.sub, s.subAt, s.bg
const YearShot: React.FC<{s: Shot}> = ({s}) => {
  const f = useCurrentFrame();
  const {opacity} = useIO(s.from, s.to, 0);
  const y0 = s.fromYear ?? s.year, y1 = s.year;
  const k = interpolate(f, [s.from + 2, s.from + 26], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const yr = Math.round(y0 + (y1 - y0) * k);
  const sa = isN(s.subAt) ? s.subAt - 3 : s.from + 30;
  const q = interpolate(f, [sa, sa + 14], [0, 1], {...cl, easing: snappy});
  return <AbsoluteFill style={{opacity, overflow: 'hidden'}}>
    {s.bg && <><Img src={img(s.bg)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos ?? '50% 40%',
      transform: `scale(${interpolate(f, [s.from, s.to], [1.02, 1.07], cl)})`, filter: 'brightness(0.35) saturate(0.6) blur(2px)'}} /><Grade /></>}
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', paddingBottom: 120}}>
      <div style={{fontFamily: D.font, fontWeight: 900, fontSize: 330, letterSpacing: -10, lineHeight: 1, fontVariantNumeric: 'tabular-nums',
        background: 'linear-gradient(180deg, #FFE3A3 0%, #FFA640 45%, #FF5A1F 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        filter: 'drop-shadow(0 0 40px rgba(255,120,40,0.55)) drop-shadow(0 10px 30px rgba(0,0,0,0.8))'}}>{yr}</div>
      {s.sub && <div style={{marginTop: 20, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, fontFamily: D.font, fontWeight: 800, fontSize: 54, color: D.white,
        textShadow: '0 6px 30px rgba(0,0,0,0.9)', textAlign: 'center', maxWidth: 1500}}>{s.sub}</div>}
    </AbsoluteFill>
  </AbsoluteFill>;
};

// mesto i datum (kao ColdFusion): otkucava se gore levo preko bilo kog kadra. s.place = {t, d, inAt}
const PlaceTag: React.FC<{pl?: {t: string; d?: string; inAt?: number}; from: number; to: number; low?: boolean}> = ({pl, from, to, low}) => {
  const f = useCurrentFrame();
  if (!pl) return null;
  const t = isN(pl.inAt) ? pl.inAt - 3 : from + 8;
  if (f < t) return null;
  const full = pl.t.toUpperCase();
  const n = Math.min(full.length, Math.floor((f - t) * 1.6));
  const dq = interpolate(f, [t + full.length / 1.6, t + full.length / 1.6 + 10], [0, 1], cl);
  const out = interpolate(f, [to - 10, to], [1, 0], cl);
  return <div style={{position: 'absolute', left: 80, top: low ? 120 : 56, opacity: out, fontFamily: D.font, zIndex: 80}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: D.white, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>
      <svg width={22} height={28} viewBox="0 0 22 28"><path d="M11 0C5 0 0 5 0 11c0 8 11 17 11 17s11-9 11-17C22 5 17 0 11 0zm0 15a4 4 0 110-8 4 4 0 010 8z" fill={D.red} /></svg>
      <span>{full.slice(0, n)}</span></div>
    {pl.d && <div style={{marginLeft: 34, marginTop: 6, opacity: dq, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: D.muted, textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>{pl.d.toUpperCase()}</div>}
  </div>;
};

const MAP: Record<string, React.FC<{s: Shot}>> = {depth: DepthShot, article: ArticleShot, board: BoardShot, year: YearShot, talk: TalkShot, map: MapShot, collage: CollageShot, focus: FocusShot, list: ListShot, panels: PanelsShot, photo: PhotoShot, snap: SnapShot, kinetic: KineticShot, stat: StatShot, quote: QuoteShot, dossier: DossierShot,
  flow: FlowShot, timeline: TimelineShot, grid: GridShot, versus: VersusShot, chapter: ChapterShot, devices: DevicesShot, chart: ChartShot};

// omotač kadra: vrsta prelaza (s.tr), taktovi zuma na ključne reči (s.beats) i anotacije (s.ann)
const ShotWrap: React.FC<{s: Shot; children: React.ReactNode}> = ({s, children}) => {
  const f = useCurrentFrame();
  const tr = s.tr ?? 'slide';
  const cover = COVER.includes(tr);
  const outCover = !!s.trOut && COVER.includes(s.trOut);
  const i = interpolate(f, [s.from, s.from + 14], [0, 1], {...cl, easing: ease});
  const o = outCover ? 0 : interpolate(f, [s.to - 9, s.to], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
  let sc = 1, ty = 0, tx = 0;
  if (tr === 'zoom') sc *= 1 + (1 - i) * 0.05;
  if (tr === 'up') ty = (1 - i) * 90 - o * 90;
  let filt: string | undefined; let gx = 0; let clip: string | undefined;
  if (tr === 'glitch') {   // kratko (8 fr) RGB razdvajanje na ulazu, posle potpuno mirno
    const g = interpolate(f, [s.from, s.from + 8], [1, 0], cl);
    if (g > 0) { const k = Math.round(g * 14); filt = `drop-shadow(${k}px 0 0 rgba(255,30,70,0.75)) drop-shadow(${-k}px 0 0 rgba(0,220,255,0.6))`; gx = ((f - s.from) % 2 ? 1 : -1) * k * 0.6; }
  }
  // pokrivajući prelazi (novi kadar ima svoju neprozirnu pozadinu i prekriva stari)
  const L = tr === 'whip' ? 10 : 16;
  const ci = interpolate(f, [s.from, s.from + L], [0, 1], {...cl, easing: tr === 'whip' ? Easing.inOut(Easing.cubic) : Easing.bezier(0.65, 0, 0.35, 1)});
  if (tr === 'wipe') clip = `inset(0 ${(1 - ci) * 100}% 0 0)`;
  if (tr === 'iris') clip = `circle(${ci * 80}% at 50% 45%)`;
  if (tr === 'push' || tr === 'whip') tx = (1 - ci) * 1920;
  if (tr === 'whip' && ci < 1) filt = 'url(#whipblur)';
  if (outCover) {
    const Lo = s.trOut === 'whip' ? 10 : 16;
    const co = interpolate(f, [s.to - Lo, s.to], [0, 1], {...cl, easing: s.trOut === 'whip' ? Easing.inOut(Easing.cubic) : Easing.bezier(0.65, 0, 0.35, 1)});
    if (s.trOut === 'push') tx -= co * 1920 * 0.45;
    if (s.trOut === 'whip') { tx -= co * 1920; if (co > 0) filt = 'url(#whipblur)'; }
  }
  if (s.pull) sc *= interpolate(f, [s.pull, s.pull + 30], [1, 0.86], {...cl, easing: Easing.inOut(Easing.cubic)});
  // glatki zum kroz ceo kadar (korisnik 2026-12-05: "taktovi" od 3.5% su izgledali kao seckanje -> više nikad stepenasto).
  const nb = ((s.beats as number[] | undefined) ?? []).length;
  void nb;   // korisnik 2026-12-05: BEZ zuma celog kadra i bez pulsiranja; tekst stoji fiksno, lagani zoom in samo na fotografiji
  return <VarCtx.Provider value={tr}><OutCtx.Provider value={s.trOut}>
    <AbsoluteFill style={{transform: `translate(${gx + tx}px, ${ty}px) scale(${sc})`, transformOrigin: s.origin ?? '50% 45%', filter: filt, clipPath: clip}}>
      {cover && <DocBackground />}
      {children}
      <Annotations ann={s.ann} />
      <LowerThird lt={s.lt} from={s.from} to={s.to} />
      <PlaceTag pl={s.place} from={s.from} to={s.to} low={!!s.tag || !!s.site} />
    </AbsoluteFill>
    {tr === 'wipe' && ci > 0 && ci < 1 && <div style={{position: 'absolute', top: 0, bottom: 0, left: ci * 1920 - 4, width: 8, background: D.red, boxShadow: `0 0 40px 10px ${D.red}`}} />}
  </OutCtx.Provider></VarCtx.Provider>;
};

// mali, nenametljiv poziv dole desno
const SHOW_FOLLOW = false;
const FollowBadge: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const q = interpolate(f, [90, 110, dur - 40, dur - 20], [0, 1, 1, 0], cl);
  return <div style={{position: 'absolute', right: 38, bottom: 30, opacity: q * 0.88, display: 'flex', alignItems: 'center', gap: 9,
    padding: '7px 14px 7px 11px', borderRadius: 20, background: 'rgba(10,11,13,0.55)', border: '1px solid rgba(255,255,255,0.14)',
    fontFamily: D.font, fontWeight: 800, fontSize: 15, letterSpacing: 2, color: D.white}}>
    <span style={{width: 16, height: 16, borderRadius: 8, background: D.red, color: '#fff', fontSize: 14, lineHeight: '16px', textAlign: 'center', fontWeight: 900}}>+</span>
    FOLLOW FOR MORE
  </div>;
};

export const Doc: React.FC<DocProps> = ({words, groups, shots, dur}) => {
  const f = useCurrentFrame();
  const vis = shots.filter((s) => f >= s.from && f <= s.to);
  return (
    <AbsoluteFill>
      <DocBackground />
      <svg width={0} height={0} style={{position: 'absolute'}}><defs><filter id="whipblur" x="-30%" y="0" width="160%" height="100%"><feGaussianBlur stdDeviation="70 0" /></filter></defs></svg>
      {vis.map((s, i) => { const C = MAP[s.type]; return C ? <ShotWrap key={`${s.from}-${i}`} s={s}><C s={s} /></ShotWrap> : null; })}
      {shots.filter((s) => s.tr === 'leak' && f >= s.from - 12 && f < s.from + 14).map((s, i) =>
        <AbsoluteFill key={`lk${i}`} style={{mixBlendMode: 'screen', opacity: 0.55, pointerEvents: 'none'}}>
          <LightLeak from={s.from - 12} durationInFrames={26} seed={(s.from % 7) + 1} hueShift={s.leakHue ?? 0} /></AbsoluteFill>)}
      {words.length > 0 && <Captions words={words} groups={groups} />}
      {/* korisnik 2026-12-06: bez "FOLLOW FOR MORE" — YouTube watermark (TECHLEAK logo) ide preko celog videa */}
      {SHOW_FOLLOW && <FollowBadge dur={dur} />}
    </AbsoluteFill>
  );
};
