import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment, Suspense } from 'react';

import { CodeBlock } from '@/components/code-block';
import { LessonNav, LessonSelect, PractiseChips, Toc } from '@/components/lesson-parts';
import { LessonDiagram } from '@/components/viz';
import { getCourse, getModule, getProblems, isSubject, META, ORDER } from '@/lib/data';

/** Which section the animated diagram follows. Default: the first ("In simple words"). */
const DIAGRAM_AFTER: Record<string, number> = { pred: 2, infer: 2, adder: 2 };
const BLOCK_HTML = /<(pre|ul|ol|div|blockquote|h[1-6]|p)[\s>]/;

export function generateStaticParams() {
  return ORDER.flatMap((subject) => getCourse(subject).map((m) => ({ subject, lesson: m.id })));
}

export async function generateMetadata({ params }: PageProps<'/[subject]/learn/[lesson]'>): Promise<Metadata> {
  const { subject, lesson } = await params;
  if (!isSubject(subject)) return {};
  const m = getModule(subject, lesson);
  return m ? { title: `${m.t} · ${META[subject].name}`, description: m.sub } : {};
}

export default function LessonPage({ params }: PageProps<'/[subject]/learn/[lesson]'>) {
  return (
    <Suspense fallback={<div className="wrap page"><p className="empty-note">Loading…</p></div>}>
      <LessonPageContent params={params} />
    </Suspense>
  );
}

async function LessonPageContent({ params }: Pick<PageProps<'/[subject]/learn/[lesson]'>, 'params'>) {
  const { subject, lesson } = await params;
  if (!isSubject(subject)) notFound();
  const course = getCourse(subject);
  const idx = course.findIndex((m) => m.id === lesson);
  if (idx < 0) notFound();
  const m = course[idx];
  const toc = course.map((c) => ({ id: c.id, t: c.t, lvl: c.lvl }));
  const practise = getProblems(subject).filter((p) => p.mod === m.id).map((p) => ({ id: p.id, t: p.t }));
  const diagramAt = Math.min(DIAGRAM_AFTER[m.id] ?? 0, m.sections.length - 1);

  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">iic</Link><span>/</span><Link href={`/${subject}`}>{META[subject].name}</Link><span>/</span><span>Lesson {idx + 1}</span>
      </nav>
      <div className="course" style={{ marginTop: 18 }}>
        <Toc subject={subject} items={toc} current={m.id} />
        <div style={{ minWidth: 0 }}>
          <LessonSelect subject={subject} items={toc} current={m.id} />
          <article className="lesson">
            <p className="meta">{META[subject].code} · {m.lvl.toUpperCase()} · LESSON {idx + 1} OF {course.length}</p>
            <h1 style={{ fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: 'clamp(28px,4vw,42px)', lineHeight: 1.1, margin: '10px 0 6px' }}>{m.t}</h1>
            <p className="sub">{m.sub}</p>
            {m.sections.map((s, i) => (
              <Fragment key={i}>
                <section>
                  <h4>{s.h}</h4>
                  {/* Block tags (<pre>, <table>…) are not allowed inside <p>, so those sections use a <div>. */}
                  {s.p && (s.p.includes('<table')
                    ? <div className="tablewrap ptext" dangerouslySetInnerHTML={{ __html: s.p }} />
                    : BLOCK_HTML.test(s.p)
                      ? <div className="ptext" dangerouslySetInnerHTML={{ __html: s.p }} />
                      : <p dangerouslySetInnerHTML={{ __html: s.p }} />)}
                  {s.code && <CodeBlock code={s.code} />}
                </section>
                {i === diagramAt && <LessonDiagram subject={subject} id={m.id} />}
              </Fragment>
            ))}
            <div className="boxes">
              <div className="box keys"><h5>KEY POINTS</h5><ul>{m.keys.map((k, i) => <li key={i} dangerouslySetInnerHTML={{ __html: k }} />)}</ul></div>
              {m.mistakes.length > 0 && (
                <div className="box oops"><h5>COMMON MISTAKES</h5><ul>{m.mistakes.map((k, i) => <li key={i} dangerouslySetInnerHTML={{ __html: k }} />)}</ul></div>
              )}
            </div>
            {m.check && (
              <details className="check">
                <summary>Quick check: <span dangerouslySetInnerHTML={{ __html: m.check.q }} /></summary>
                <p dangerouslySetInnerHTML={{ __html: m.check.a }} />
              </details>
            )}
            <PractiseChips subject={subject} problems={practise} />
            <LessonNav subject={subject} id={m.id} prev={course[idx - 1]?.id} next={course[idx + 1]?.id} />
          </article>
        </div>
      </div>
    </div>
  );
}
