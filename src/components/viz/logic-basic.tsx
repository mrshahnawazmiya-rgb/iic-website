'use client';

import type { ReactNode } from 'react';

import { combos, Morph, neg, TF, tk, Toggle, TruthTable, useSteps, VizFrame, type Tok } from './core';

const ROWS2 = combos(2); // TT, TF, FT, FF
const rowOf = (p: boolean, q: boolean) => (p ? 0 : 2) + (q ? 0 : 1);

/* ---------- What is a proposition? ---------- */

const SENTENCES = [
  { s: 'Kathmandu is in Nepal.', bin: 0, why: 'It is a statement, and it is true.' },
  { s: '2 + 2 = 5', bin: 1, why: 'It is a statement. It is false, but it is still a proposition.' },
  { s: 'Close the door!', bin: 2, why: 'This is an order. You cannot call an order true or false.' },
  { s: 'Is it raining?', bin: 2, why: 'A question has no truth value.' },
  { s: 'Momo is the best food.', bin: 2, why: 'An opinion. People disagree, so it is not simply true or false.' },
  { s: '7 is a prime number.', bin: 0, why: 'A fact you can check, and it is true.' },
  { s: 'x + 1 = 5', bin: 2, why: 'It depends on x. Until x has a value, it is not a proposition.' },
];
const BINS = [
  { cls: 't', name: 'Proposition', sub: 'TRUE' },
  { cls: 'f', name: 'Proposition', sub: 'FALSE' },
  { cls: 'x', name: 'Not a proposition', sub: 'NO T/F' },
];

export function PropViz() {
  const v = useSteps(SENTENCES.length * 2, (s) => (s % 2 ? 3000 : 1900));
  const i = Math.floor(v.step / 2);
  const landed = v.step % 2 === 1;
  const it = SENTENCES[i];
  const caption = landed
    ? <><b>{it.bin === 2 ? 'Not a proposition.' : `Proposition, and it is ${it.bin === 0 ? 'TRUE' : 'FALSE'}.`}</b> {it.why}</>
    : <>“{it.s}” Can you say it is TRUE or FALSE?</>;
  return (
    <VizFrame v={v} caption={caption}>
      <div className="psort">
        <div key={i} className={`pcard2${landed ? ` in b${it.bin}` : ''}`}>{it.s}</div>
        <div className="pbins">
          {BINS.map((b, j) => (
            <div key={b.cls} className={`pbin ${b.cls}${landed && it.bin === j ? ' hit' : ''}`}>
              <span className="lamp" aria-hidden="true" />
              <b>{b.name}</b>
              <small>{b.sub}</small>
              <ul>
                {SENTENCES.slice(0, i).filter((x) => x.bin === j).slice(-2).map((x) => <li key={x.s}>{x.s}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </VizFrame>
  );
}

/* ---------- Connectives ---------- */

function connWhy(p: boolean, q: boolean) {
  return (
    <>
      ¬p = <TF v={!p} /> (the opposite of p).{' '}
      p ∧ q = <TF v={p && q} /> {p && q ? '(both are true)' : p || q ? `(${p ? 'q' : 'p'} is false)` : '(both are false)'}.{' '}
      p ∨ q = <TF v={p || q} /> {p || q ? `(${p && q ? 'both are' : p ? 'p is' : 'q is'} true)` : '(neither is true)'}.{' '}
      p ⊕ q = <TF v={p !== q} /> {p !== q ? '(exactly one is true)' : `(both are ${p ? 'true' : 'false'})`}.
    </>
  );
}

export function ConnViz() {
  const v = useSteps(4, 3400);
  const [p, q] = ROWS2[v.step];
  const lamps = [
    { h: '¬p', r: !p, d: 'NOT' },
    { h: 'p ∧ q', r: p && q, d: 'AND' },
    { h: 'p ∨ q', r: p || q, d: 'OR' },
    { h: 'p ⊕ q', r: p !== q, d: 'XOR' },
  ];
  return (
    <VizFrame v={v} caption={connWhy(p, q)}>
      <div className="vrow">
        <Toggle name="p" on={p} onClick={() => v.go(rowOf(!p, q))} />
        <Toggle name="q" on={q} onClick={() => v.go(rowOf(p, !q))} />
      </div>
      <div className="lamps">
        {lamps.map((l) => (
          <div key={l.h} className={`lampc${l.r ? ' on' : ''}`}>
            <span className="bulb2" aria-hidden="true" />
            <b>{l.h}</b>
            <small>{l.d}</small>
            <TF v={l.r} />
          </div>
        ))}
      </div>
      <TruthTable heads={['p', 'q', '¬p', 'p ∧ q', 'p ∨ q', 'p ⊕ q']} hi={v.step} colCls={['in', 'in']}
        rows={ROWS2.map(([a, b]) => [a, b, !a, a && b, a || b, a !== b])} />
    </VizFrame>
  );
}

/* ---------- Implication ---------- */

const IMP_TXT = [
  'You scored 90 and got the phone. The promise was kept, so p → q is T.',
  'You scored 90 but got no phone. This is the only way to break the promise, so p → q is F.',
  'You scored less, but got a phone anyway. Nothing was promised for this case, so the promise is not broken: T.',
  'You scored less and got no phone. The promise is not broken: T.',
];
const IMP_STAMP = ['Promise kept', 'Promise broken', 'Not broken', 'Not broken'];

export function ImpViz() {
  const v = useSteps(5, (s) => (s === 4 ? 4400 : 3200));
  const eq = v.step === 4;
  const row = eq ? 0 : v.step;
  const [p, q] = ROWS2[row];
  const r = !p || q;
  return (
    <VizFrame v={v}
      caption={eq ? <>Look at the last two columns: <b>p → q</b> and <b>¬p ∨ q</b> match in every row, so <b>p → q ≡ ¬p ∨ q</b>.</> : IMP_TXT[row]}>
      <p className="vquote">“If you score 90 <i>(p)</i>, I will buy you a phone <i>(q)</i>.”</p>
      {eq ? <div className="eqbadge">p → q ≡ ¬p ∨ q</div> : (
        <>
          <div className="vflow">
            <button type="button" className={`vnode ${p ? 'on' : 'off'}`} onClick={() => v.go(rowOf(!p, q))} aria-label="Flip p">
              <small>scored 90?</small><b>p</b><TF v={p} />
            </button>
            <svg className={`parrow${r ? '' : ' broken'}`} viewBox="0 0 70 24" aria-hidden="true"><path d="M4 12H62" /><path d="M54 5l9 7-9 7" /></svg>
            <button type="button" className={`vnode ${q ? 'on' : 'off'}`} onClick={() => v.go(rowOf(p, !q))} aria-label="Flip q">
              <small>got a phone?</small><b>q</b><TF v={q} />
            </button>
          </div>
          <div key={row} className={`stamp ${r ? 'ok' : 'bad'}`}>{IMP_STAMP[row]} · p → q = {r ? 'T' : 'F'}</div>
        </>
      )}
      <TruthTable heads={eq ? ['p', 'q', 'p → q', '¬p ∨ q'] : ['p', 'q', 'p → q']}
        rows={ROWS2.map(([a, b]) => (eq ? [a, b, !a || b, !a || b] : [a, b, !a || b]))}
        hi={eq ? undefined : row} colCls={['in', 'in', 'key', 'key']} />
    </VizFrame>
  );
}

/* ---------- Biconditional ---------- */

const BIC_TXT = [
  'Both true: same value, so p ↔ q = T. (You scored 40+ and you passed.)',
  'p true, q false: different values, so p ↔ q = F. (You scored 40+ but did not pass: the rule is broken.)',
  'p false, q true: different values, so p ↔ q = F. (You passed without 40+: the rule is broken.)',
  'Both false: same value, so p ↔ q = T. (Under 40 and you did not pass, just as the rule says.)',
];

export function BicViz() {
  const v = useSteps(4, 3200);
  const [p, q] = ROWS2[v.step];
  const same = p === q;
  return (
    <VizFrame v={v} caption={BIC_TXT[v.step]}>
      <p className="vquote">“You pass <i>(q)</i> if and only if you score 40 or more <i>(p)</i>.”</p>
      <div className="bic">
        <Toggle name="p" on={p} onClick={() => v.go(rowOf(!p, q))} />
        <div className={`blink ${same ? 'same' : 'diff'}`} aria-hidden="true"><span>{same ? '=' : '≠'}</span></div>
        <Toggle name="q" on={q} onClick={() => v.go(rowOf(p, !q))} />
      </div>
      <div className="vparts">
        <span>p → q = <TF v={!p || q} /></span>
        <span>q → p = <TF v={!q || p} /></span>
        <span className="res">both? p ↔ q = <TF v={same} /></span>
      </div>
      <TruthTable heads={['p', 'q', 'p → q', 'q → p', 'p ↔ q']} hi={v.step} colCls={['in', 'in', undefined, undefined, 'key']}
        rows={ROWS2.map(([a, b]) => [a, b, !a || b, !b || a, a === b])} />
    </VizFrame>
  );
}

/* ---------- Converse, inverse, contrapositive ---------- */

const ARROW = tk('ar', '→', 'op');
const CCI_TOK: Tok[][] = [
  [tk('p'), ARROW, tk('q')],
  [tk('q'), ARROW, tk('p')],
  [neg('np'), tk('p'), ARROW, neg('nq'), tk('q')],
  [neg('nq'), tk('q'), ARROW, neg('np'), tk('p')],
];
const CCI = [
  { name: 'Original', how: 'p → q', same: true, ex: '“If it rains, the road is wet.”',
    cap: 'Start from p → q, with p = “it rains” and q = “the road is wet”.' },
  { name: 'Converse', how: 'swap p and q', same: false, ex: '“If the road is wet, it rained.”',
    cap: 'Converse: swap p and q. Not always true: someone may have washed the road. Its column does not match p → q.' },
  { name: 'Inverse', how: 'negate both', same: false, ex: '“If it does not rain, the road is not wet.”',
    cap: 'Inverse: put ¬ on both. Also not always true, because the road can be wet for another reason.' },
  { name: 'Contrapositive', how: 'swap and negate', same: true, ex: '“If the road is not wet, it did not rain.”',
    cap: 'Contrapositive: swap AND negate. Its column is exactly the same as p → q, so it always means the same thing.' },
];
const CCI_COLS = ['p → q', 'q → p', '¬p → ¬q', '¬q → ¬p'];
const CCI_PAIR = ['pa', 'pb', 'pb', 'pa'];

export function CciViz() {
  const v = useSteps(5, (s) => (s === 4 ? 4800 : 3400));
  const sum = v.step === 4;
  const k = sum ? 0 : v.step;
  return (
    <VizFrame v={v} tabs={[...CCI.map((c, i) => ({ label: c.name, at: i })), { label: 'Pairs', at: 4 }]}
      caption={sum
        ? <>Two pairs always agree: <b>p → q ≡ ¬q → ¬p</b> (original and contrapositive) and <b>q → p ≡ ¬p → ¬q</b> (converse and inverse).</>
        : CCI[k].cap}>
      {sum ? (
        <div className="pairs">
          <div className="pair a"><small>original ≡ contrapositive</small>p → q ≡ ¬q → ¬p</div>
          <div className="pair b"><small>converse ≡ inverse</small>q → p ≡ ¬p → ¬q</div>
        </div>
      ) : (
        <>
          <div className="vrow">
            <span className="chip name">{CCI[k].name}</span>
            <span className="chip">{CCI[k].how}</span>
            {k > 0 && <span className={`chip ${CCI[k].same ? 'good' : 'bad'}`}>{CCI[k].same ? '✓ same as the original' : '✗ not the same'}</span>}
          </div>
          <Morph states={CCI_TOK} at={k} />
          <p className="vquote">{CCI[k].ex}</p>
        </>
      )}
      <TruthTable heads={['p', 'q', ...CCI_COLS]}
        rows={ROWS2.map(([a, b]) => [a, b, !a || b, !b || a, a || !b, b || !a])}
        show={(_, c) => c < 2 || sum || c - 2 <= k}
        colCls={['in', 'in', ...CCI_COLS.map((_, i) => (sum ? CCI_PAIR[i] : i === k ? 'key' : undefined))]} />
    </VizFrame>
  );
}

/* ---------- Building truth tables ---------- */

const TT_ROWS = ROWS2.map(([p, q]) => [p, q, p || q, !p, (p || q) && !p]);
/** The step at which cell (r, c) gets filled in. */
const ttStep = (r: number, c: number) => (c === 0 ? 1 : c === 1 ? 2 : 3 + (c - 2) * 4 + r);
const TT_NEEDS: Record<number, number[]> = { 2: [0, 1], 3: [0], 4: [2, 3] };

export function TtViz() {
  const v = useSteps(16, (s) => (s === 0 ? 3200 : s === 15 ? 4600 : s < 3 ? 2600 : 1600));
  const s = v.step;
  const cur = s >= 3 && s <= 14 ? [(s - 3) % 4, 2 + Math.floor((s - 3) / 4)] : null;
  let caption: ReactNode;
  if (s === 0) caption = <>There are 2 variables, so we need <b>2² = 4 rows</b>. (3 variables would need 2³ = 8.)</>;
  else if (s === 1) caption = <>Column p: the first half is T, the second half is F.</>;
  else if (s === 2) caption = <>Column q: alternate T, F, T, F. Now every combination appears exactly once.</>;
  else if (cur) {
    const [r, c] = cur;
    const [p, q, o, n, a] = TT_ROWS[r];
    caption = c === 2 ? <>Row {r + 1}: p ∨ q = <TF v={p} /> ∨ <TF v={q} /> = <TF v={o} /></>
      : c === 3 ? <>Row {r + 1}: ¬p = ¬<TF v={p} /> = <TF v={n} /></>
        : <>Row {r + 1}: (p ∨ q) ∧ ¬p = <TF v={o} /> ∧ <TF v={n} /> = <TF v={a} /></>;
  } else caption = <>Done! Only row 3 (p = F, q = T) makes <b>(p ∨ q) ∧ ¬p</b> true.</>;

  return (
    <VizFrame v={v} caption={caption}>
      <div className="vrow">
        <span className="chip name">(p ∨ q) ∧ ¬p</span>
        <span className="chip">n = 2 → 2² = 4 rows</span>
      </div>
      <TruthTable heads={['p', 'q', 'p ∨ q', '¬p', '(p ∨ q) ∧ ¬p']} rows={TT_ROWS} stagger
        show={(r, c) => s >= ttStep(r, c)}
        cellCls={(r, c) => (cur && r === cur[0] ? (c === cur[1] ? 'cur' : TT_NEEDS[cur[1]].includes(c) ? 'src' : undefined) : undefined)}
        colCls={[s === 1 ? 'in key' : 'in', s === 2 ? 'in key' : 'in', undefined, undefined, 'key']}
        hi={s === 15 ? 2 : undefined} />
    </VizFrame>
  );
}
