import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {LightLeak} from '@remotion/light-leaks';
import {fitText} from '@remotion/layout-utils';
import {D, DocBackground, Captions, Word, Mark} from './Sample';

// Dokumentarac: niz "kadrova" (shots) sa apsolutnim frejmovima + karaoke titlovi. Pravila: docs/PLAYBOOK.md
// Ništa ne drhti. Prelazi se smenjuju (slide / zoom / up / fade); unutar kadra "taktovi" (beats) daju blagi zum na
// ključnu reč da se nešto menja najkasnije na ~2.5 s; anotacije (podvlačenje/krug/strelica) crtaju se na reč.
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const img = (s: string) => staticFile(s);

type Shot = {type: string; from: number; to: number; [k: string]: any};
export type DocProps = {fps: number; dur: number; words: Word[]; groups: [number, number][]; shots: Shot[]; robots: {from: number; to: number; say: string; sayAt?: number}[]};

const VarCtx = React.createContext<string>('slide');
const useIO = (from: number, to: number, dist0 = 90) => {
  const f = useCurrentFrame();
  const v = React.useContext(VarCtx);
  const dist = v === 'slide' ? dist0 : 0;
  const i = interpolate(f, [from, from + 14], [0, 1], {...cl, easing: ease});
  const o = interpolate(f, [to - 9, to], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
  return {f, p: (f - from) / Math.max(1, to - from), opacity: i * (1 - o), dx: (1 - i) * dist - o * dist * 1.4, blur: (1 - i) * 8 + o * 8, i};
};

// tekst koji se otkriva liniju po liniju i onda miruje
const Lines: React.FC<{lines: {t: string; c?: string; ulAt?: number; d?: number}[]; at: number; size?: number; align?: 'left' | 'center' | 'right'; weight?: number; typing?: boolean; maxW?: number}> =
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
        const d0 = at + 4 + k * 6 + (l.d ?? 0);   // d = kašnjenje linije (npr. obrt 'OR IS IT?')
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
  const kb = interpolate(f, [s.from, s.to], [1.03, 1.12], cl);
  const pos = s.pos ?? '50% 30%';
  const layout = s.layout ?? 'full';
  if (layout === 'full') {
    return <AbsoluteFill style={{opacity}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <Img src={img(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${kb})`,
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
        <Img src={img(s.src)} style={{width: '100%', height: '100%', objectFit: s.contain ? 'contain' : 'cover', objectPosition: pos, transform: `scale(${s.contain ? 1 : kb})`,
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
  const push = interpolate(f, [s.from, s.to], [1.0, 1.07], cl);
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
  const st = interpolate(f, [s.from + 30, s.from + 40], [0, 1], {...cl, easing: Easing.out(Easing.back(2))});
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
          {(s.rows as [string, string][]).map(([k, v], i) => {
            const q = interpolate(f, [s.from + 10 + i * 7, s.from + 22 + i * 7], [0, 1], {...cl, easing: ease});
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
        <text x={X0 - 18} y={py(v) + 9} textAnchor="end" fontFamily="Montserrat" fontWeight={700} fontSize={26} fill="rgba(244,245,242,0.5)">${v / 1000}K</text></g>)}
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

const MAP: Record<string, React.FC<{s: Shot}>> = {photo: PhotoShot, snap: SnapShot, kinetic: KineticShot, stat: StatShot, quote: QuoteShot, dossier: DossierShot,
  flow: FlowShot, timeline: TimelineShot, grid: GridShot, versus: VersusShot, chapter: ChapterShot, devices: DevicesShot, chart: ChartShot};

// omotač kadra: vrsta prelaza (s.tr), taktovi zuma na ključne reči (s.beats) i anotacije (s.ann)
const ShotWrap: React.FC<{s: Shot; children: React.ReactNode}> = ({s, children}) => {
  const f = useCurrentFrame();
  const tr = s.tr ?? 'slide';
  const i = interpolate(f, [s.from, s.from + 14], [0, 1], {...cl, easing: ease});
  const o = interpolate(f, [s.to - 9, s.to], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
  let sc = 1, ty = 0;
  if (tr === 'zoom') sc *= 1 + (1 - i) * 0.14 - o * 0.08;
  if (tr === 'up') ty = (1 - i) * 90 - o * 90;
  let filt: string | undefined; let gx = 0;
  if (tr === 'glitch') {   // kratko (8 fr) RGB razdvajanje na ulazu, posle potpuno mirno
    const g = interpolate(f, [s.from, s.from + 8], [1, 0], cl);
    if (g > 0) { const k = Math.round(g * 14); filt = `drop-shadow(${k}px 0 0 rgba(255,30,70,0.75)) drop-shadow(${-k}px 0 0 rgba(0,220,255,0.6))`; gx = ((f - s.from) % 2 ? 1 : -1) * k * 0.6; }
  }
  if (s.pull) sc *= interpolate(f, [s.pull, s.pull + 30], [1, 0.86], {...cl, easing: Easing.inOut(Easing.cubic)});
  // taktovi: svaki doda ~3.5% zuma (ease-out 12 frejmova) -> vidljiva, mirna promena
  for (const b of (s.beats as number[] | undefined) ?? []) sc *= 1 + 0.035 * interpolate(f, [b, b + 12], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  return <VarCtx.Provider value={tr}>
    <AbsoluteFill style={{transform: `translate(${gx}px, ${ty}px) scale(${sc})`, transformOrigin: s.origin ?? '50% 45%', filter: filt}}>
      {children}
      <Annotations ann={s.ann} />
    </AbsoluteFill>
  </VarCtx.Provider>;
};

// mali, nenametljiv poziv dole desno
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
      {vis.map((s, i) => { const C = MAP[s.type]; return C ? <ShotWrap key={`${s.from}-${i}`} s={s}><C s={s} /></ShotWrap> : null; })}
      {shots.filter((s) => s.tr === 'leak' && f >= s.from - 12 && f < s.from + 14).map((s, i) =>
        <AbsoluteFill key={`lk${i}`} style={{mixBlendMode: 'screen', opacity: 0.55, pointerEvents: 'none'}}>
          <LightLeak from={s.from - 12} durationInFrames={26} seed={(s.from % 7) + 1} hueShift={s.leakHue ?? 0} /></AbsoluteFill>)}
      {words.length > 0 && <Captions words={words} groups={groups} />}
      <FollowBadge dur={dur} />
    </AbsoluteFill>
  );
};
