import { getProblem, isSubject, META } from '@/lib/data';
import { answerText, plain } from '@/lib/check';

/**
 * Optional Claude-powered help.
 * Set ANTHROPIC_API_KEY (and optionally ANTHROPIC_MODEL) in your environment to switch it on.
 * The prompt is always built on the server from the problem data, never from text the browser sends.
 */
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const MAX_INPUT = 12000;

export async function GET() {
  return Response.json({ enabled: Boolean(process.env.ANTHROPIC_API_KEY) });
}

async function callClaude(prompt: string, maxTokens: number) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY as string,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`Claude request failed (${res.status})`);
  const data = await res.json();
  return (data.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('').trim();
}

function parseJson(text: string) {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fence ? fence[1] : text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  return JSON.parse(raw);
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: 'AI review is switched off on this site.' }, { status: 503 });

  let body: { subject?: string; problemId?: number; mode?: string; code?: string; answer?: string; attempt?: string };
  try { body = await request.json(); } catch { return Response.json({ error: 'Bad request.' }, { status: 400 }); }

  const { subject, problemId, mode } = body;
  if (!isSubject(subject)) return Response.json({ error: 'Unknown subject.' }, { status: 400 });
  const p = getProblem(subject, Number(problemId));
  if (!p) return Response.json({ error: 'Unknown problem.' }, { status: 404 });
  const course = `${META[subject].code} ${META[subject].full}`;

  try {
    if (mode === 'code' && p.type === 'code') {
      const code = String(body.code ?? '').slice(0, MAX_INPUT);
      const prompt = `You are a kind Java teacher checking a beginner's solution. Use simple English.

Problem #${p.id}: ${p.t}
Task: ${plain(p.task)}
Input typed into the program (stdin): ${p.inp ? '\n' + p.inp : '(none)'}
Expected output, exactly:
<<<
${p.out}
>>>

Student's code:
<<<
${code}
>>>

Decide if this code compiles and, for that input, prints exactly the expected output (spaces at the end of a line do not matter). Also check any rule the task states, such as using recursion, a loop, a specific class or a specific method.
Reply with only JSON: {"verdict":"correct" | "almost" | "incorrect", "compiles": true | false, "summary": "1-2 short sentences", "issues": ["short problem"], "tip": "one short next step"}
Use an empty issues list when it is correct. Never include a full corrected program.`;
      const r = parseJson(await callClaude(prompt, 800));
      return Response.json({ mode: 'code', verdict: ['correct', 'almost', 'incorrect'].includes(r.verdict) ? r.verdict : 'incorrect', compiles: r.compiles !== false, summary: String(r.summary ?? ''), issues: Array.isArray(r.issues) ? r.issues.map(String) : [], tip: String(r.tip ?? '') });
    }

    if (mode === 'essay' && p.type === 'essay') {
      const answer = String(body.answer ?? '').slice(0, 6000);
      const prompt = `You are a kind university tutor for the module ${course}. Mark a first-year student's short answer. Use simple English.

Question: ${plain(p.task)}
Model answer (key points): ${plain(p.model)}

Student's answer:
<<<
${answer}
>>>

Reply with only JSON: {"score": 0-10, "good": ["what they got right"], "missing": ["important point they missed"], "tip": "one sentence to improve"}`;
      const r = parseJson(await callClaude(prompt, 700));
      return Response.json({ mode: 'essay', score: Math.max(0, Math.min(10, Number(r.score) || 0)), good: Array.isArray(r.good) ? r.good.map(String) : [], missing: Array.isArray(r.missing) ? r.missing.map(String) : [], tip: String(r.tip ?? '') });
    }

    if (mode === 'explain' && p.type !== 'code' && p.type !== 'essay') {
      const attempt = String(body.attempt ?? '').slice(0, 300);
      const opts = p.type === 'mcq' ? '\nOptions: ' + p.opts.map((o, i) => `${'ABCD'[i]}) ${plain(o)}`).join('  ') : '';
      const prompt = `You are a patient tutor for the first-year module ${course}. Explain this question to a beginner in simple English, step by step, in under 180 words. Use plain text with short numbered steps and no markdown headings.

Question: ${plain(p.task)}${opts}
Correct answer: ${answerText(p)}
Teacher's note: ${plain(p.why ?? '')}${attempt ? `\nThe student tried: ${attempt} (say kindly whether that is right and why).` : ''}`;
      return Response.json({ mode: 'explain', text: await callClaude(prompt, 600) });
    }

    return Response.json({ error: 'That kind of help is not available for this problem.' }, { status: 400 });
  } catch {
    return Response.json({ error: 'Claude could not answer right now. Please try again in a moment.' }, { status: 502 });
  }
}
