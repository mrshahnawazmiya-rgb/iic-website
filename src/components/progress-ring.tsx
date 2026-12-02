'use client';

import { LEVEL_NAME, type Level, type SubjectKey } from '@/lib/data';
import { useProgress } from '@/lib/progress';

/** Solved count ring plus one bar per level. `levels` maps each level to its problem ids. */
export function ProgressRing({ subject, levels }: { subject: SubjectKey; levels: Record<Level, number[]> }) {
  const { state } = useProgress();
  const solved = state[subject].solved;
  return (
    <div className="ring" aria-label="Your progress in this subject">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" fill="none" style={{ stroke: 'var(--mist)' }} strokeWidth="4" />
        <circle cx="18" cy="18" r="15.5" fill="none" style={{ stroke: 'var(--emerald)' }} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${solved.length} 100`} transform="rotate(-90 18 18)" pathLength={100} />
        <text x="18" y="21.5" textAnchor="middle" fontSize="9" fontWeight="800" style={{ fill: 'var(--ink)', fontFamily: 'var(--f-body)' }}>{solved.length}</text>
      </svg>
      <div className="bars">
        {(['B', 'I', 'A'] as Level[]).map((l) => {
          const all = levels[l], ok = all.filter((id) => solved.includes(id)).length;
          return (
            <div key={l}>
              {LEVEL_NAME[l]} · {ok}/{all.length}
              <div className="bar"><i style={{ width: `${all.length ? (ok / all.length) * 100 : 0}%` }} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
