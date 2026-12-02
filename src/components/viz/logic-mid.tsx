'use client';

import type { ReactNode } from 'react';

import {
  Bit, Bulb, combos, Gate, Morph, n01, neg, NotGate, ProofTable, tk, Toggle, TruthTable, useSteps, VizFrame, Wire, type Tok,
} from './core';

const ROWS2 = combos(2);
const BITS2 = combos(2, true); // 00, 01, 10, 11
const BITS3 = combos(3, true);

/* ---------- Tautology, contradiction, equivalence ---------- */

const TAUT = [
  { h: 'p ∨ ¬p', f: (p: boolean) => p || !p, kind: 'Tautology', cls: 'good' },
  { h: 'p ∧ ¬p', f: (p: boolean) => p && !p, kind: 'Contradiction', cls: 'bad' },
  { h: 'p → q', f: (p: boolean, q: boolean) => !p || q, kind: 'Contingency', cls: 'mid' },
  { h: '¬p ∨ q', f: (p: boolean, q: boolean) => !p || q, kind: 'Contingency', cls: 'mid' },
];
const TAUT_TXT: ReactNode[] = [
  'Four rows give every combination of p and q. Now test four statements.',
  <>p ∨ ¬p is T in every row: a <b>tautology</b>. (“It is raining or it is not raining.”)</>,
  <>p ∧ ¬p is F in every row: a <b>contradiction</b>. (It cannot rain and not rain at the same time.)</>,
  <>p → q is sometimes T and sometimes F: a <b>contingency</b>.</>,
  <>¬p ∨ q gives exactly the same column as p → q, so they are logically <b>equivalent</b>: p → q ≡ ¬p ∨ q.</>,
];

export function TautViz() {
  const v = useSteps(5, (s) => (s === 0 ? 2800 : 3800));
  const s = v.step;
  return (
    <VizFrame v={v} caption={TAUT_TXT[s]}>
      <TruthTable heads={['p', 'q', ...TAUT.map((t) => t.h)]} stagger
        rows={ROWS2.map(([p, q]) => [p, q, ...TAUT.map((t) => t.f(p, q))])}
        show={(_, c) => c < 2 || c - 1 <= s}
        colCls={['in', 'in', ...TAUT.map((_, i) => (s === 4 && i >= 2 ? 'pa' : i + 1 === s ? 'key' : undefined))]}
        foot={<tr><td colSpan={2} />{TAUT.map((t, i) => <td key={t.h} className={i + 1 <= s ? `kind ${t.cls}` : undefined}>{i + 1 <= s ? t.kind : ''}</td>)}</tr>} />
      {s === 4 && <div className="eqbadge">p → q ≡ ¬p ∨ q</div>}
    </VizFrame>
  );
}

/* ---------- Logic laws ---------- */

interface Law {
  tab: string; name: string; vars: string[]; f: (...v: boolean[]) => boolean; forms: string[]; states: Tok[][]; notes: ReactNode[];
}
const OPEN = tk('l', '(');
const CLOSE = tk('r', ')');
const LAWS: Law[] = [
  {
    tab: 'De Morgan ∧', name: 'De Morgan’s law', vars: ['p', 'q'], f: (p, q) => !(p && q), forms: ['¬(p ∧ q)', '¬p ∨ ¬q'],
    states: [
      [neg('n1'), OPEN, tk('p'), tk('op', '∧', 'op'), tk('q'), CLOSE],
      [neg('n1'), tk('p'), tk('op', '∨', 'hl'), neg('n2'), tk('q')],
    ],
    notes: [
      <>Start with <b>¬(p ∧ q)</b>, a NOT of an AND. In real life: “NOT (tea AND coffee)”.</>,
      <>The ¬ moves inside onto each letter, and <b>∧ flips to ∨</b>: ¬p ∨ ¬q, “no tea OR no coffee”. The table shows both sides agree in every row.</>,
    ],
  },
  {
    tab: 'De Morgan ∨', name: 'De Morgan’s law', vars: ['p', 'q'], f: (p, q) => !(p || q), forms: ['¬(p ∨ q)', '¬p ∧ ¬q'],
    states: [
      [neg('n1'), OPEN, tk('p'), tk('op', '∨', 'op'), tk('q'), CLOSE],
      [neg('n1'), tk('p'), tk('op', '∧', 'hl'), neg('n2'), tk('q')],
    ],
    notes: [
      <>Now <b>¬(p ∨ q)</b>, a NOT of an OR: “NOT (tea OR coffee)”.</>,
      <>Same trick: the ¬ goes inside and <b>∨ flips to ∧</b>: ¬p ∧ ¬q, “no tea AND no coffee”.</>,
    ],
  },
  {
    tab: '¬¬p', name: 'Double negation', vars: ['p'], f: (p) => p, forms: ['¬(¬p)', 'p'],
    states: [
      [neg('n1'), OPEN, neg('n2'), tk('p'), CLOSE],
      [tk('p', 'p', 'hl')],
    ],
    notes: [
      <><b>¬(¬p)</b>: “It is not true that it is not raining.”</>,
      <>Two NOTs cancel out: <b>¬(¬p) ≡ p</b>. “It is raining.”</>,
    ],
  },
  {
    tab: 'Example', name: 'Worked example', vars: ['p', 'q'], f: (p, q) => !(p || !q), forms: ['¬(p ∨ ¬q)', '¬p ∧ ¬¬q', '¬p ∧ q'],
    states: [
      [neg('n1'), OPEN, tk('p'), tk('op', '∨', 'op'), neg('n2'), tk('q'), CLOSE],
      [neg('n1'), tk('p'), tk('op', '∧', 'hl'), neg('n3'), neg('n2'), tk('q')],
      [neg('n1'), tk('p'), tk('op', '∧', 'op'), tk('q', 'q', 'hl')],
    ],
    notes: [
      <>Simplify <b>¬(p ∨ ¬q)</b>.</>,
      <><b>De Morgan:</b> push the ¬ inside and flip ∨ to ∧. q already had a ¬, so now it has two: ¬¬q.</>,
      <><b>Double negation:</b> ¬¬q = q. Answer: ¬(p ∨ ¬q) ≡ ¬p ∧ q.</>,
    ],
  },
];
const LAW_STEPS = LAWS.flatMap((l, li) => l.states.map((_, si) => [li, si] as const));
const LAW_TABS = LAWS.map((l, i) => ({ label: l.tab, at: LAW_STEPS.findIndex(([li]) => li === i) }));

export function LawsViz() {
  const v = useSteps(LAW_STEPS.length, 3600);
  const [li, si] = LAW_STEPS[v.step];
  const law = LAWS[li];
  const cols = [{ h: law.forms[0], f: law.f }, ...(si > 0 ? [{ h: law.forms[si], f: law.f, cls: 'key' }] : [])];
  return (
    <VizFrame v={v} caption={law.notes[si]} tabs={LAW_TABS}>
      <div className="vrow">
        <span className="chip name">{law.name}</span>
        {si > 0 && <span className="chip good">✓ same value in every row</span>}
      </div>
      <Morph key={li} states={law.states} at={si} />
      <ProofTable key={`${li}-${si}`} vars={law.vars} cols={cols} />
    </VizFrame>
  );
}

/* ---------- From logic to digital circuits ---------- */

function SvgSwitch({ x, y, on, name }: { x: number; y: number; on: boolean; name: string }) {
  return (
    <g className={`sw${on ? ' on' : ''}`}>
      <line x1={x} y1={y} x2={x + 40} y2={y} style={{ transformOrigin: `${x}px ${y}px`, transform: on ? 'rotate(0deg)' : 'rotate(-30deg)' }} />
      <circle cx={x} cy={y} r={3.5} />
      <circle cx={x + 40} cy={y} r={3.5} />
      <text x={x + 20} y={y + 22} textAnchor="middle">{name} = {n01(on)}</text>
    </g>
  );
}

function Battery({ x, y }: { x: number; y: number }) {
  return (
    <g className="batt">
      <line x1={x - 12} y1={y} x2={x + 12} y2={y} />
      <line className="short" x1={x - 6} y1={y + 12} x2={x + 6} y2={y + 12} />
    </g>
  );
}

const DIG_TXT = [
  'A = 0, B = 0: both switches are open. No current can flow, so A · B = 0 and A + B = 0.',
  'A = 0, B = 1: in series, the open switch A blocks the only path, so A · B = 0. In parallel, current flows through B, so A + B = 1.',
  'A = 1, B = 0: in series, B blocks the path, so A · B = 0. In parallel, current flows through A, so A + B = 1.',
  'A = 1, B = 1: every switch is closed. Both lamps light: A · B = 1 and A + B = 1.',
];

export function DigViz() {
  const v = useSteps(4, 3200);
  const [a, b] = BITS2[v.step];
  const go = (A: boolean, B: boolean) => v.go((A ? 2 : 0) + (B ? 1 : 0));
  const and = a && b;
  const or = a || b;
  return (
    <VizFrame v={v} caption={DIG_TXT[v.step]}>
      <div className="vrow">
        <Toggle name="A" bit on={a} onClick={() => go(!a, b)} />
        <Toggle name="B" bit on={b} onClick={() => go(a, !b)} />
      </div>
      <div className="dig">
        <div className="circ-card">
          <svg viewBox="0 0 300 140" role="img" aria-label={`Series circuit: switches A and B in a row. The lamp is ${and ? 'on' : 'off'}.`}>
            <Wire d="M24 64V30H70" on={and} flow />
            <Wire d="M110 30H150" on={and} flow />
            <Wire d="M190 30H226" on={and} flow />
            <Wire d="M254 30H280V122H24V76" on={and} flow />
            <Battery x={24} y={64} />
            <SvgSwitch x={70} y={30} on={a} name="A" />
            <SvgSwitch x={150} y={30} on={b} name="B" />
            <Bulb cx={240} cy={30} on={and} />
          </svg>
          <p><b>Series = AND.</b> Both must be closed. <code>A · B = {n01(and)}</code></p>
        </div>
        <div className="circ-card">
          <svg viewBox="0 0 300 150" role="img" aria-label={`Parallel circuit: switches A and B side by side. The lamp is ${or ? 'on' : 'off'}.`}>
            <Wire d="M24 74V30H60" on={or} flow />
            <Wire d="M60 30H90" on={a} flow />
            <Wire d="M130 30H170" on={a} flow />
            <Wire d="M60 30V95H90" on={b} flow />
            <Wire d="M130 95H170V30" on={b} flow />
            <Wire d="M170 30H226" on={or} flow />
            <Wire d="M254 30H280V138H24V86" on={or} flow />
            <circle className="jn" cx={60} cy={30} r={3.5} />
            <circle className="jn" cx={170} cy={30} r={3.5} />
            <Battery x={24} y={74} />
            <SvgSwitch x={90} y={30} on={a} name="A" />
            <SvgSwitch x={90} y={95} on={b} name="B" />
            <Bulb cx={240} cy={30} on={or} />
          </svg>
          <p><b>Parallel = OR.</b> Either one is enough. <code>A + B = {n01(or)}</code></p>
        </div>
      </div>
      <div className="symmap" aria-label="Symbol changes">
        <span>∧ → ·</span><span>∨ → +</span><span>¬ → &apos;</span><span>T → 1</span><span>F → 0</span>
      </div>
    </VizFrame>
  );
}

/* ---------- Reading and drawing circuits ---------- */

const CIRC_BUILD: ReactNode[] = [
  <>Let’s build <b>F = (A + B) · C&apos;</b> one gate at a time: brackets first, then NOT, then AND.</>,
  <>Step 1: an <b>OR gate</b> takes A and B and gives <b>A + B</b>.</>,
  <>Step 2: a <b>NOT gate</b> flips C and gives <b>C&apos;</b>.</>,
  <>Step 3: an <b>AND gate</b> joins them: F = (A + B) · C&apos;. Now let’s feed it some inputs.</>,
];

export function CircViz() {
  const v = useSteps(12, (s) => (s < 4 ? 2800 : 2400));
  const s = v.step;
  const sim = s >= 4;
  const [a, b, c] = sim ? BITS3[s - 4] : [false, false, false];
  const or = a || b;
  const nc = !c;
  const f = or && nc;
  const on = (x: boolean) => sim && x;
  const go = (A: boolean, B: boolean, C: boolean) => v.go(4 + (A ? 4 : 0) + (B ? 2 : 0) + (C ? 1 : 0));
  const caption = sim
    ? <>A = {n01(a)}, B = {n01(b)}, C = {n01(c)}: A + B = {n01(or)}, C&apos; = {n01(nc)}, so F = {n01(or)} · {n01(nc)} = <b>{n01(f)}</b>.{f ? ' The lamp is on.' : ''}</>
    : CIRC_BUILD[s];
  return (
    <VizFrame v={v} caption={caption}>
      <div className="vrow">
        <Toggle name="A" bit on={a} onClick={() => go(!a, b, c)} />
        <Toggle name="B" bit on={b} onClick={() => go(a, !b, c)} />
        <Toggle name="C" bit on={c} onClick={() => go(a, b, !c)} />
      </div>
      <svg className="circ" viewBox="0 0 430 190" role="img" aria-label="Circuit for F = (A + B) · C': an OR gate and a NOT gate feeding an AND gate">
        <text x={10} y={44}>A</text>
        <text x={10} y={84}>B</text>
        <text x={10} y={154}>C</text>
        <Wire d="M26 40H40" on={on(a)} />
        <Wire d="M26 80H40" on={on(b)} />
        <Wire d="M26 150H40" on={on(c)} />
        {s >= 1 && (
          <g className="appear">
            <Wire draw d="M40 40H110V50H144" on={on(a)} />
            <Wire draw d="M40 80H110V70H144" on={on(b)} />
            <Wire draw d="M184 60H240V95H280" on={on(or)} delay={0.15} />
            <Gate t="or" x={140} y={40} on={on(or)} />
            <text className="lbl" x={212} y={52} textAnchor="middle">A + B</text>
          </g>
        )}
        {s >= 2 && (
          <g className="appear">
            <Wire draw d="M40 150H140" on={on(c)} />
            <Wire draw d="M174 150H240V115H280" on={on(nc)} delay={0.15} />
            <NotGate x={140} cy={150} on={on(nc)} />
            <text className="lbl" x={207} y={142} textAnchor="middle">C&apos;</text>
          </g>
        )}
        {s >= 3 && (
          <g className="appear">
            <Wire draw d="M324 105H372" on={on(f)} delay={0.3} />
            <Gate t="and" x={280} y={85} on={on(f)} />
            <text className="lbl" x={352} y={84} textAnchor="middle">F</text>
            <Bulb cx={392} cy={105} on={on(f)} r={13} />
          </g>
        )}
        {sim && (
          <g>
            <Bit x={62} y={40} v={a} />
            <Bit x={62} y={80} v={b} />
            <Bit x={62} y={150} v={c} />
            <Bit x={240} y={78} v={or} />
            <Bit x={240} y={133} v={nc} />
          </g>
        )}
      </svg>
    </VizFrame>
  );
}

/* ---------- Boolean algebra laws ---------- */

interface Simp { tab: string; vars: string[]; f: (...v: boolean[]) => boolean; forms: string[]; laws: string[]; states: Tok[][] }
const PLUS = tk('pl', '+', 'op');
const SIMPS: Simp[] = [
  {
    tab: "AB + AB'", vars: ['A', 'B'], f: (a, b) => (a && b) || (a && !b),
    forms: ["AB + AB'", "A(B + B')", 'A · 1', 'A'],
    laws: ['', "Distributive: pull out the common A", "Complement: B + B' = 1", 'Identity: A · 1 = A'],
    states: [
      [tk('a1', 'A'), tk('b1', 'B'), PLUS, tk('a2', 'A'), tk('b2', 'B'), tk('pr', "'")],
      [tk('a1', 'A'), tk('l', '('), tk('b1', 'B', 'hl'), tk('pl', '+', 'hl'), tk('b2', 'B', 'hl'), tk('pr', "'", 'hl'), tk('r', ')')],
      [tk('a1', 'A'), tk('dot', '·', 'op'), tk('one', '1', 'hl')],
      [tk('a1', 'A', 'hl')],
    ],
  },
  {
    tab: 'A + AB', vars: ['A', 'B'], f: (a, b) => a || (a && b),
    forms: ['A + AB', 'A(1 + B)', 'A · 1', 'A'],
    laws: ['', 'Distributive: A = A · 1, then pull out A', 'Null: 1 + B = 1', 'Identity: A · 1 = A'],
    states: [
      [tk('a1', 'A'), PLUS, tk('a2', 'A'), tk('b', 'B')],
      [tk('a1', 'A'), tk('l', '('), tk('one', '1', 'hl'), tk('pl', '+', 'hl'), tk('b', 'B', 'hl'), tk('r', ')')],
      [tk('a1', 'A'), tk('dot', '·', 'op'), tk('one', '1', 'hl')],
      [tk('a1', 'A', 'hl')],
    ],
  },
  {
    tab: "(A')' + 0", vars: ['A'], f: (a) => a,
    forms: ["(A')' + 0", 'A + 0', 'A'],
    laws: ['', "Double complement: (A')' = A", 'Identity: A + 0 = A'],
    states: [
      [tk('l', '('), tk('a', 'A'), tk('p1', "'"), tk('r', ')'), tk('p2', "'"), PLUS, tk('z', '0')],
      [tk('a', 'A', 'hl'), PLUS, tk('z', '0')],
      [tk('a', 'A', 'hl')],
    ],
  },
];
const SIMP_STEPS = SIMPS.flatMap((x, xi) => x.states.map((_, si) => [xi, si] as const));
const SIMP_TABS = SIMPS.map((x, i) => ({ label: x.tab, at: SIMP_STEPS.findIndex(([xi]) => xi === i) }));

export function BoolViz() {
  const v = useSteps(SIMP_STEPS.length, (s) => (SIMP_STEPS[s][1] === 0 ? 2600 : 3400));
  const [xi, si] = SIMP_STEPS[v.step];
  const x = SIMPS[xi];
  const last = si === x.states.length - 1;
  const cols = [{ h: x.forms[0], f: x.f }, ...(si > 0 ? [{ h: x.forms[si], f: x.f, cls: 'key' }] : [])];
  const caption = si === 0
    ? <>Simplify <b>{x.forms[0]}</b> one law at a time.</>
    : <><b>{x.laws[si]}.</b> Now it is {x.forms[si]}.{last ? <> The simplest form is <b>{x.forms[si]}</b>. The table proves nothing changed.</> : ''}</>;
  return (
    <VizFrame v={v} caption={caption} tabs={SIMP_TABS}>
      <div className="vrow">
        {si > 0 ? <span className="chip name">{x.laws[si]}</span> : <span className="chip">start</span>}
      </div>
      <Morph key={xi} states={x.states} at={si} />
      <ProofTable key={`${xi}-${si}`} vars={x.vars} cols={cols} bit />
    </VizFrame>
  );
}
