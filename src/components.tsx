import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, KIND, colorOf} from './brand';
import {clamp, prog, useEnter} from './anim';
import {El} from './types';
import * as TI from '@tabler/icons-react';

const iconOf = (name: string) => (TI as any)['Icon' + String(name).split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('')] ?? (TI as any).IconPoint;

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Tekst sa markerom koji "prevuče" preko zadatih fraza.
export const HL: React.FC<{text: string; hl?: string | string[]; p: number; color?: string}> = ({text, hl, p, color = C.marker}) => {
  const list = (Array.isArray(hl) ? hl : hl ? [hl] : []).filter(Boolean);
  if (!list.length) return <>{text}</>;
  const parts = text.split(new RegExp('(' + list.map(esc).join('|') + ')', 'gi'));
  return (
    <>
      {parts.map((s, i) =>
        list.some((h) => h.toLowerCase() === s.toLowerCase()) ? (
          <span key={i} style={{backgroundImage: `linear-gradient(${color}, ${color})`, backgroundRepeat: 'no-repeat',
            backgroundSize: `${p * 100}% 78%`, backgroundPosition: '0 70%', boxDecorationBreak: 'clone',
            WebkitBoxDecorationBreak: 'clone', padding: '0 4px', margin: '0 -4px'}}>{s}</span>
        ) : <span key={i}>{s}</span>)}
    </>
  );
};

const paperCard: React.CSSProperties = {background: C.paper, color: C.paperInk, borderRadius: 14,
  boxShadow: '12px 12px 0 rgba(0,0,0,0.45)'};
const panel: React.CSSProperties = {background: C.panel, border: `2px solid ${C.line}`, borderRadius: 18,
  boxShadow: '0 24px 60px rgba(0,0,0,0.35)'};
const monoLabel = (color = C.muted, size = 20): React.CSSProperties => ({fontFamily: F.mono, fontWeight: 600, fontSize: size,
  letterSpacing: 3, textTransform: 'uppercase', color});

const useHL = (el: El) => prog(useCurrentFrame() - (el.hlAt ?? el.at + 14), 12);

// Naslov vesti (krem papir)
export const Headline: React.FC<{el: El}> = ({el}) => {
  const p = useHL(el);
  return (
    <div style={{...paperCard, width: el.w ?? 780, padding: '24px 34px 32px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
        <span style={{...monoLabel(C.paper, 18), background: C.paperInk, padding: '4px 10px', borderRadius: 4}}>{el.source}</span>
        <span style={monoLabel(C.paperMuted, 18)}>{el.date}</span>
      </div>
      <div style={{fontFamily: F.head, fontWeight: 700, fontSize: el.size ?? 48, lineHeight: 1.12, letterSpacing: -0.5}}>
        <HL text={el.text} hl={el.hl} p={p} />
      </div>
    </div>
  );
};

// Citat / isečak iz dokumenta
export const Quote: React.FC<{el: El}> = ({el}) => {
  const p = useHL(el);
  return (
    <div style={{...paperCard, width: el.w ?? 880, padding: '26px 40px 30px'}}>
      <div style={{...monoLabel(C.paperMuted, 18), marginBottom: 14}}>{el.label ?? 'ON THE RECORD'}</div>
      <div style={{fontFamily: F.serif, fontSize: el.size ?? 42, lineHeight: 1.3}}>
        <span style={{color: C.orange, fontWeight: 600}}>“</span>
        <HL text={el.text} hl={el.hl} p={p} />
        <span style={{color: C.orange, fontWeight: 600}}>”</span>
      </div>
      {el.source && <div style={{...monoLabel(C.paperMuted, 17), marginTop: 18, letterSpacing: 2}}>— {el.source}</div>}
    </div>
  );
};

// Tamna kartica sa beleškom / definicijom
export const Note: React.FC<{el: El}> = ({el}) => {
  const c = colorOf(el.c ?? 'orange');
  return (
    <div style={{...panel, width: el.w ?? 760, padding: '26px 34px', borderLeft: `8px solid ${c}`}}>
      {el.label && <div style={{...monoLabel(c, 19), marginBottom: 12}}>{el.label}</div>}
      <div style={{fontFamily: F.head, fontWeight: 500, fontSize: el.size ?? 38, lineHeight: 1.22, color: C.white}}>{el.text}</div>
    </div>
  );
};

// Pečat VERIFIED / REPORTED / UNPROVEN koji "lupi" preko kartice
export const Stamp: React.FC<{el: El; abs?: boolean}> = ({el, abs = true}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const l = f - el.at;
  const k = KIND[el.kind] ?? {c: colorOf(el.c), label: el.text ?? ''};
  const s = spring({frame: l, fps, config: {damping: 13, stiffness: 260}});
  const sc = interpolate(s, [0, 1], [2.3, 1]);
  return (
    <div style={{position: abs ? 'absolute' : 'relative', top: abs ? -34 : undefined, right: abs ? -46 : undefined,
      opacity: l < 0 ? 0 : interpolate(l, [0, 3], [0, 1], clamp), transform: `rotate(${el.rot ?? -9}deg) scale(${sc})`,
      border: `6px solid ${k.c}`, color: k.c, background: 'rgba(15,18,22,0.92)', borderRadius: 10, padding: '8px 22px',
      boxShadow: `inset 0 0 0 4px rgba(15,18,22,1), inset 0 0 0 6px ${k.c}`, fontFamily: F.head, fontWeight: 700,
      fontSize: el.size ?? 40, letterSpacing: 5, whiteSpace: 'nowrap', zIndex: 5}}>
      {el.text ?? k.label}
    </div>
  );
};

// Vremenska linija
export const Timeline: React.FC<{el: El}> = ({el}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const items = el.items ?? []; const n = items.length; const W = el.w ?? 1400;
  const xs = items.map((_, i) => (n === 1 ? W / 2 : (i * W) / (n - 1)));
  const at = items.map((it, i) => it.at ?? el.at + i * 10);
  let lineX = 0;
  at.forEach((a, i) => { const p = prog(f - a, 14); if (p > 0 && i > 0) lineX = xs[i - 1] + (xs[i] - xs[i - 1]) * p; });
  const last = at.reduce((acc, a, i) => (f >= a ? i : acc), -1);
  return (
    <div style={{...panel, padding: '40px 90px 46px'}}>
      {el.title && <div style={{...monoLabel(C.muted, 20), marginBottom: 30}}>{el.title}</div>}
      <div style={{position: 'relative', width: W, height: 190}}>
        <div style={{position: 'absolute', left: 0, top: 70, width: W, height: 4, background: C.line, borderRadius: 2}} />
        <div style={{position: 'absolute', left: 0, top: 70, width: lineX, height: 4, background: C.orange, borderRadius: 2}} />
        {items.map((it, i) => {
          const l = f - at[i]; const s = spring({frame: l, fps, config: {damping: 12, stiffness: 200}});
          const on = l >= 0; const cur = i === last; const col = colorOf(it.c ?? (cur ? 'orange' : 'white'));
          const pulse = cur ? 1 + 0.35 * ((f % 40) / 40) : 1;
          return (
            <div key={i} style={{position: 'absolute', left: xs[i], top: 0, transform: 'translateX(-50%)', textAlign: 'center',
              width: Math.min(360, W / Math.max(1, n - 1) - 16), opacity: on ? 1 : 0.0}}>
              <div style={{...monoLabel(cur ? C.orange : C.muted, 20), height: 40, opacity: s}}>{it.date}</div>
              <div style={{position: 'relative', height: 64}}>
                {cur && <div style={{position: 'absolute', left: '50%', top: 32, width: 30, height: 30, marginLeft: -15, marginTop: -15,
                  borderRadius: 15, border: `2px solid ${C.orange}`, transform: `scale(${pulse})`, opacity: 2 - pulse * 1.4}} />}
                <div style={{position: 'absolute', left: '50%', top: 32, width: 22, height: 22, marginLeft: -11, marginTop: -11,
                  borderRadius: 11, background: col, transform: `scale(${s})`, boxShadow: `0 0 0 6px ${C.panel}`}} />
              </div>
              <div style={{fontFamily: F.head, fontWeight: 500, fontSize: 27, lineHeight: 1.18, color: C.white,
                opacity: s, transform: `translateY(${(1 - s) * 12}px)`}}>{it.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const fmt = (v: number, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});

// Horizontalni grafikon
export const Bars: React.FC<{el: El}> = ({el}) => {
  const f = useCurrentFrame(); const items = el.items ?? [];
  const max = el.max ?? Math.max(...items.map((i) => Math.abs(i.v)));
  const BW = el.w ?? 760;
  return (
    <div style={{...panel, padding: '34px 50px 40px'}}>
      {el.title && <div style={{...monoLabel(C.muted, 20), marginBottom: 26}}>{el.title}</div>}
      {items.map((it, i) => {
        const a = it.at ?? el.at + 4 + i * 7; const p = prog(f - a, 22); const col = colorOf(it.c ?? (i === 0 ? 'orange' : 'teal'));
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', marginBottom: i < items.length - 1 ? 22 : 0, opacity: interpolate(f - a, [0, 5], [0, 1], clamp)}}>
            <div style={{width: el.lw ?? 300, paddingRight: 24}}>
              <div style={{fontFamily: F.head, fontWeight: 700, fontSize: 30, color: C.white}}>{it.label}</div>
              {it.sub && <div style={{...monoLabel(C.muted, 16), letterSpacing: 1.5, marginTop: 2}}>{it.sub}</div>}
            </div>
            <div style={{width: BW, height: 44, background: C.panel2, borderRadius: 8, position: 'relative'}}>
              <div style={{width: (BW * Math.abs(it.v) / max) * p, height: 44, background: col, borderRadius: 8}} />
            </div>
            <div style={{width: 210, paddingLeft: 22, fontFamily: F.head, fontWeight: 700, fontSize: 34, color: col}}>
              {el.prefix ?? ''}{fmt(it.v * p, el.decimals ?? 0)}{el.unit ?? ''}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Velika brojka sa brojanjem
export const Stat: React.FC<{el: El}> = ({el}) => {
  const l = useCurrentFrame() - el.at; const p = prog(l, el.len ?? 28);
  const from = el.from ?? 0; const v = from + (el.num - from) * p; const col = colorOf(el.c ?? 'orange');
  return (
    <div style={{textAlign: 'center'}}>
      <div style={{fontFamily: F.head, fontWeight: 700, fontSize: el.size ?? 210, lineHeight: 1, color: col, letterSpacing: -4}}>
        {el.prefix ?? ''}{fmt(v, el.decimals ?? 0)}{el.suffix ?? ''}
      </div>
      <div style={{height: 6, width: 220 * p, background: col, margin: '22px auto 20px', borderRadius: 3}} />
      {el.caption && <div style={{...monoLabel(C.white, 30), maxWidth: 1100, lineHeight: 1.35}}>{el.caption}</div>}
    </div>
  );
};

// Čeklista sa ✓ / ✗
export const Checklist: React.FC<{el: El}> = ({el}) => {
  const f = useCurrentFrame(); const items = el.items ?? [];
  return (
    <div style={{...panel, width: el.w ?? 780, padding: '32px 42px'}}>
      {el.title && <div style={{...monoLabel(C.muted, 20), marginBottom: 22}}>{el.title}</div>}
      {items.map((it, i) => {
        const a = it.at ?? el.at + 8 + i * 12; const p = prog(f - a, 10); const ok = it.ok;
        const col = ok === true ? C.teal : ok === false ? C.red : C.amber;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '12px 0',
            borderTop: i ? `1px solid ${C.line}` : 'none'}}>
            <svg width={46} height={46} viewBox="0 0 46 46">
              <rect x={2} y={2} width={42} height={42} rx={8} fill="none" stroke={p > 0 ? col : C.line} strokeWidth={3} />
              {ok === false
                ? <path d="M13 13 L33 33 M33 13 L13 33" stroke={col} strokeWidth={5} strokeLinecap="round" strokeDasharray={60} strokeDashoffset={60 * (1 - p)} />
                : <path d="M11 24 L20 33 L35 14" fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - p)} />}
            </svg>
            <div style={{flex: 1, fontFamily: F.head, fontWeight: 500, fontSize: 32, color: C.white}}>{it.text}</div>
            <div style={{...monoLabel(col, 20), opacity: p}}>{it.tag ?? (ok === true ? 'YES' : ok === false ? 'NO' : '?')}</div>
          </div>
        );
      })}
    </div>
  );
};

// Veliki kinetički naslov
export const Title: React.FC<{el: El}> = ({el}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const words = String(el.text).split(' ');
  const hl = (Array.isArray(el.hl) ? el.hl : el.hl ? [el.hl] : []).map((w: string) => w.toLowerCase().replace(/[^a-z0-9$%]/g, ''));
  return (
    <div style={{maxWidth: el.w ?? 1500, textAlign: 'center', fontFamily: F.head, fontWeight: 700, fontSize: el.size ?? 104,
      lineHeight: 1.08, letterSpacing: -2, color: C.white}}>
      {el.kicker && <div style={{...monoLabel(C.orange, 26), marginBottom: 26}}>{el.kicker}</div>}
      {words.map((w, i) => {
        const s = spring({frame: f - el.at - i * 2, fps, config: {damping: 16, stiffness: 180}});
        const isH = hl.includes(w.toLowerCase().replace(/[^a-z0-9$%]/g, ''));
        return <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: s,
          transform: `translateY(${(1 - s) * 40}px)`, color: isH ? C.orange : undefined}}>{w}</span>;
      })}
    </div>
  );
};

// Red ikonica sa natpisima (ilustracija pojmova)
export const Icons: React.FC<{el: El}> = ({el}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const items = el.items ?? [];
  return (
    <div style={{display: 'flex', gap: 34, justifyContent: 'center'}}>
      {items.map((it, i) => {
        const a = it.at ?? el.at + i * 6; const s = spring({frame: f - a, fps, config: {damping: 12, stiffness: 190}});
        const Ic = iconOf(it.icon); const col = colorOf(it.c ?? (i === 0 ? 'orange' : 'teal'));
        return (
          <div key={i} style={{width: el.size ?? 230, textAlign: 'center', opacity: f < a ? 0 : 1, transform: `scale(${0.6 + 0.4 * s}) translateY(${(1 - s) * 30}px)`}}>
            <div style={{...panel, height: el.size ?? 230, display: 'flex', alignItems: 'center', justifyContent: 'center', borderColor: col + '55'}}>
              <Ic size={(el.size ?? 230) * 0.46} stroke={1.5} color={col} />
            </div>
            {it.label && <div style={{...monoLabel(C.white, 22), marginTop: 18, letterSpacing: 2}}>{it.label}</div>}
          </div>
        );
      })}
    </div>
  );
};

export const REGISTRY: Record<string, React.FC<{el: El}>> = {
  headline: Headline, quote: Quote, icons: Icons, note: Note, timeline: Timeline, bars: Bars, stat: Stat, checklist: Checklist, title: Title,
  stamp: ({el}) => <Stamp el={el} abs={false} />,
};
export const useEl = useEnter;
