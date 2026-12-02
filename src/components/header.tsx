'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { isSubject, META, ORDER } from '@/lib/data';
import { useProgress } from '@/lib/progress';

import { Logo } from './logo';

export function Header() {
  const path = usePathname();
  const seg = path.split('/')[1];
  const active = isSubject(seg) ? seg : null;
  const { state } = useProgress();
  const total = ORDER.reduce((n, k) => n + state[k].solved.length, 0);
  const solved = active ? state[active].solved.length : total;

  return (
    <header className="top">
      <div className="wrap">
        <Link className="brand" href="/" aria-label="iic home">
          <Logo />
          <b className="grad">iic</b>
        </Link>
        <nav className="subjects" aria-label="Subjects">
          {ORDER.map((k) => (
            <Link key={k} href={`/${k}`} className={active === k ? 'on' : ''} aria-current={active === k ? 'page' : undefined}>
              {META[k].name}
            </Link>
          ))}
        </nav>
        {active && (
          <nav className="nav" aria-label="Sections">
            <Link href={`/${active}#lessons`}>Learn</Link>
            <Link href={`/${active}/practice`}>Practice</Link>
          </nav>
        )}
        <span className="pill">
          {solved} / {active ? 100 : 400} solved
        </span>
      </div>
    </header>
  );
}
