'use client';

/* Shared building blocks for the animated lesson diagrams: a step player, the frame around
   every diagram, truth tables, an expression "morph" and a few circuit parts. */

import {
  useEffect, useRef, useState, useSyncExternalStore,
  type CSSProperties, type ReactNode, type RefObject,
} from 'react';

export const cssVars = (o: Record<string, string | number>) => o as CSSProperties;
export const n01 = (b: boolean) => (b ? 1 : 0);

/** Every row of a truth table with k variables. Logic order is TT…FF; with `bits` it is 00…11. */
export function combos(k: number, bits = false): boolean[][] {
  return Array.from({ length: 2 ** k }, (_, i) =>
    Array.from({ length: k }, (_, j) => {
      const one = ((i >> (k - 1 - j)) & 1) === 1;
      return bits ? one : !one;
    }));
}

/* ---------- step player ---------- */

const RM = '(prefers-reduced-motion: reduce)';
function subscribeRM(cb: () => void) {
  const m = window.matchMedia(RM);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}
const useReducedMotion = () =>
  useSyncExternalStore(subscribeRM, () => window.matchMedia(RM).matches, () => false);

export interface Steps {
  step: number;
  n: number;
  playing: boolean;
  go: (s: number) => void;
  /** Move by d steps (wraps around). */
  shift: (d: number) => void;
  toggle: () => void;
  /** Called by the frame when the diagram scrolls in or out of view. */
  setVisible: (visible: boolean) => void;
}

/**
 * Plays steps 0…n-1 in a loop while the diagram is on screen. It does not autoplay when the
 * reader prefers reduced motion. Any manual step pauses it; the play button resumes.
 */
export function useSteps(n: number, ms: number | ((step: number) => number) = 2600): Steps {
  const [raw, setStep] = useState(0);
  const [mode, setMode] = useState<'auto' | 'on' | 'off'>('auto');
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const playing = mode === 'on' || (mode === 'auto' && !reduced);
  const step = Math.min(raw, n - 1);
  const delay = typeof ms === 'function' ? ms(step) : ms;

  useEffect(() => {
    if (!playing || !visible) return;
    const t = window.setTimeout(() => setStep((s) => (Math.min(s, n - 1) + 1) % n), delay);
    return () => window.clearTimeout(t);
  }, [playing, visible, step, n, delay]);

  return {
    step, n, playing, setVisible,
    go: (s) => { setMode('off'); setStep(((s % n) + n) % n); },
    shift: (d) => { setMode('off'); setStep((s) => (((Math.min(s, n - 1) + d) % n) + n) % n); },
    toggle: () => setMode(playing ? 'off' : 'on'),
  };
}

function useOnScreen(ref: RefObject<HTMLElement | null>, onChange: (visible: boolean) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // On screen = 20% of the diagram shows, or it fills half the window (short windows never show 20% of a tall diagram).
    const io = new IntersectionObserver(([e]) => {
      const fillsWindow = e.rootBounds ? e.intersectionRect.height >= e.rootBounds.height * 0.5 : false;
      onChange(e.isIntersecting && (e.intersectionRatio >= 0.2 || fillsWindow));
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, onChange]);
}

/* ---------- frame ---------- */

export interface VizTab { label: string; at: number }

const PlayIcon = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" /></svg>;
const PauseIcon = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" /></svg>;

export function VizFrame({ v, caption, children, tabs, head, title = 'SEE IT IN ACTION' }: {
  v: Steps; caption: ReactNode; children: ReactNode; tabs?: VizTab[]; head?: ReactNode; title?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useOnScreen(ref, v.setVisible);
  return (
    <figure className="viz" ref={ref}>
      <div className="viz-head">
        <h5><span className="viz-dot" aria-hidden="true" />{title}</h5>
        {head}
        {tabs && (
          <div className="viz-tabs" role="group" aria-label="Choose an example">
            {tabs.map((t, i) => {
              const on = v.step >= t.at && v.step < (tabs[i + 1]?.at ?? v.n);
              return (
                <button key={t.label} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => v.go(t.at)}>
                  {t.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="viz-stage">{children}</div>
      <figcaption className="viz-cap" aria-live={v.playing ? 'off' : 'polite'}>{caption}</figcaption>
      <div className="viz-ctl">
        <button type="button" onClick={() => v.shift(-1)} aria-label="Previous step">‹</button>
        <button type="button" className="play" onClick={v.toggle} aria-label={v.playing ? 'Pause' : 'Play'}>
          {v.playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button type="button" onClick={() => v.shift(1)} aria-label="Next step">›</button>
        {v.n > 14 ? (
          <div className="viz-bar" aria-hidden="true"><i style={{ width: `${((v.step + 1) / v.n) * 100}%` }} /></div>
        ) : (
          <div className="viz-dots">
            {Array.from({ length: v.n }, (_, i) => (
              <button key={i} type="button" className={i === v.step ? 'on' : i < v.step ? 'past' : ''}
                aria-label={`Go to step ${i + 1}`} aria-current={i === v.step ? 'step' : undefined} onClick={() => v.go(i)} />
            ))}
          </div>
        )}
        <span className="viz-count">{v.step + 1} / {v.n}</span>
      </div>
    </figure>
  );
}

/* ---------- values, switches, tables ---------- */

export function TF({ v, bit, big }: { v: boolean; bit?: boolean; big?: boolean }) {
  return <span className={`tf ${v ? 't' : 'f'}${big ? ' big' : ''}`}>{bit ? n01(v) : v ? 'T' : 'F'}</span>;
}

export function Toggle({ name, on, onClick, bit }: { name: string; on: boolean; onClick: () => void; bit?: boolean }) {
  return (
    <button type="button" className={`vtog${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}
      aria-label={`${name} is ${bit ? n01(on) : on ? 'true' : 'false'}. Flip ${name}`}>
      <b>{name}</b>
      <span className="track" aria-hidden="true"><span className="knob" /></span>
      <TF v={on} bit={bit} />
    </button>
  );
}

export function TruthTable({ heads, rows, hi, show, cellCls, colCls, bit, stagger, foot }: {
  heads: ReactNode[];
  rows: boolean[][];
  hi?: number | number[];
  show?: (r: number, c: number) => boolean;
  cellCls?: (r: number, c: number) => string | undefined;
  colCls?: (string | undefined)[];
  bit?: boolean;
  stagger?: boolean;
  foot?: ReactNode;
}) {
  const his = new Set(typeof hi === 'number' ? [hi] : hi ?? []);
  return (
    <div className="vtt-wrap">
      <table className="vtt">
        <thead><tr>{heads.map((h, c) => <th key={c} className={colCls?.[c]}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className={his.has(r) ? 'hi' : undefined}>
              {row.map((val, c) => (
                <td key={c} className={[colCls?.[c], cellCls?.(r, c)].filter(Boolean).join(' ') || undefined}
                  style={stagger ? cssVars({ '--d': `${r * 0.09}s` }) : undefined}>
                  {!show || show(r, c) ? <TF v={val} bit={bit} /> : <span className="blank">·</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && <tfoot>{foot}</tfoot>}
      </table>
    </div>
  );
}

/** A truth table that proves forms are equal: every column is computed for every row. */
export function ProofTable({ vars, cols, bit }: {
  vars: string[]; cols: { h: string; f: (...v: boolean[]) => boolean; cls?: string }[]; bit?: boolean;
}) {
  const rows = combos(vars.length, bit);
  return (
    <TruthTable heads={[...vars, ...cols.map((c) => c.h)]} bit={bit} stagger
      rows={rows.map((r) => [...r, ...cols.map((c) => c.f(...r))])}
      colCls={[...vars.map(() => 'in'), ...cols.map((c) => c.cls)]} />
  );
}

/* ---------- expression morph ---------- */

/** One symbol of an expression. Tokens with the same key glide to their new place between states. */
export interface Tok { k: string; s: string; c?: string }
export const tk = (k: string, s = k, c?: string): Tok => ({ k, s, c });
export const neg = (k: string): Tok => ({ k, s: '¬', c: 'neg' });

const tokW = (s: string) => Math.max(1, Array.from(s).length) * 0.62 + 0.14;

export function Morph({ states, at }: { states: Tok[][]; at: number }) {
  const lay = states.map((st) => {
    const pos = new Map<string, number>();
    let x = 0;
    for (const t of st) { pos.set(t.k, x); x += tokW(t.s); }
    return { pos, w: x };
  });
  const W = Math.max(1, ...lay.map((l) => l.w));
  const keys: string[] = [];
  for (const st of states) for (const t of st) if (!keys.includes(t.k)) keys.push(t.k);
  /** The state a token is drawn from: the current one, else the nearest state that has it. */
  const home = (k: string) => {
    if (lay[at].pos.has(k)) return at;
    for (let d = 1; d < states.length; d++) {
      if (at - d >= 0 && lay[at - d].pos.has(k)) return at - d;
      if (at + d < states.length && lay[at + d].pos.has(k)) return at + d;
    }
    return at;
  };
  return (
    <div className="morph" style={{ width: `${W}em` }}>
      <span className="vh">{states[at].map((t) => t.s).join(' ')}</span>
      {keys.map((k) => {
        const j = home(k);
        const t = states[j].find((u) => u.k === k) ?? { k, s: '' };
        const live = j === at;
        const x = (lay[j].pos.get(k) ?? 0) + (W - lay[j].w) / 2;
        return (
          <span key={k} aria-hidden="true" className={`tok ${live ? t.c ?? '' : 'gone'}`}
            style={{ width: `${tokW(t.s)}em`, transform: `translate(${x.toFixed(3)}em, ${live ? 0 : -0.6}em)` }}>
            <i key={t.s}>{t.s}</i>
          </span>
        );
      })}
    </div>
  );
}

/* ---------- circuit parts (SVG) ---------- */

export function Wire({ d, on, draw, flow, delay = 0 }: { d: string; on?: boolean; draw?: boolean; flow?: boolean; delay?: number }) {
  return (
    <path className={`wire${on ? ' on' : ''}${on && flow ? ' flow' : ''}${draw ? ' draw' : ''}`} d={d}
      pathLength={draw ? 1 : undefined} style={delay ? { transitionDelay: `${delay}s` } : undefined} />
  );
}

/** Gate body 44×40 with its top-left at (x, y): inputs at y+10 and y+30, output at (x+44, y+20). */
export function Gate({ t, x, y, on }: { t: 'and' | 'or' | 'xor'; x: number; y: number; on?: boolean }) {
  const body = t === 'and' ? `M${x} ${y}h22a20 20 0 0 1 0 40h-22z` : `M${x} ${y}q12 20 0 40q26 0 44-20q-18-20-44-20z`;
  return (
    <g className={`gate${on ? ' on' : ''}`}>
      <path d={body} />
      {t === 'xor' && <path className="back" d={`M${x - 7} ${y}q12 20 0 40`} />}
    </g>
  );
}

/** NOT gate: input at (x, cy), output at (x+34, cy). */
export function NotGate({ x, cy, on }: { x: number; cy: number; on?: boolean }) {
  return (
    <g className={`gate${on ? ' on' : ''}`}>
      <path d={`M${x} ${cy - 13}L${x + 26} ${cy}L${x} ${cy + 13}z`} />
      <circle cx={x + 30} cy={cy} r={4} />
    </g>
  );
}

export function Bit({ x, y, v }: { x: number; y: number; v: boolean }) {
  return (
    <g className={`bit${v ? ' on' : ''}`} transform={`translate(${x} ${y})`}>
      <circle r={9} />
      <text textAnchor="middle" dy="4.5">{n01(v)}</text>
    </g>
  );
}

export function Bulb({ cx, cy, on, r = 14 }: { cx: number; cy: number; on: boolean; r?: number }) {
  return (
    <g className={`bulb${on ? ' on' : ''}`}>
      <circle className="g" cx={cx} cy={cy} r={r * 1.9} />
      <circle className="b" cx={cx} cy={cy} r={r} />
      <path d={`M${cx - 6} ${cy + 3}l3-7 3 7 3-7 3 7`} />
    </g>
  );
}
