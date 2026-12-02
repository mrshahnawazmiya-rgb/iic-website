'use client';

import { useState, type ReactNode } from 'react';

import {
  Bit, combos, cssVars, Gate, Morph, n01, TF, tk, Toggle, useSteps, VizFrame, Wire, type Steps, type Tok,
} from './core';

/* ---------- Minterms and Sum of Products ---------- */

const SOP_ROWS = combos(2, true).map(([a, b]) => ({ a, b, f: b, m: `${a ? 'A' : "A'"}${b ? 'B' : "B'"}` }));
const M1: Tok[] = [tk('a1', 'A'), tk('p1', "'"), tk('b1', 'B')];
const SOP_FULL: Tok[] = [...M1, tk('pl', '+', 'op'), tk('a2', 'A'), tk('b2', 'B')];
const SOP_TOK: Tok[][] = [
  [],
  M1,
  SOP_FULL,
  SOP_FULL,
  [tk('b1', 'B', 'hl'), tk('l', '('), tk('a1', 'A'), tk('p1', "'"), tk('pl', '+', 'op'), tk('a2', 'A'), tk('r', ')')],
  [tk('b1', 'B'), tk('dot', '·', 'op'), tk('one', '1', 'hl')],
  [tk('b1', 'B', 'hl')],
];
const SOP_TXT: ReactNode[] = [
  <>Here is the truth table. Look for the rows where <b>F = 1</b>.</>,
  <>Row A = 0, B = 1 gives F = 1. Write a 0 as a primed letter and a 1 as a plain letter: minterm <b>A&apos;B</b>.</>,
  <>Row A = 1, B = 1 gives F = 1, so the minterm is <b>AB</b>.</>,
  <>Join the minterms with +: <b>F = A&apos;B + AB</b>. This is the Sum of Products.</>,
  <>Both terms contain B, so pull it out: <b>F = B(A&apos; + A)</b>.</>,
  <>A&apos; + A = 1 (complement law), so <b>F = B · 1</b>.</>,
  <>B · 1 = B. The simplest form is <b>F = B</b>. Check the table: the F column copies the B column.</>,
];

export function SopViz() {
  const v = useSteps(7, (s) => (s === 6 ? 4400 : 3000));
  const s = v.step;
  return (
    <VizFrame v={v} caption={SOP_TXT[s]}>
      <div className="vtt-wrap">
        <table className="vtt">
          <thead><tr><th className="in">A</th><th className={s === 6 ? 'pa' : 'in'}>B</th><th className={s === 6 ? 'pa' : 'key'}>F</th><th>minterm</th></tr></thead>
          <tbody>
            {SOP_ROWS.map((r, i) => {
              const picked = (i === 1 && s >= 1) || (i === 3 && s >= 2);
              const now = (i === 1 && s === 1) || (i === 3 && s === 2);
              return (
                <tr key={r.m} className={now ? 'hi' : s >= 1 && !r.f ? 'dim' : undefined}>
                  <td className="in"><TF bit v={r.a} /></td>
                  <td className={s === 6 ? 'pa' : 'in'}><TF bit v={r.b} /></td>
                  <td className={s === 6 ? 'pa' : 'key'}><TF bit v={r.f} /></td>
                  <td>{picked ? <span className="mterm">{r.m}</span> : <span className="blank">·</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="vrow expr">
        <span className="fx">F =</span>
        <Morph states={SOP_TOK} at={s} />
      </div>
    </VizFrame>
  );
}

/* ---------- Karnaugh maps ---------- */

const GRAY = ['00', '01', '11', '10'];
const KM_ONES = new Set([0, 2, 4, 5, 6, 7]);
const KM_TXT: ReactNode[] = [
  <>A K-map is a truth table drawn as a grid. A picks the row and BC picks the column. Columns go <b>00 → 01 → 11 → 10</b> (Gray code), so neighbours differ by only one bit.</>,
  <>Copy each 1 from the truth table into its cell. Here F = 1 for m0, m2, m4, m5, m6 and m7.</>,
  <><b>Group 1:</b> the whole A = 1 row (4 cells). Inside it B and C change, but A stays 1, so this group is just <b>A</b>.</>,
  <><b>Group 2:</b> the left and right columns are neighbours, because the map wraps around. In those 4 cells only C stays the same (0), so this group is <b>C&apos;</b>.</>,
  <>Every 1 is covered, using the biggest groups possible (1, 2, 4 or 8 cells). Write one term per group: <b>F = A + C&apos;</b>.</>,
];

export function KmapViz() {
  const v = useSteps(5, (s) => (s === 0 ? 4200 : 3600));
  const s = v.step;
  return (
    <VizFrame v={v} caption={KM_TXT[s]}>
      <div className="km" role="img" aria-label="Three-variable K-map. Row A = 1 is all ones. Columns BC = 00 and BC = 10 are ones in both rows.">
        <div className="km-corner">A \ BC</div>
        <div className="km-top">
          {GRAY.map((g, c) => (
            <span key={g}>
              {g.split('').map((bit, i) => (
                <i key={i} className={s === 0 && c > 0 && bit !== GRAY[c - 1][i] ? 'flip' : undefined}>{bit}</i>
              ))}
            </span>
          ))}
        </div>
        <div className="km-left"><span>0</span><span>1</span></div>
        <div className="km-cells">
          {[0, 1].flatMap((r) => GRAY.map((g, c) => {
            const m = r * 4 + parseInt(g, 2);
            const one = KM_ONES.has(m);
            const g1 = s >= 2 && r === 1;
            const g2 = s >= 3 && (c === 0 || c === 3);
            return (
              <div key={m} className={`km-cell${g1 || g2 ? ' grouped' : ''}`}>
                <small>m{m}</small>
                {s >= 1 && <b className={one ? 'v1' : 'v0'} style={cssVars({ '--d': `${(r * 4 + c) * 0.06}s` })}>{n01(one)}</b>}
              </div>
            );
          }))}
          {s >= 2 && <span className="kg g1" aria-hidden="true" />}
          {s >= 3 && <><span className="kg g2 l" aria-hidden="true" /><span className="kg g2 r" aria-hidden="true" /></>}
        </div>
      </div>
      <div className="km-res" aria-live="off">
        F = {s >= 2 ? <span className="a">A</span> : <span className="blank">?</span>}
        {s >= 3 && <> + <span className="c">C&apos;</span></>}
      </div>
    </VizFrame>
  );
}

/* ---------- Predicates and quantifiers ---------- */

const PRED = [
  { q: '∀', set: [2, 4, 6, 8], tab: '∀ all even' },
  { q: '∀', set: [2, 4, 7, 8], tab: '∀ one odd' },
  { q: '∃', set: [1, 3, 4, 7], tab: '∃ find one' },
  { q: '∃', set: [1, 3, 5, 7], tab: '∃ none' },
];
const even = (x: number) => x % 2 === 0;
/** Where checking stops: the first odd number for ∀, the first even number for ∃ (or -1). */
const stopAt = (p: (typeof PRED)[number]) => (p.q === '∀' ? p.set.findIndex((x) => !even(x)) : p.set.findIndex(even));
const PRED_FRAMES = PRED.flatMap((p, sc) => {
  const stop = stopAt(p);
  const last = stop < 0 ? p.set.length - 1 : stop;
  return [
    { sc, scan: -1, end: false },
    ...Array.from({ length: last + 1 }, (_, i) => ({ sc, scan: i, end: false })),
    { sc, scan: last, end: true },
  ];
});
const PRED_TABS = PRED.map((p, i) => ({ label: p.tab, at: PRED_FRAMES.findIndex((f) => f.sc === i) }));

export function PredViz() {
  const v = useSteps(PRED_FRAMES.length, (s) => (PRED_FRAMES[s].scan < 0 ? 2800 : PRED_FRAMES[s].end ? 4800 : 1400));
  const f = PRED_FRAMES[v.step];
  const p = PRED[f.sc];
  const all = p.q === '∀';
  const stop = stopAt(p);
  const result = all ? stop < 0 : stop >= 0;
  const setTxt = `{${p.set.join(', ')}}`;
  let cap: ReactNode;
  if (f.scan < 0) {
    cap = all
      ? <><b>∀x P(x)</b> asks: is <b>every</b> number in {setTxt} even? Check them one by one.</>
      : <><b>∃x P(x)</b> asks: is <b>at least one</b> number in {setTxt} even?</>;
  } else if (!f.end) {
    const x = p.set[f.scan];
    cap = <>P({x}): {x} is {even(x) ? 'even ✓' : 'not even ✗'}</>;
  } else if (all) {
    cap = result
      ? <>Every number passed, so <b>∀x P(x) is TRUE</b>.</>
      : <>{p.set[stop]} is a <b>counterexample</b>. One failure is enough: <b>∀x P(x) is FALSE</b>. That is why ¬∀x P(x) ≡ ∃x ¬P(x): “not all are even” means “at least one is not even”.</>;
  } else {
    cap = result
      ? <>Found one: {p.set[stop]} is even, so <b>∃x P(x) is TRUE</b>. We can stop looking.</>
      : <>We checked every number and none is even, so <b>∃x P(x) is FALSE</b>. That is why ¬∃x P(x) ≡ ∀x ¬P(x): “none are even” means “all are not even”.</>;
  }
  return (
    <VizFrame v={v} caption={cap} tabs={PRED_TABS}>
      <div className="pred-q">
        <span>{p.q}x P(x)</span>
        {f.end && <TF v={result} big />}
        <small>P(x) = “x is even”, x in {setTxt}</small>
      </div>
      <div className="balls" style={cssVars({ '--i': Math.max(f.scan, 0) })}>
        {p.set.map((x, i) => {
          const seen = i <= f.scan;
          return (
            <div key={`${f.sc}-${i}`} className={`ball${seen ? (even(x) ? ' yes' : ' no') : ''}${f.end && i === stop ? ' key' : ''}`}>
              {x}
              {seen && <span className="mk" aria-hidden="true">{even(x) ? '✓' : '✗'}</span>}
            </div>
          );
        })}
        <span className={`lens${f.scan < 0 || f.end ? ' off' : ''}`} aria-hidden="true" />
      </div>
    </VizFrame>
  );
}

/* ---------- Rules of inference ---------- */

type NodeState = '' | 'on' | 'off' | 'ask';
interface InfFrame { p?: NodeState; q?: NodeState; r?: NodeState; links: string[]; pulse?: string; lines: string[]; cap: ReactNode }
interface Rule { tab: string; valid: boolean; three?: boolean; words: Record<string, string>; frames: InfFrame[] }

const RAIN = { p: 'it rains', q: 'ground wet' };
const RAIN_1 = <>Premise 1: <b>if it rains (p), the ground is wet (q)</b>.</>;
const RULES: Rule[] = [
  {
    tab: 'Modus ponens', valid: true, words: RAIN, frames: [
      { links: ['pq'], lines: ['p → q'], cap: RAIN_1 },
      { p: 'on', links: ['pq'], lines: ['p → q', 'p'], cap: <>Premise 2: <b>it is raining</b>, so p is true.</> },
      { p: 'on', q: 'on', links: ['pq'], pulse: 'pq', lines: ['p → q', 'p', '∴ q'], cap: <><b>Modus ponens:</b> the truth flows along the arrow from p to q. ∴ The ground is wet.</> },
    ],
  },
  {
    tab: 'Modus tollens', valid: true, words: RAIN, frames: [
      { links: ['pq'], lines: ['p → q'], cap: RAIN_1 },
      { q: 'off', links: ['pq'], lines: ['p → q', '¬q'], cap: <>Premise 2: <b>the ground is not wet</b>, so q is false.</> },
      { p: 'off', q: 'off', links: ['pq'], pulse: 'qp', lines: ['p → q', '¬q', '∴ ¬p'], cap: <><b>Modus tollens:</b> if it had rained, the ground would be wet. It is not, so ∴ it did not rain.</> },
    ],
  },
  {
    tab: 'Chain', valid: true, three: true, words: { p: 'study', q: 'pass', r: 'degree' }, frames: [
      { links: ['pq'], lines: ['p → q'], cap: <>Premise 1: <b>if I study (p), I pass (q)</b>.</> },
      { links: ['pq', 'qr'], lines: ['p → q', 'q → r'], cap: <>Premise 2: <b>if I pass (q), I get my degree (r)</b>.</> },
      { links: ['pq', 'qr', 'pr'], pulse: 'pr', lines: ['p → q', 'q → r', '∴ p → r'], cap: <><b>Hypothetical syllogism:</b> join the arrows into one chain. ∴ If I study, I get my degree.</> },
    ],
  },
  {
    tab: 'Either/or', valid: true, words: { p: 'tea', q: 'coffee' }, frames: [
      { links: ['or'], lines: ['p ∨ q'], cap: <>Premise 1: <b>I will drink tea (p) or coffee (q)</b>.</> },
      { p: 'off', links: ['or'], lines: ['p ∨ q', '¬p'], cap: <>Premise 2: <b>no tea</b>, so p is false.</> },
      { p: 'off', q: 'on', links: ['or'], lines: ['p ∨ q', '¬p', '∴ q'], cap: <><b>Disjunctive syllogism:</b> at least one must be true, and it is not p. ∴ Coffee.</> },
    ],
  },
  {
    tab: '✗ Fallacy 1', valid: false, words: RAIN, frames: [
      { links: ['pq'], lines: ['p → q'], cap: RAIN_1 },
      { q: 'on', links: ['pq'], lines: ['p → q', 'q'], cap: <>Premise 2: <b>the ground is wet</b>, so q is true.</> },
      { p: 'ask', q: 'on', links: ['pq'], lines: ['p → q', 'q', '∴ p'], cap: <><b>Affirming the consequent is invalid.</b> The arrow only goes from p to q. The ground could be wet because someone washed it, so p is not guaranteed.</> },
    ],
  },
  {
    tab: '✗ Fallacy 2', valid: false, words: RAIN, frames: [
      { links: ['pq'], lines: ['p → q'], cap: RAIN_1 },
      { p: 'off', links: ['pq'], lines: ['p → q', '¬p'], cap: <>Premise 2: <b>it is not raining</b>, so p is false.</> },
      { p: 'off', q: 'ask', links: ['pq'], lines: ['p → q', '¬p', '∴ ¬q'], cap: <><b>Denying the antecedent is invalid.</b> A sprinkler can still make the ground wet, so we cannot say q is false.</> },
    ],
  },
];
const INF_STEPS = RULES.flatMap((r, ri) => r.frames.map((_, fi) => [ri, fi] as const));
const INF_TABS = RULES.map((r, i) => ({ label: r.tab, at: INF_STEPS.findIndex(([ri]) => ri === i) }));
const NY = 62;

export function InferViz() {
  const v = useSteps(INF_STEPS.length, (s) => (INF_STEPS[s][1] === 2 ? 4600 : 2800));
  const [ri, fi] = INF_STEPS[v.step];
  const rule = RULES[ri];
  const fr = rule.frames[fi];
  const X: Record<string, number> = rule.three ? { p: 50, q: 170, r: 290 } : { p: 90, q: 250 };
  const nodes = rule.three ? ['p', 'q', 'r'] : ['p', 'q'];
  const state = (n: string) => (fr[n as 'p' | 'q' | 'r'] ?? '') as NodeState;
  const path = (link: string) => {
    if (link === 'pr') return `M${X.p + 6} ${NY - 25}Q${(X.p + X.r) / 2} -16 ${X.r - 6} ${NY - 25}`;
    if (link === 'qp') return `M${X.q - 28} ${NY}H${X.p + 28}`;
    const [a, b] = link === 'or' ? ['p', 'q'] : [link[0], link[1]];
    return `M${X[a] + 28} ${NY}H${X[b] - 30}`;
  };
  return (
    <VizFrame v={v} caption={fr.cap} tabs={INF_TABS}>
      <div className="infer">
        <svg viewBox="0 0 340 120" role="img" aria-label={`${rule.tab}: ${fr.lines.join(', ')}`}>
          <defs>
            <marker id="vz-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path className="ah" d="M0 0L10 5L0 10z" />
            </marker>
          </defs>
          {fr.links.map((l) => (
            <g key={l} className="appear">
              <path className={`ilink${l === 'or' ? ' or' : ''}`} d={path(l)} markerEnd={l === 'or' ? undefined : 'url(#vz-arrow)'} />
              {l === 'or' && <text className="orlbl" x={(X.p + X.q) / 2} y={NY - 8} textAnchor="middle">∨</text>}
            </g>
          ))}
          {fr.pulse && (
            <circle key={`${ri}-${fi}`} className="pulse" r={5}>
              <animateMotion dur="1.1s" repeatCount="indefinite" path={path(fr.pulse)} />
            </circle>
          )}
          {nodes.map((n) => {
            const st = state(n);
            return (
              <g key={n} className={`inode ${st}`}>
                <circle cx={X[n]} cy={NY} r={24} />
                <text className="l" x={X[n]} y={NY + 7} textAnchor="middle">{n}{st === 'ask' ? '?' : ''}</text>
                <path className="x" d={`M${X[n] - 16} ${NY + 16}L${X[n] + 16} ${NY - 16}`} />
                <text className="w" x={X[n]} y={NY + 44} textAnchor="middle">{rule.words[n]}</text>
              </g>
            );
          })}
        </svg>
        <div className="proof">
          {fr.lines.map((l, i) => {
            const concl = l.startsWith('∴');
            return (
              <div key={`${ri}-${i}`} className={concl ? 'concl' : undefined}>
                <span>{l}</span>
                {concl && <span className={rule.valid ? 'ok' : 'bad'}>{rule.valid ? '✓ valid' : '✗ invalid'}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </VizFrame>
  );
}

/* ---------- Adders ---------- */

function AddCol({ rows, co, s }: { rows: [string, boolean][]; co: boolean; s: boolean }) {
  const total = rows.reduce((acc, [, x]) => acc + n01(x), 0);
  return (
    <div className="addcol" aria-label={`${rows.map(([l, x]) => `${l} ${n01(x)}`).join(' plus ')} equals ${total}, binary ${n01(co)}${n01(s)}`}>
      {rows.map(([l, x], i) => (
        <div key={l} className="r"><small>{i ? '+ ' : ''}{l}</small><span>{n01(x)}</span></div>
      ))}
      <hr />
      <div className="r"><small>= {total} =</small><span><b className="co">{n01(co)}</b><b className="s">{n01(s)}</b></span></div>
      <div className="leg"><b className="co">carry</b> <b className="s">sum</b></div>
    </div>
  );
}

function HalfAdder({ head }: { head: ReactNode }) {
  const v: Steps = useSteps(4, 3000);
  const [a, b] = combos(2, true)[v.step];
  const sum = a !== b;
  const carry = a && b;
  const go = (A: boolean, B: boolean) => v.go((A ? 2 : 0) + (B ? 1 : 0));
  return (
    <VizFrame v={v} head={head}
      caption={<>A = {n01(a)}, B = {n01(b)}: {n01(a)} + {n01(b)} = {n01(a) + n01(b)}, which is <b>{n01(carry)}{n01(sum)}</b> in binary. Sum = A ⊕ B = {n01(sum)} (1 when exactly one is 1). Carry = A · B = {n01(carry)} (1 when both are 1).</>}>
      <div className="vrow">
        <Toggle name="A" bit on={a} onClick={() => go(!a, b)} />
        <Toggle name="B" bit on={b} onClick={() => go(a, !b)} />
      </div>
      <div className="adder">
        <svg viewBox="0 0 360 170" role="img" aria-label={`Half adder: XOR gives Sum ${n01(sum)}, AND gives Carry ${n01(carry)}`}>
          <text x={10} y={44}>A</text>
          <text x={10} y={64}>B</text>
          <Wire d="M26 40H177" on={a} />
          <Wire d="M26 60H177" on={b} />
          <Wire d="M90 40V54a6 6 0 0 1 0 12V140H180" on={a} />
          <Wire d="M120 60V120H180" on={b} />
          <circle className="jn" cx={90} cy={40} r={3.5} />
          <circle className="jn" cx={120} cy={60} r={3.5} />
          <Wire d="M224 50H290" on={sum} delay={0.15} />
          <Wire d="M224 130H290" on={carry} delay={0.15} />
          <Gate t="xor" x={180} y={30} on={sum} />
          <Gate t="and" x={180} y={110} on={carry} />
          <text className="lbl" x={200} y={22} textAnchor="middle">XOR</text>
          <text className="lbl" x={200} y={102} textAnchor="middle">AND</text>
          <Bit x={298} y={50} v={sum} />
          <Bit x={298} y={130} v={carry} />
          <text x={314} y={54}>Sum</text>
          <text x={314} y={134}>Carry</text>
        </svg>
        <AddCol rows={[['A', a], ['B', b]]} co={carry} s={sum} />
      </div>
    </VizFrame>
  );
}

function FullAdder({ head }: { head: ReactNode }) {
  const v = useSteps(8, 3000);
  const [a, b, c] = combos(3, true)[v.step];
  const x1 = a !== b;
  const sum = x1 !== c;
  const a1 = a && b;
  const a2 = x1 && c;
  const cout = a1 || a2;
  const go = (A: boolean, B: boolean, C: boolean) => v.go((A ? 4 : 0) + (B ? 2 : 0) + (C ? 1 : 0));
  const total = n01(a) + n01(b) + n01(c);
  return (
    <VizFrame v={v} head={head}
      caption={<>A = {n01(a)}, B = {n01(b)}, Cin = {n01(c)}: {n01(a)} + {n01(b)} + {n01(c)} = {total}, which is <b>{n01(cout)}{n01(sum)}</b> in binary. Sum = A ⊕ B ⊕ Cin = {n01(sum)}. Cout = AB + Cin(A ⊕ B) = {n01(a1)} + {n01(a2)} = {n01(cout)}.</>}>
      <div className="vrow">
        <Toggle name="A" bit on={a} onClick={() => go(!a, b, c)} />
        <Toggle name="B" bit on={b} onClick={() => go(a, !b, c)} />
        <Toggle name="Cin" bit on={c} onClick={() => go(a, b, !c)} />
      </div>
      <div className="adder">
        <svg viewBox="0 0 480 222" role="img" aria-label={`Full adder: Sum ${n01(sum)}, carry out ${n01(cout)}`}>
          <text x={4} y={34}>A</text>
          <text x={4} y={54}>B</text>
          <text x={4} y={94}>Cin</text>
          <Wire d="M34 30H147" on={a} />
          <Wire d="M34 50H147" on={b} />
          <Wire d="M80 30V44a6 6 0 0 1 0 12V84a6 6 0 0 1 0 12V200H280" on={a} />
          <Wire d="M110 50V84a6 6 0 0 1 0 12V180H280" on={b} />
          <Wire d="M34 90H250" on={c} />
          <Wire d="M250 90V70H277" on={c} />
          <Wire d="M250 90V120H280" on={c} />
          <Wire d="M194 40H220V50H277" on={x1} delay={0.15} />
          <Wire d="M220 50V84a6 6 0 0 1 0 12V140H280" on={x1} delay={0.15} />
          <Wire d="M324 130H345V150H374" on={a2} delay={0.3} />
          <Wire d="M324 190H345V170H374" on={a1} delay={0.15} />
          <Wire d="M324 60H420" on={sum} delay={0.3} />
          <Wire d="M414 160H420" on={cout} delay={0.45} />
          {[[80, 30], [110, 50], [250, 90], [220, 50]].map(([x, y]) => <circle key={`${x}-${y}`} className="jn" cx={x} cy={y} r={3.5} />)}
          <Gate t="xor" x={150} y={20} on={x1} />
          <Gate t="xor" x={280} y={40} on={sum} />
          <Gate t="and" x={280} y={110} on={a2} />
          <Gate t="and" x={280} y={170} on={a1} />
          <Gate t="or" x={370} y={140} on={cout} />
          <text className="lbl" x={214} y={31} textAnchor="middle">A ⊕ B</text>
          <Bit x={428} y={60} v={sum} />
          <Bit x={428} y={160} v={cout} />
          <text x={442} y={64}>Sum</text>
          <text x={442} y={164}>Cout</text>
        </svg>
        <AddCol rows={[['A', a], ['B', b], ['Cin', c]]} co={cout} s={sum} />
      </div>
    </VizFrame>
  );
}

export function AdderViz() {
  const [full, setFull] = useState(false);
  const head = (
    <div className="viz-tabs" role="group" aria-label="Choose a circuit">
      <button type="button" className={full ? '' : 'on'} aria-pressed={!full} onClick={() => setFull(false)}>Half adder</button>
      <button type="button" className={full ? 'on' : ''} aria-pressed={full} onClick={() => setFull(true)}>Full adder</button>
    </div>
  );
  return full ? <FullAdder key="full" head={head} /> : <HalfAdder key="half" head={head} />;
}
