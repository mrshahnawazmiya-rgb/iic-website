import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { SparkLine } from '@/components/hero-scene';
import { LessonGrid } from '@/components/lesson-grid';
import { ProgressRing } from '@/components/progress-ring';
import { getCourse, getProblems, isSubject, type Level, META, ORDER } from '@/lib/data';

export function generateStaticParams() {
  return ORDER.map((subject) => ({ subject }));
}

export async function generateMetadata({ params }: PageProps<'/[subject]'>): Promise<Metadata> {
  const { subject } = await params;
  if (!isSubject(subject)) return {};
  return { title: `${META[subject].name} (${META[subject].code})`, description: META[subject].lead };
}

export default function SubjectPage({ params }: PageProps<'/[subject]'>) {
  return (
    <Suspense fallback={<div className="wrap page"><p className="empty-note">Loading…</p></div>}>
      <SubjectPageContent params={params} />
    </Suspense>
  );
}

async function SubjectPageContent({ params }: Pick<PageProps<'/[subject]'>, 'params'>) {
  const { subject } = await params;
  if (!isSubject(subject)) notFound();
  const m = META[subject], course = getCourse(subject), problems = getProblems(subject);
  const levels = { B: [], I: [], A: [] } as Record<Level, number[]>;
  problems.forEach((p) => levels[p.lvl].push(p.id));

  return (
    <div className="wrap">
      <section className="subhero">
        <SparkLine />
        <p className="eyebrow">INSIDE YOUR</p>
        <h1 className="mega grad" style={{ ['--len' as string]: Math.max(4, m.word.length) }}>{m.word}</h1>
        <p className="kicker" style={{ marginTop: 18 }}>{m.code} · {m.full.toUpperCase()}</p>
        <p className="lead">{m.lead}</p>
        <div className="ctas">
          <Link className="btn primary" href={`/${subject}/learn/${course[0].id}`}>Start lesson 1 →</Link>
          <Link className="btn" href={`/${subject}/practice`}>Practise 100 problems</Link>
        </div>
      </section>

      <div className="split" id="lessons">
        <div>
          <p className="kicker">THE COURSE · {course.length} LESSONS</p>
          <h2>{m.title[0]} <span className="grad">{m.title[1]}</span></h2>
        </div>
        <ProgressRing subject={subject} levels={levels} />
      </div>
      <LessonGrid subject={subject} items={course.map((c, i) => ({ id: c.id, t: c.t, sub: c.sub, lvl: c.lvl, n: i + 1 }))} />
      <div className="ctas" style={{ marginTop: 40 }}>
        <Link className="btn primary" href={`/${subject}/practice`}>Go to the practice studio →</Link>
      </div>
    </div>
  );
}
