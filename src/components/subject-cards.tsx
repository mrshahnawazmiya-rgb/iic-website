'use client';

import Link from 'next/link';

import { META, ORDER, SubjectKey } from '@/lib/data';
import { useProgress } from '@/lib/progress';

export function SubjectCards({ lessons }: { lessons: Record<SubjectKey, number> }) {
  const { state } = useProgress();
  return (
    <div className="worlds">
      {ORDER.map((k) => {
        const n = state[k].solved.length, d = state[k].done.length;
        return (
          <Link key={k} href={`/${k}`} className="world" style={{ textDecoration: 'none' }}>
            <span className="wcode">{META[k].code}</span>
            <b>{META[k].name}</b>
            <span className="d">{META[k].full}</span>
            <div className="wbar"><i style={{ width: `${n}%` }} /></div>
            <small>{n}/100 solved · {d}/{lessons[k]} lessons finished</small>
          </Link>
        );
      })}
    </div>
  );
}
