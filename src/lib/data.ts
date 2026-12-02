import hwCourse from '@/data/hw-course.json';
import hwProblems from '@/data/hw-problems.json';
import javaCourse from '@/data/java-course.json';
import javaProblems from '@/data/java-problems.json';
import logicCourse from '@/data/logic-course.json';
import logicProblems from '@/data/logic-problems.json';
import sysCourse from '@/data/sys-course.json';
import sysProblems from '@/data/sys-problems.json';

export type Level = 'B' | 'I' | 'A';
export type ModuleLevel = 'Basic' | 'Intermediate' | 'Advanced';

export interface Section { h: string; p: string; code: string }
export interface CourseModule {
  id: string;
  lvl: ModuleLevel;
  t: string;
  sub: string;
  sections: Section[];
  keys: string[];
  mistakes: string[];
  check?: { q: string; a: string };
}

interface BaseProblem { id: number; lvl: Level; mod: string; t: string; task: string; hint: string; why?: string }
export interface CodeProblem extends BaseProblem { type: 'code'; sol: string; inp: string; out: string; starter: string }
export interface McqProblem extends BaseProblem { type: 'mcq'; opts: string[]; a: number; why: string }
export interface NumProblem extends BaseProblem { type: 'num'; a: number; base: number; tol: number; unit: string; why: string }
export interface BoolProblem extends BaseProblem { type: 'bool'; a: string; max: number; vars: string[]; why: string }
export interface EssayProblem extends BaseProblem { type: 'essay'; model: string; why: string }
export type Problem = CodeProblem | McqProblem | NumProblem | BoolProblem | EssayProblem;

export type SubjectKey = 'java' | 'logic' | 'hw' | 'sys';

export interface SubjectMeta {
  key: SubjectKey;
  name: string;
  word: string;
  code: string;
  full: string;
  title: [string, string];
  lead: string;
}

export const ORDER: SubjectKey[] = ['java', 'logic', 'hw', 'sys'];

export const META: Record<SubjectKey, SubjectMeta> = {
  java: { key: 'java', name: 'Java', word: 'Java', code: 'CS4001', full: 'Programming in Java', title: ['From hello world', 'to threads'],
    lead: 'A complete Java course from your first println to streams, threads and algorithms, plus 100 coding problems you can write, run and check.' },
  logic: { key: 'logic', name: 'Logic', word: 'Logic', code: 'MA4001', full: 'Logic and Problem Solving', title: ['From true and false', 'to K-maps'],
    lead: 'Propositions, truth tables, logic laws, gates, Boolean algebra and K-maps, plus 100 problems that check your truth values and simplified expressions.' },
  hw: { key: 'hw', name: 'Hardware', word: 'Hardware', code: 'CT4005', full: 'Computer Hardware & Software Architectures', title: ['From bits', 'to storage'],
    lead: 'Number systems, the CPU, buses, memory and storage, plus 100 problems on conversions, two’s complement, file sizes and hardware concepts.' },
  sys: { key: 'sys', name: 'Systems', word: 'Systems', code: 'CC4057', full: 'Introduction to Information Systems', title: ['From data', 'to decisions'],
    lead: 'Data and information, types of information systems, ERP and databases, the SDLC, feasibility and security, plus 100 problems including written answers.' },
};

const withType = (list: unknown[]) => (list as Record<string, unknown>[]).map((p) => ({ type: 'code', ...p }) as Problem);

const COURSES: Record<SubjectKey, CourseModule[]> = {
  java: javaCourse as unknown as CourseModule[],
  logic: logicCourse as unknown as CourseModule[],
  hw: hwCourse as unknown as CourseModule[],
  sys: sysCourse as unknown as CourseModule[],
};
const PROBLEMS: Record<SubjectKey, Problem[]> = {
  java: withType(javaProblems),
  logic: withType(logicProblems),
  hw: withType(hwProblems),
  sys: withType(sysProblems),
};

export const LEVEL_NAME: Record<Level, string> = { B: 'Beginner', I: 'Intermediate', A: 'Advanced' };

export function isSubject(k: unknown): k is SubjectKey {
  return typeof k === 'string' && (ORDER as string[]).includes(k);
}
export const getCourse = (k: SubjectKey) => COURSES[k];
export const getProblems = (k: SubjectKey) => PROBLEMS[k];
export const getModule = (k: SubjectKey, id: string) => COURSES[k].find((m) => m.id === id);
export const getProblem = (k: SubjectKey, id: number) => PROBLEMS[k].find((p) => p.id === id);
export const moduleTitle = (k: SubjectKey, id: string) => getModule(k, id)?.t ?? id;

/** A light summary for list views (keeps client bundles small). */
export function problemSummaries(k: SubjectKey) {
  return PROBLEMS[k].map((p) => ({ id: p.id, lvl: p.lvl, t: p.t, mod: p.mod, modTitle: moduleTitle(k, p.mod), type: p.type, search: `${p.t} ${p.task.replace(/<[^>]+>/g, '')}`.toLowerCase() }));
}
export type ProblemSummary = ReturnType<typeof problemSummaries>[number];
