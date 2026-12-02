import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { Workspace } from '@/components/workspace';
import { getProblem, getProblems, isSubject, LEVEL_NAME, META, moduleTitle, ORDER } from '@/lib/data';

export function generateStaticParams() {
  return ORDER.flatMap((subject) => getProblems(subject).map((p) => ({ subject, id: String(p.id) })));
}

export async function generateMetadata({ params }: PageProps<'/[subject]/practice/[id]'>): Promise<Metadata> {
  const { subject, id } = await params;
  if (!isSubject(subject)) return {};
  const p = getProblem(subject, Number(id));
  return p ? { title: `#${p.id} ${p.t} · ${META[subject].name}`, description: `${LEVEL_NAME[p.lvl]} practice problem for ${META[subject].full}.` } : {};
}

export default function ProblemPage({ params }: PageProps<'/[subject]/practice/[id]'>) {
  return (
    <Suspense fallback={<div className="wrap page"><p className="empty-note">Loading…</p></div>}>
      <ProblemPageContent params={params} />
    </Suspense>
  );
}

async function ProblemPageContent({ params }: Pick<PageProps<'/[subject]/practice/[id]'>, 'params'>) {
  const { subject, id } = await params;
  if (!isSubject(subject)) notFound();
  const list = getProblems(subject);
  const idx = list.findIndex((p) => p.id === Number(id));
  if (idx < 0) notFound();
  const p = list[idx];

  return (
    <div className="wrap page">
      <div className="solo">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">iic</Link><span>/</span><Link href={`/${subject}`}>{META[subject].name}</Link><span>/</span>
          <Link href={`/${subject}/practice`}>Practice</Link><span>/</span><span>#{p.id}</span>
        </nav>
        <Workspace
          key={`${subject}-${p.id}`}
          subject={subject}
          subjectLabel={`${META[subject].code} ${META[subject].full}`}
          problem={p}
          modTitle={moduleTitle(subject, p.mod)}
          prevId={list[idx - 1]?.id}
          nextId={list[idx + 1]?.id}
        />
      </div>
    </div>
  );
}
