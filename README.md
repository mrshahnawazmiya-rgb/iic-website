# iic · Find the spark

A study website for Semester 1 BIT, built with **Next.js 16** (App Router, TypeScript).

- **4 subjects:** Java (CS4001), Logic (MA4001), Hardware (CT4005), Information Systems (CC4057)
- **71 lessons**, each with explanations, examples, key points and a quick check
- **Animated diagrams in all 16 Logic lessons**: switches, truth tables that fill themselves in, gate circuits with live signals, K-map grouping, expression rewrites and more. They play on their own, and you can pause, step through and flip the inputs
- **400 practice problems**, all checked in the browser:
  - **Java:** write code in the built-in editor, run it anywhere, paste the output and it is compared line by line. Expected outputs were produced by compiling and running every reference solution with Java 21.
  - **Multiple choice**, **numbers** (binary/hex/octal/decimal) and **Boolean expressions** (any equivalent form is accepted; the site tells you if it is not the simplest yet)
  - **Written answers** with a model answer
- Optional **Claude help**: code review, step-by-step explanations and marking of written answers
- Progress, finished lessons and code drafts are saved in the browser (localStorage)
- Light and dark mode, works on phones

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For a production build:

```bash
npm run build
npm start
```

## Switch on Claude help (optional)

Copy `.env.example` to `.env.local` and add your Anthropic API key:

```bash
ANTHROPIC_API_KEY=sk-ant-...
# ANTHROPIC_MODEL=claude-sonnet-5-5   # optional, pick any model your key can use
```

Without a key the site still works fully; the “Ask Claude” buttons are just switched off.
The key stays on the server (`src/app/api/review/route.ts`); the browser never sees it.

## Put it online (free)

The easiest host is **Vercel** (made by the Next.js team):

1. Push this folder to a GitHub repository.
2. Go to https://vercel.com → **Add New → Project** → import the repository.
3. (Optional) In **Settings → Environment Variables** add `ANTHROPIC_API_KEY`.
4. Click **Deploy**. You get a link like `https://iic.vercel.app`.

Netlify, Render or any Node.js server also work (`npm run build && npm start`).

## Project structure

```
src/
├── app/
│   ├── layout.tsx                       # header, footer, fonts, progress provider
│   ├── page.tsx                         # home
│   ├── [subject]/page.tsx               # subject overview + lesson grid
│   ├── [subject]/learn/[lesson]/page.tsx
│   ├── [subject]/practice/page.tsx      # practice studio (filters, search)
│   ├── [subject]/practice/[id]/page.tsx # one problem
│   └── api/review/route.ts              # optional Claude help
├── components/                          # header, editor, workspace, lesson parts…
│   └── viz/                             # animated Logic diagrams (core.tsx = player, tables, gates)
├── lib/
│   ├── data.ts                          # subjects, lessons, problems
│   ├── check.ts                         # answer checking (numbers, Boolean, output diff)
│   ├── highlight.ts                     # Java syntax highlighting (Prism)
│   └── progress.tsx                     # saved progress + toast
└── data/                                # lessons and problems as JSON
```

### Add or edit content

- Lessons: `src/data/<subject>-course.json`
- Problems: `src/data/<subject>-problems.json`

Problem types: `code`, `mcq`, `num`, `bool`, `essay`. Copy an existing problem as a template.

---

iic is an unofficial study companion and is not affiliated with any college.
