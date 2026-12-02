'use client';

import { useRef } from 'react';

import { highlightJava } from '@/lib/highlight';

/** Lightweight Java editor: a transparent textarea over a highlighted <pre>, with tab and auto-indent. */
export function CodeEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const gut = useRef<HTMLDivElement>(null);
  const escMode = useRef(false);
  const lines = value.split('\n').length;

  const sync = () => {
    if (!ta.current) return;
    if (pre.current) { pre.current.scrollTop = ta.current.scrollTop; pre.current.scrollLeft = ta.current.scrollLeft; }
    if (gut.current) gut.current.scrollTop = ta.current.scrollTop;
  };
  const insert = (text: string) => {
    const el = ta.current!;
    el.focus();
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch {}
    if (!ok) { el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end'); onChange(el.value); }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (e.key === 'Escape') { escMode.current = true; return; }
    if (e.key === 'Tab') {
      if (escMode.current) { escMode.current = false; return; }
      e.preventDefault();
      if (e.shiftKey) {
        const s = el.selectionStart, ls = el.value.lastIndexOf('\n', s - 1) + 1, m = el.value.slice(ls).match(/^ {1,4}/);
        if (m) { el.setSelectionRange(ls, ls + m[0].length); insert(''); }
        return;
      }
      insert('    ');
      return;
    }
    escMode.current = false;
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const s = el.selectionStart, v = el.value, ls = v.lastIndexOf('\n', s - 1) + 1;
      const indent = (v.slice(ls).match(/^ */) || [''])[0].slice(0, Math.max(0, s - ls));
      const before = v.slice(ls, s).trimEnd(), after = v.charAt(el.selectionEnd);
      if (before.endsWith('{') && after === '}') {
        insert('\n' + indent + '    \n' + indent);
        const pos = el.selectionStart - indent.length - 1;
        el.setSelectionRange(pos, pos);
      } else insert('\n' + indent + (before.endsWith('{') ? '    ' : ''));
      return;
    }
    if (e.key === '}') {
      const s = el.selectionStart, v = el.value, ls = v.lastIndexOf('\n', s - 1) + 1;
      if (/^ +$/.test(v.slice(ls, s)) && s - ls >= 4) { e.preventDefault(); el.setSelectionRange(s - 4, s); insert('}'); }
    }
  };

  return (
    <div className="ed">
      <div className="gut" ref={gut} aria-hidden="true">{Array.from({ length: lines }, (_, i) => i + 1).join('\n')}</div>
      <div className="edarea">
        <pre ref={pre} aria-hidden="true"><code dangerouslySetInnerHTML={{ __html: highlightJava(value) + '\n ' }} /></pre>
        <textarea ref={ta} id="editor" value={value} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off"
          aria-label="Java code editor" onChange={(e) => onChange(e.target.value)} onScroll={sync} onKeyDown={onKeyDown} />
      </div>
    </div>
  );
}
