'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import type { ModuleLevel, SubjectKey } from '@/lib/data';
import { toast, useProgress } from '@/lib/progress';

type TocItem = { id: string; t: string; lvl: ModuleLevel };

export function Toc({ subject, items, current }: { subject: SubjectKey; items: TocItem[]; current: string }) {
  const { state } = useProgress();
  return (
    <nav className="toc" aria-label="Lessons">
      {items.map((m, i) => {
        const head = i === 0 || items[i - 1].lvl !== m.lvl ? <h4 key={`h-${m.lvl}`}>{m.lvl.toUpperCase()}</h4> : null;
        const done = state[subject].done.includes(m.id);
        return [
          head,
          <Link key={m.id} href={`/${subject}/learn/${m.id}`} className={`${m.id === current ? 'on' : ''} ${done ? 'done' : ''}`}
            aria-current={m.id === current ? 'page' : undefined}>
            <span className="n">{done ? '✓' : i + 1}</span>
            {m.t}
          </Link>,
        ];
      })}
    </nav>
  );
}

export function LessonSelect({ subject, items, current }: { subject: SubjectKey; items: TocItem[]; current: string }) {
  const router = useRouter();
  return (
    <select className="modsel" aria-label="Choose a lesson" value={current}
      onChange={(e) => router.push(`/${subject}/learn/${e.target.value}`)}>
      {items.map((m, i) => <option key={m.id} value={m.id}>{i + 1}. {m.t} ({m.lvl})</option>)}
    </select>
  );
}

export function PractiseChips({ subject, problems }: { subject: SubjectKey; problems: { id: number; t: string }[] }) {
  const { state } = useProgress();
  if (!problems.length) return null;
  const shown = problems.slice(0, 14);
  return (
    <div className="practise">
      <span>Practise this:</span>
      {shown.map((p) => (
        <Link key={p.id} href={`/${subject}/practice/${p.id}`} className={`chipbtn ${state[subject].solved.includes(p.id) ? 'ok' : ''}`} style={{ textDecoration: 'none' }}>
          #{p.id} {p.t}
        </Link>
      ))}
      {problems.length > shown.length && <span style={{ fontWeight: 500, color: 'var(--muted)' }}>+{problems.length - shown.length} more in the practice studio</span>}
    </div>
  );
}

export function LessonNav({ subject, id, prev, next }: { subject: SubjectKey; id: string; prev?: string; next?: string }) {
  const { state, toggleDone } = useProgress();
  const done = state[subject].done.includes(id);
  return (
    <div className="lnav">
      {prev ? <Link className="btn sm" href={`/${subject}/learn/${prev}`}>← Previous</Link> : <span />}
      <button type="button" className={`btn sm ${done ? '' : 'primary'}`}
        onClick={() => { toggleDone(subject, id); if (!done) toast('Lesson finished. Nice work!'); }}>
        {done ? 'Finished ✓' : 'Mark lesson as finished'}
      </button>
      {next ? <Link className="btn sm" href={`/${subject}/learn/${next}`}>Next →</Link> : <Link className="btn sm" href={`/${subject}/practice`}>Practice →</Link>}
    </div>
  );
}
