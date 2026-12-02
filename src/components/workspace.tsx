'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { LEVEL_NAME, type Problem, type SubjectKey } from '@/lib/data';
import { answerText, checkBool, checkNum, compareOutput, numUnitLabel, type Verdict } from '@/lib/check';
import { highlightJava } from '@/lib/highlight';
import { toast, useProgress } from '@/lib/progress';

import { CodeEditor } from './code-editor';
import { CopyButton } from './copy-button';

type Props = { subject: SubjectKey; subjectLabel: string; problem: Problem; modTitle: string; prevId?: number; nextId?: number };

function VerdictBox({ v, children }: { v: Verdict; children?: React.ReactNode }) {
  return (
    <div className={`verdict ${v.kind}`}>
      <b className="v">{v.title}</b>
      {v.body && <p dangerouslySetInnerHTML={{ __html: v.body }} />}
      {children}
    </div>
  );
}

/* ---------- AI helper (calls the site's own /api/review route) ---------- */
type AiResult =
  | { mode: 'code'; verdict: 'correct' | 'almost' | 'incorrect'; compiles?: boolean; summary?: string; issues?: string[]; tip?: string }
  | { mode: 'essay'; score: number; good?: string[]; missing?: string[]; tip?: string }
  | { mode: 'explain'; text: string };

function useAi() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    fetch('/api/review').then((r) => r.json()).then((d) => setEnabled(!!d.enabled)).catch(() => setEnabled(false));
  }, []);
  return enabled;
}
async function askAi(body: Record<string, unknown>, signal: AbortSignal): Promise<AiResult> {
  const r = await fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'The review service is unavailable right now.');
  return d as AiResult;
}

function AiResultView({ r }: { r: AiResult }) {
  if (r.mode === 'explain') return <div className="verdict"><p className="aiout" style={{ whiteSpace: 'pre-wrap' }}>{r.text}</p></div>;
  if (r.mode === 'essay') {
    const sc = Math.max(0, Math.min(10, Number(r.score) || 0));
    return (
      <div className={`verdict ${sc >= 7 ? 'good' : sc >= 4 ? 'mid' : 'bad'}`}>
        <b className="v">Score: {sc} / 10</b>
        {!!r.good?.length && <><p><b>What you got right</b></p><ul>{r.good.slice(0, 6).map((x, i) => <li key={i}>{x}</li>)}</ul></>}
        {!!r.missing?.length && <><p><b>What is missing</b></p><ul>{r.missing.slice(0, 6).map((x, i) => <li key={i}>{x}</li>)}</ul></>}
        {r.tip && <p>Tip: {r.tip}</p>}
      </div>
    );
  }
  const cls = r.verdict === 'correct' ? 'good' : r.verdict === 'almost' ? 'mid' : 'bad';
  return (
    <div className={`verdict ${cls}`}>
      <b className="v">{r.verdict === 'correct' ? '✓ Correct' : r.verdict === 'almost' ? '◐ Almost there' : '✗ Not correct yet'}{r.compiles === false ? ' · does not compile' : ''}</b>
      {r.summary && <p>{r.summary}</p>}
      {!!r.issues?.length && <ul>{r.issues.slice(0, 8).map((x, i) => <li key={i}>{x}</li>)}</ul>}
      {r.tip && <p>Next step: {r.tip}</p>}
    </div>
  );
}

export function Workspace({ subject, subjectLabel, problem: p, modTitle, prevId, nextId }: Props) {
  const router = useRouter();
  const { state, markSolved, setDraft, ready } = useProgress();
  const solved = state[subject].solved.includes(p.id);
  const aiEnabled = useAi();
  const [ai, setAi] = useState<{ busy: boolean; result?: AiResult; error?: string }>({ busy: false });
  const ctl = useRef<AbortController | null>(null);
  const [help, setHelp] = useState<'none' | 'hint' | 'answer'>('none');

  const win = () => { if (markSolved(subject, p.id)) toast(`Problem #${p.id} solved!`); };

  // keyboard: ← / → for previous / next when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key === 'ArrowLeft' && prevId) router.push(`/${subject}/practice/${prevId}`);
      if (e.key === 'ArrowRight' && nextId) router.push(`/${subject}/practice/${nextId}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router, subject, prevId, nextId]);
  useEffect(() => () => ctl.current?.abort(), []);

  const runAi = async (body: Record<string, unknown>, onCorrect?: (r: AiResult) => boolean) => {
    ctl.current?.abort();
    const c = new AbortController(); ctl.current = c;
    setAi({ busy: true });
    try {
      const r = await askAi({ subject, problemId: p.id, ...body }, c.signal);
      setAi({ busy: false, result: r });
      if (onCorrect?.(r)) win();
    } catch (e) {
      if ((e as Error).name === 'AbortError') setAi({ busy: false, error: 'Stopped.' });
      else setAi({ busy: false, error: (e as Error).message });
    }
  };
  const AiBlock = () => (
    <>
      {ai.busy && <div className="verdict"><b className="v">Thinking…</b><p>Claude is reading it now.</p></div>}
      {ai.error && <VerdictBox v={{ kind: 'mid', title: ai.error }} />}
      {ai.result && <AiResultView r={ai.result} />}
    </>
  );

  return (
    <article className="work" style={{ marginTop: 18 }}>
      <div className="whead">
        <span className="tag">#{p.id}</span>
        <span className={`tag ${p.lvl}`}>{LEVEL_NAME[p.lvl]}</span>
        <span className="tag">{modTitle}</span>
        {ready && solved && <span className="tag ok">Solved ✓</span>}
      </div>
      <h1 style={{ fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: 'clamp(24px,3.4vw,34px)', margin: '12px 0 6px' }}>{p.t}</h1>
      <p className="task" dangerouslySetInnerHTML={{ __html: p.task }} />
      <Link className="learnlink" href={`/${subject}/learn/${p.mod}`}>Need a refresher? Read “{modTitle}”</Link>

      {!ready ? <p className="empty-note">Loading your saved work…</p> : p.type === 'code'
        ? <CodePanel {...{ subject, p, setDraft, draft: state[subject].drafts[String(p.id)], win, aiEnabled, runAi, ai, AiBlock, stop: () => ctl.current?.abort() }} />
        : <QaPanel {...{ subject, p, setDraft, draft: state[subject].drafts['e' + p.id], win, help, setHelp, aiEnabled, runAi, AiBlock, busy: ai.busy, stop: () => ctl.current?.abort(), subjectLabel }} />}

      <div className="wnav">
        {prevId ? <Link className="btn sm" href={`/${subject}/practice/${prevId}`}>← Previous</Link> : <span />}
        <Link className="btn sm" href={`/${subject}/practice`}>All problems</Link>
        {nextId ? <Link className="btn sm" href={`/${subject}/practice/${nextId}`}>Next →</Link> : <span />}
      </div>
    </article>
  );
}

/* ---------- Java code problems ---------- */
function CodePanel({ subject, p, setDraft, draft, win, aiEnabled, runAi, ai, AiBlock, stop }: {
  subject: SubjectKey; p: Extract<Problem, { type: 'code' }>; setDraft: (k: SubjectKey, key: string, v: string | null) => void; draft?: string;
  win: () => void; aiEnabled: boolean | null; runAi: (b: Record<string, unknown>, ok?: (r: AiResult) => boolean) => void; ai: { busy: boolean }; AiBlock: () => React.ReactElement; stop: () => void;
}) {
  const [code, setCode] = useState(draft ?? p.starter);
  const [tab, setTab] = useState<'out' | 'ai' | 'help'>('out');
  const [mine, setMine] = useState('');
  const [res, setRes] = useState<ReturnType<typeof compareOutput> | null>(null);
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  const saveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const change = (v: string) => {
    setCode(v);
    if (saveT.current) clearTimeout(saveT.current);
    saveT.current = setTimeout(() => setDraft(subject, String(p.id), v), 300);
  };

  return (
    <>
      <div className="io">
        <div><h5>{p.inp ? 'INPUT TO TYPE' : 'INPUT'}</h5><pre>{p.inp || 'No input needed'}</pre></div>
        <div><h5>EXPECTED OUTPUT</h5><pre>{p.out}</pre></div>
      </div>
      <div className="edwrap">
        <div className="edbar">
          <span className="file"><i />Main.java</span>
          <CopyButton text={code} />
          <button type="button" onClick={() => { setCode(p.starter); setDraft(subject, String(p.id), null); toast('Code reset to the starter'); }}>Reset</button>
        </div>
        <CodeEditor value={code} onChange={change} />
        <div className="edhelp">Tab indents · Enter keeps indentation · Esc then Tab leaves the editor · your code saves automatically</div>
      </div>
      <div className="tabs" role="tablist">
        {([['out', 'Check my output'], ['ai', 'Ask Claude to review'], ['help', 'Hint & solution']] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'out' && (
        <div className="panel">
          <p>Run your code in IntelliJ, VS Code or any online Java compiler. If the problem has input, type that input in. Then paste exactly what your program printed:</p>
          <textarea id="myout" value={mine} onChange={(e) => setMine(e.target.value)} placeholder="Paste your program's output here" aria-label="Your program's output" />
          <div className="row">
            <button type="button" className="btn primary sm" onClick={() => { const r = compareOutput(mine, p.out); setRes(r); if (r.ok && !r.empty) win(); }}>Check output</button>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Spaces at the end of lines are ignored.</span>
          </div>
          {res && (res.empty
            ? <VerdictBox v={{ kind: 'mid', title: 'Nothing to check yet', body: 'Paste the output your program printed, then press Check output.' }} />
            : res.ok
              ? <VerdictBox v={{ kind: 'good', title: '✓ Correct output', body: 'Your output matches exactly. Problem marked as solved.' }} />
              : (
                <VerdictBox v={{ kind: 'bad', title: '✗ Not quite', body: `The first difference is on line ${res.firstBad + 1}. Check spelling, spaces between words and capital letters.` }}>
                  <div className="diff"><table><tbody>
                    <tr><th>#</th><th>Expected</th><th>Yours</th></tr>
                    {res.rows.map((r) => <tr key={r.n} className={r.bad ? 'x' : ''}><td className="ln">{r.n}</td><td>{r.exp || '(nothing)'}</td><td>{r.got || '(nothing)'}</td></tr>)}
                  </tbody></table></div>
                </VerdictBox>
              ))}
        </div>
      )}
      {tab === 'ai' && (
        <div className="panel">
          {aiEnabled === false
            ? <p>AI review is switched off on this site. Ask the site owner to add an Anthropic API key, or use Check my output.</p>
            : <p>Claude reads your code, works out what it would print for this input and tells you if it is right, without giving away the full answer.</p>}
          <div className="row">
            <button type="button" className="btn primary sm" disabled={!aiEnabled || ai.busy}
              onClick={() => runAi({ mode: 'code', code }, (r) => r.mode === 'code' && r.verdict === 'correct')}>Review my code</button>
            {ai.busy && <button type="button" className="btn sm" onClick={stop}>Stop</button>}
          </div>
          <AiBlock />
        </div>
      )}
      {tab === 'help' && (
        <div className="panel">
          <div className="row" style={{ marginTop: 0 }}>
            <button type="button" className="btn sm" onClick={() => setHint(true)}>Show hint</button>
            <button type="button" className="btn sm" onClick={() => setSol((s) => !s)}>{sol ? 'Hide solution' : 'Show solution'}</button>
          </div>
          {hint && <div className="hintbox"><b>Hint:</b> {p.hint}</div>}
          {sol && (
            <div className="reveal">
              <p style={{ margin: '12px 0 0', color: 'var(--muted)', fontSize: 14.5 }}>One correct answer. Yours can be different and still be right.</p>
              <div className="code"><CopyButton text={p.sol} className="copy" /><pre><code dangerouslySetInnerHTML={{ __html: highlightJava(p.sol) }} /></pre></div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

/* ---------- MCQ, number, Boolean and written problems ---------- */
function QaPanel({ subject, p, setDraft, draft, win, help, setHelp, aiEnabled, runAi, AiBlock, busy, stop }: {
  subject: SubjectKey; p: Exclude<Problem, { type: 'code' }>; setDraft: (k: SubjectKey, key: string, v: string | null) => void; draft?: string;
  win: () => void; help: 'none' | 'hint' | 'answer'; setHelp: (h: 'none' | 'hint' | 'answer') => void; aiEnabled: boolean | null;
  runAi: (b: Record<string, unknown>, ok?: (r: AiResult) => boolean) => void; AiBlock: () => React.ReactElement; busy: boolean; stop: () => void; subjectLabel: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [val, setVal] = useState(p.type === 'essay' ? draft ?? '' : '');
  const [v, setV] = useState<Verdict | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const check = () => {
    if (p.type === 'num') { const r = checkNum(p, val); setV(r); if (r.kind === 'good') win(); }
    if (p.type === 'bool') { const r = checkBool(p, val); setV(r); if (r.kind === 'good') win(); }
  };
  const key = (k: string) => {
    if (k === '⌫') setVal((s) => s.trimEnd().slice(0, -1)); else setVal((s) => s + k);
    input.current?.focus();
  };

  return (
    <>
      <div className="qa">
        {p.type === 'mcq' && (
          <div className="opts">
            {p.opts.map((o, i) => {
              const done = picked !== null;
              const cls = done && i === p.a ? 'right' : done && i === picked ? 'wrong' : '';
              return (
                <button key={i} type="button" className={`opt ${cls}`} disabled={done}
                  onClick={() => { setPicked(i); const ok = i === p.a; setV(ok ? { kind: 'good', title: '✓ Correct', body: p.why } : { kind: 'bad', title: '✗ Not this one', body: 'The green option is correct. ' + p.why }); if (ok) win(); }}>
                  <span className="k">{'ABCD'[i]}</span><span dangerouslySetInnerHTML={{ __html: o }} />
                </button>
              );
            })}
            {picked !== null && picked !== p.a && <button type="button" className="btn sm" style={{ justifySelf: 'start' }} onClick={() => { setPicked(null); setV(null); }}>Try again</button>}
          </div>
        )}
        {(p.type === 'num' || p.type === 'bool') && (
          <>
            <div className="ansrow">
              <input ref={input} id="ansin" className="ans" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } }}
                autoComplete="off" spellCheck={false} placeholder={p.type === 'bool' ? "e.g. A'B + C" : 'Your answer'} aria-label="Your answer"
                inputMode={p.type === 'num' && p.base === 10 ? 'decimal' : 'text'} />
              {p.type === 'num' && <span className="unit">{numUnitLabel(p)}</span>}
              <button type="button" className="btn primary sm" onClick={check}>Check</button>
            </div>
            {p.type === 'bool' && (
              <>
                <div className="symkeys">
                  {[...p.vars, "'", ' + ', '·', ' ⊕ ', '(', ')', '0', '1', '⌫'].map((k) => (
                    <button key={k} type="button" onClick={() => key(k)} aria-label={k === '⌫' ? 'Delete last character' : undefined}>{k.trim()}</button>
                  ))}
                </div>
                <p className="preview">Write NOT as A&apos; (or ¬A), AND as AB or A·B, OR as +, XOR as ⊕. Use only {p.vars.join(', ')}.</p>
              </>
            )}
          </>
        )}
        {p.type === 'essay' && (
          <>
            <textarea className="essay" value={val} onChange={(e) => { setVal(e.target.value); setDraft(subject, 'e' + p.id, e.target.value); }}
              placeholder="Write your answer here in your own words…" aria-label="Your answer" />
            <p className="preview">Your answer saves automatically.</p>
          </>
        )}
      </div>
      {v && <VerdictBox v={v} />}

      <div className="row" style={{ marginTop: 18 }}>
        <button type="button" className="btn sm" onClick={() => setHelp('hint')}>Show hint</button>
        <button type="button" className="btn sm" onClick={() => setHelp('answer')}>{p.type === 'essay' ? 'Show model answer' : 'Show answer'}</button>
        <button type="button" className="btn sm" disabled={!aiEnabled || busy}
          onClick={() => p.type === 'essay'
            ? (val.trim() ? runAi({ mode: 'essay', answer: val }, (r) => r.mode === 'essay' && r.score >= 7) : toast('Write your answer first'))
            : runAi({ mode: 'explain', attempt: p.type === 'mcq' ? (picked !== null ? p.opts[picked].replace(/<[^>]+>/g, '') : '') : val })}>
          {p.type === 'essay' ? 'Ask Claude to mark it' : 'Ask Claude to explain'}
        </button>
        {busy && <button type="button" className="btn sm" onClick={stop}>Stop</button>}
      </div>
      {aiEnabled === false && <p className="apibadge" style={{ marginTop: 8 }}>Claude help is switched off on this site (no API key set). The built-in checks still work.</p>}
      {help === 'hint' && <div className="hintbox"><b>Hint:</b> {p.hint}</div>}
      {help === 'answer' && (
        <div className="model">
          <h5>{p.type === 'essay' ? 'MODEL ANSWER' : 'ANSWER'}</h5>
          {p.type === 'essay'
            ? <>
                <p style={{ margin: 0 }} dangerouslySetInnerHTML={{ __html: p.model }} />
                <div className="row"><button type="button" className="btn primary sm" onClick={() => (val.trim() ? win() : toast('Write your answer first'))}>My answer covers these points</button></div>
              </>
            : <>
                <p style={{ margin: 0, fontWeight: 700 }} dangerouslySetInnerHTML={{ __html: p.type === 'mcq' ? p.opts[p.a] : answerText(p).replace(/</g, '&lt;') }} />
                <p style={{ margin: '8px 0 0' }} dangerouslySetInnerHTML={{ __html: p.why }} />
              </>}
        </div>
      )}
      <AiBlock />
    </>
  );
}
