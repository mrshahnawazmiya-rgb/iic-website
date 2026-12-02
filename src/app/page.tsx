import Link from 'next/link';

import { HeroScene, SparkLine } from '@/components/hero-scene';
import { RotatingWord } from '@/components/rotating-word';
import { SubjectCards } from '@/components/subject-cards';
import { getCourse, META, ORDER } from '@/lib/data';

export default function Home() {
  const lessons = Object.fromEntries(ORDER.map((k) => [k, getCourse(k).length])) as Record<(typeof ORDER)[number], number>;
  const totalLessons = ORDER.reduce((n, k) => n + lessons[k], 0);
  return (
    <section className="hero wrap">
      <SparkLine />
      <p className="eyebrow">INSIDE YOUR</p>
      <RotatingWord words={ORDER.map((k) => META[k].word)} />
      <p className="lead">
        iic brings your four Semester 1 subjects together: clear lessons from basic to advanced, and 100 checked practice problems for each one.
      </p>
      <div className="ctas">
        <Link className="btn primary" href="/java">Start with Java →</Link>
        <Link className="btn" href="/logic/practice">Try a logic problem</Link>
      </div>
      <HeroScene />
      <div className="rule"><span>4 subjects · {totalLessons} lessons · 400 problems · basic → advanced</span></div>
      <SubjectCards lessons={lessons} />
      <div className="stats">
        <div className="stat"><b className="grad">{totalLessons}</b><span>lessons with examples, key points and quick checks</span></div>
        <div className="stat"><b className="grad">400</b><span>problems with answers checked by code</span></div>
        <div className="stat"><b className="grad">5</b><span>answer types: code output, multiple choice, numbers, Boolean expressions, written answers</span></div>
      </div>
    </section>
  );
}
