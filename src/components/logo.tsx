import { useId } from 'react';

export function Logo({ size = 34 }: { size?: number }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--forest)' }} />
          <stop offset="1" style={{ stopColor: 'var(--emerald)' }} />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill={`url(#${id})`} />
      <path d="M13 16h12v6a6 6 0 0 1-12 0z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M25 18h2.5a2.5 2.5 0 0 1 0 5H25" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M18 9l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff" />
    </svg>
  );
}
