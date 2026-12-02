import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { ProblemBrowser } from '@/components/problem-browser';
import { ProgressRing } from '@/components/progress-ring';
import { getProblems, isSubject, type Level, META, ORDER, problemSummaries } from '@/lib/data';

export function generateStaticParams() {
  return ORDER.map((subject) => ({ subject }));
}

export async function generateMetadata({ params }: PageProps<'/[subject]/practice'>): Promise<Metadata> {
  const { subject } = await params;
  return isSubject(subject) ? { title: `${META[subject].name} practice`, description: `100 checked practice problems for ${META[subject].full}.` } : {};
}

export default function PracticePage({ params }: PageProps<'/[subject]/practice'>) {
  return (
    <Suspense fallback={<div className="wrap page"><p className="empty-note">Loading…</p></div>}>
      <PracticePageContent params={params} />
    </Suspense>
  );
}

async function PracticePageContent({ params }: Pick<PageProps<'/[subject]/practice'>, 'params'>) {
  const { subject } = await params;
  if (!isSubject(subject)) notFound();
  const levels = { B: [], I: [], A: [] } as Record<Level, number[]>;
  getProblems(subject).forEach((p) => levels[p.lvl].push(p.id));

  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">iic</Link><span>/</span><Link href={`/${subject}`}>{META[subject].name}</Link><span>/</span><span>Practice</span>
      </nav>
      <div className="split" style={{ marginTop: 18 }}>
        <div>
          <p className="kicker">{META[subject].code} · PRACTICE STUDIO</p>
          <h2 style={{ fontSize: 'clamp(32px,5vw,52px)' }}>100 problems, <span className="grad">checked</span></h2>
        </div>
        <ProgressRing subject={subject} levels={levels} />
      </div>
      <ProblemBrowser subject={subject} items={problemSummaries(subject)} />
    </div>
  );
}
