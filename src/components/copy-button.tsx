'use client';

import { useState } from 'react';

import { toast } from '@/lib/progress';

export function CopyButton({ text, className, label = 'Copy' }: { text: string; className?: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => { setDone(true); setTimeout(() => setDone(false), 1400); },
          () => toast('Copy was blocked. Select the text and copy it manually.'),
        );
      }}>
      {done ? 'Copied' : label}
    </button>
  );
}
