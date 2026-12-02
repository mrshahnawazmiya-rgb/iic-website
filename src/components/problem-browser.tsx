'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { LEVEL_NAME, type ProblemSummary, type SubjectKey } from '@/lib/data';
import { useProgress } from '@/lib/progress';

const TYPE_LABEL: Record<string, string> = { code: 'Code', mcq: 'Choice', num: 'Number', bool: 'Expression', essay: 'Written' };

export function ProblemBrowser({ subject, items }: { subject: SubjectKey; items: ProblemSummary[] }) {
  const { state } = useProgress();
  const [lvl, setLvl] = useState<'all' | 'B' | 'I' | 'A'>('all');
  const [st, setSt] = useState<'all' | 'todo' | 'ok'>('all');
  const [q, setQ] = useState('');
  const solved = state[subject].solved;
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((p) => (lvl === 'all' || p.lvl === lvl)
      && (st === 'all' || (st === 'ok') === solved.includes(p.id))
      && (!s || p.search.includes(s) || p.modTitle.toLowerCase().includes(s) || `#${p.id}` === s));
  }, [items, lvl, st, q, solved]);

  return (
    <>
      <div className="filters">
        <div className="seg" role="group" aria-label="Level">
          {(['all', 'B', 'I', 'A'] as const).map((v) => (
            <button key={v} type="button" className={lvl === v ? 'on' : ''} onClick={() => setLvl(v)}>{v === 'all' ? 'All' : LEVEL_NAME[v]}</button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Status">
          {([['all', 'All'], ['todo', 'To do'], ['ok', 'Solved']] as const).map(([v, l]) => (
            <button key={v} type="button" className={st === v ? 'on' : ''} onClick={() => setSt(v)}>{l}</button>
          ))}
        </div>
        <input id="psearch" className="search" type="search" placeholder="Search problems…" aria-label="Search problems" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 12px' }}>{shown.length} of {items.length} problems</p>
      {shown.length ? (
        <div className="pgrid">
          {shown.map((p) => {
            const ok = solved.includes(p.id);
            return (
              <Link key={p.id} href={`/${subject}/practice/${p.id}`} className={`pcard ${ok ? 'ok' : ''}`}>
                <span className="pnum">#{String(p.id).padStart(3, '0')}</span>
                <span style={{ minWidth: 0 }}>
                  <span className="ptitle">{p.t}</span>
                  <span className="ptopic">{LEVEL_NAME[p.lvl]} · {TYPE_LABEL[p.type]} · {p.modTitle}</span>
                </span>
                <span className={`lv ${p.lvl}`} title={`${LEVEL_NAME[p.lvl]}${ok ? ', solved' : ''}`} />
              </Link>
            );
          })}
        </div>
      ) : <p className="empty-note">No problems match. Try another filter.</p>}
    </>
  );
}
