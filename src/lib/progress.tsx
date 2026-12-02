'use client';

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { ORDER, SubjectKey } from '@/lib/data';

type SubjectState = { solved: number[]; done: string[]; drafts: Record<string, string> };
type State = Record<SubjectKey, SubjectState>;

const KEY = 'iic-progress-v1';
const empty = (): SubjectState => ({ solved: [], done: [], drafts: {} });
const initial = (): State => ({ java: empty(), logic: empty(), hw: empty(), sys: empty() });

type Ctx = {
  ready: boolean;
  state: State;
  markSolved: (k: SubjectKey, id: number) => boolean;
  toggleDone: (k: SubjectKey, id: string) => void;
  setDraft: (k: SubjectKey, key: string, value: string | null) => void;
  reset: (k: SubjectKey) => void;
};
const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const next = initial();
        ORDER.forEach((k) => { if (saved && saved[k]) next[k] = { ...empty(), ...saved[k] }; });
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from browser storage once
        setState(next);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, 250);
  }, [state, ready]);

  const update = useCallback((k: SubjectKey, fn: (s: SubjectState) => SubjectState) => setState((s) => ({ ...s, [k]: fn(s[k]) })), []);

  const value = useMemo<Ctx>(() => ({
    ready,
    state,
    markSolved: (k, id) => {
      if (state[k].solved.includes(id)) return false;
      update(k, (s) => (s.solved.includes(id) ? s : { ...s, solved: [...s.solved, id] }));
      return true;
    },
    toggleDone: (k, id) => update(k, (s) => ({ ...s, done: s.done.includes(id) ? s.done.filter((x) => x !== id) : [...s.done, id] })),
    setDraft: (k, key, v) => update(k, (s) => {
      const drafts = { ...s.drafts };
      if (v === null) delete drafts[key]; else drafts[key] = v;
      return { ...s, drafts };
    }),
    reset: (k) => update(k, () => empty()),
  }), [state, ready, update]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}

/* ---------- toast ---------- */
let toastListener: ((msg: string) => void) | null = null;
export const toast = (msg: string) => toastListener?.(msg);
export function Toaster() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    toastListener = (m) => {
      setMsg(m); setShow(true);
      if (t.current) clearTimeout(t.current);
      t.current = setTimeout(() => setShow(false), 2200);
    };
    return () => { toastListener = null; };
  }, []);
  return <div className={`toast ${show ? 'show' : ''}`} role="status">{msg}</div>;
}
