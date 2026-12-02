'use client';

import { useEffect, useState } from 'react';

/** Cycles the big hero word through the subject names. Starts on the first word so the server render matches. */
export function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => clearInterval(t);
  }, [words.length]);
  const w = words[i];
  return (
    <h1 className="mega grad" style={{ ['--len' as string]: Math.max(4, w.length) }}>
      <span key={w} className="rotor">{w}</span>
    </h1>
  );
}
