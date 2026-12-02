import type { BoolProblem, NumProblem, Problem } from '@/lib/data';

/* ---------- text helpers ---------- */
const ENT: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
export const decode = (s: string) => s.replace(/&(lt|gt|amp|quot|#39|nbsp);/g, (m) => ENT[m] ?? m);
export const plain = (html: string) => decode(html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).trim();

/* ---------- Java output comparison ---------- */
export function normLines(s: string) {
  const l = s.replace(/\r/g, '').split('\n').map((x) => x.replace(/\s+$/, ''));
  while (l.length && l[l.length - 1] === '') l.pop();
  while (l.length && l[0] === '') l.shift();
  return l;
}
export function compareOutput(mine: string, expected: string) {
  const a = normLines(mine), b = normLines(expected);
  const rows: { n: number; exp: string; got: string; bad: boolean }[] = [];
  let firstBad = -1;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const exp = b[i] ?? '', got = a[i] ?? '', bad = exp !== got;
    if (bad && firstBad < 0) firstBad = i;
    rows.push({ n: i + 1, exp, got, bad });
  }
  return { empty: a.length === 0, ok: firstBad < 0, firstBad, rows };
}

/* ---------- numbers ---------- */
export function parseNum(raw: string, base: number) {
  let s = raw.trim().toUpperCase().replace(/[₀-₉]/g, '').replace(/[\s,_]/g, '');
  if (base === 16) s = s.replace(/^(0X|#)/, '').replace(/H$/, '');
  if (base === 2) s = s.replace(/^0B/, '').replace(/B$/, '');
  if (base === 10) {
    s = s.replace(/%|BYTES?|YEARS?|RS\.?|KB|MB/g, '');
    return s && /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  const ok = ({ 2: /^[01]+$/, 8: /^[0-7]+$/, 16: /^[0-9A-F]+$/ } as Record<number, RegExp>)[base];
  return ok && ok.test(s) ? parseInt(s, base) : NaN;
}
export function numAnswerText(p: NumProblem) {
  const v = p.base === 2 ? p.a.toString(2) : p.base === 16 ? p.a.toString(16).toUpperCase() : p.base === 8 ? p.a.toString(8) : String(p.a);
  return v + (p.unit ? ' ' + p.unit : '');
}
export function numUnitLabel(p: NumProblem) {
  return p.base === 2 ? 'in binary' : p.base === 16 ? 'in hexadecimal' : p.base === 8 ? 'in octal' : p.unit || '';
}

/* ---------- Boolean expressions ---------- */
type Node = ['VAR', string] | ['CONST', number] | ['NOT', Node] | ['AND' | 'OR' | 'XOR', Node, Node];
const TOK: Record<string, string> = {
  '¬': 'NOT', '~': 'NOT', '!': 'NOT', "'": 'POST', '’': 'POST', '′': 'POST',
  '·': 'AND', '*': 'AND', '&': 'AND', '∧': 'AND', '.': 'AND', '+': 'OR', '|': 'OR', '∨': 'OR', '⊕': 'XOR', '^': 'XOR', '(': '(', ')': ')',
};
export function parseBool(src: string) {
  const t: [string, string | number][] = [];
  for (const ch of src.toUpperCase()) {
    if (/\s/.test(ch)) continue;
    if (TOK[ch]) t.push([TOK[ch], ch]);
    else if (/[A-Z]/.test(ch)) t.push(['VAR', ch]);
    else if (ch === '0' || ch === '1') t.push(['CONST', +ch]);
    else throw new Error(`I don't understand the symbol “${ch}”.`);
  }
  if (!t.length) throw new Error('Type an expression first.');
  let i = 0;
  const peek = () => (t[i] ? t[i][0] : null);
  const next = () => t[i++];
  const orr = (): Node => { let a = xor(); while (peek() === 'OR') { next(); a = ['OR', a, xor()]; } return a; };
  const xor = (): Node => { let a = and(); while (peek() === 'XOR') { next(); a = ['XOR', a, and()]; } return a; };
  const and = (): Node => {
    let a = un();
    while (['AND', 'VAR', 'CONST', '(', 'NOT'].includes(peek() as string)) { if (peek() === 'AND') next(); a = ['AND', a, un()]; }
    return a;
  };
  const un = (): Node => {
    if (peek() === 'NOT') { next(); return ['NOT', un()]; }
    let a = prim();
    while (peek() === 'POST') { next(); a = ['NOT', a]; }
    return a;
  };
  const prim = (): Node => {
    const k = next();
    if (!k) throw new Error('The expression ends too early.');
    if (k[0] === 'VAR') return ['VAR', k[1] as string];
    if (k[0] === 'CONST') return ['CONST', k[1] as number];
    if (k[0] === '(') { const a = orr(); const c = next(); if (!c || c[0] !== ')') throw new Error('A bracket is not closed.'); return a; }
    throw new Error(`Something is missing before “${k[1]}”.`);
  };
  const tree = orr();
  if (i < t.length) throw new Error(`Check the symbols near “${t[i][1]}”.`);
  const vars = [...new Set(t.filter((x) => x[0] === 'VAR').map((x) => x[1] as string))];
  return { tree, lits: t.filter((x) => x[0] === 'VAR').length, vars };
}
function evalB(n: Node, env: Record<string, boolean>): boolean {
  switch (n[0]) {
    case 'VAR': return !!env[n[1]];
    case 'CONST': return !!n[1];
    case 'NOT': return !evalB(n[1], env);
    case 'AND': return evalB(n[1], env) && evalB(n[2], env);
    case 'OR': return evalB(n[1], env) || evalB(n[2], env);
    case 'XOR': return evalB(n[1], env) !== evalB(n[2], env);
  }
}
export type Verdict = { kind: 'good' | 'mid' | 'bad'; title: string; body?: string };
export function checkBool(p: BoolProblem, input: string): Verdict {
  let mine;
  try { mine = parseBool(input); } catch (e) { return { kind: 'mid', title: 'I couldn’t read that expression', body: (e as Error).message.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]!) }; }
  const extra = mine.vars.filter((v) => !p.vars.includes(v));
  if (extra.length) return { kind: 'mid', title: 'Unknown variable ' + extra.join(', '), body: 'Only use ' + p.vars.join(', ') + '.' };
  const ans = parseBool(p.a), vs = p.vars;
  for (let m = 0; m < 1 << vs.length; m++) {
    const env: Record<string, boolean> = {};
    vs.forEach((v, k) => (env[v] = !!((m >> (vs.length - 1 - k)) & 1)));
    if (evalB(mine.tree, env) !== evalB(ans.tree, env))
      return { kind: 'bad', title: '✗ Not equivalent', body: 'Your expression gives a different result when ' + vs.map((v) => `${v} = ${env[v] ? 1 : 0}`).join(', ') + '. Check that case.' };
  }
  if (mine.lits > p.max) return { kind: 'mid', title: '◐ Right value, not simplest yet', body: `Yours uses ${mine.lits} literals; the simplest form uses ${p.max}. Keep simplifying.` };
  return { kind: 'good', title: '✓ Correct and simplified', body: p.why };
}
export function checkNum(p: NumProblem, input: string): Verdict {
  const v = parseNum(input, p.base);
  if (Number.isNaN(v))
    return { kind: 'mid', title: 'I couldn’t read that number', body: p.base === 2 ? 'Use only 0 and 1, for example 101101.' : p.base === 16 ? 'Use 0–9 and A–F, for example 3F.' : p.base === 8 ? 'Use digits 0–7.' : 'Type just the number, for example 1500.' };
  return Math.abs(v - p.a) <= (p.tol || 0) ? { kind: 'good', title: '✓ Correct', body: p.why } : { kind: 'bad', title: '✗ Not quite', body: 'Try again, or tap Hint.' };
}
export function answerText(p: Problem) {
  switch (p.type) {
    case 'mcq': return plain(p.opts[p.a]);
    case 'num': return numAnswerText(p);
    case 'bool': return p.a;
    case 'essay': return plain(p.model);
    case 'code': return p.sol;
  }
}
