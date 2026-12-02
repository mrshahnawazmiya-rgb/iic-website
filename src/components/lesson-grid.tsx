'use client';

import Link from 'next/link';

import type { ModuleLevel, SubjectKey } from '@/lib/data';
import { useProgress } from '@/lib/progress';

type Item = { id: string; t: string; sub: string; lvl: ModuleLevel; n: number };

export function LessonGrid({ subject, items }: { subject: SubjectKey; items: Item[] }) {
  const { state } = useProgress();
  const levels: ModuleLevel[] = ['Basic', 'Intermediate', 'Advanced'];
  return (
    <>
      {levels.map((lv) => {
        const list = items.filter((m) => m.lvl === lv);
        if (!list.length) return null;
        return (
          <div key={lv}>
            <p className="lvlhead">{lv.toUpperCase()}</p>
            <div className="modgrid">
              {list.map((m) => (
                <Link key={m.id} href={`/${subject}/learn/${m.id}`} className="modcard">
                  <span className="top2">
                    <span className="num">LESSON {m.n}</span>
                    {state[subject].done.includes(m.id) && <span className="doneb">Finished ✓</span>}
                  </span>
                  <b>{m.t}</b>
                  <span className="s">{m.sub}</span>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
