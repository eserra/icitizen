import { QUESTIONS, Question, TEST_SIZE } from "./questions";

// ---------- localStorage persistence ----------

const EXPOSURE_KEY = "icitizen:exposure";
const HISTORY_KEY = "icitizen:history";
const STATE_KEY = "icitizen:stateAnswers";

/** questionId -> answerIndex -> times shown as the correct option */
export type ExposureMap = Record<string, Record<string, number>>;

export interface TestRecord {
  date: string;
  correct: number;
  total: number;
  passed: boolean;
}

export interface StateAnswers {
  senator?: string;
  representative?: string;
  governor?: string;
  capital?: string;
}

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const getExposure = () => readJSON<ExposureMap>(EXPOSURE_KEY, {});
export const getHistory = () => readJSON<TestRecord[]>(HISTORY_KEY, []);
export const getStateAnswers = () => readJSON<StateAnswers>(STATE_KEY, {});
export const saveStateAnswers = (a: StateAnswers) => writeJSON(STATE_KEY, a);

export function recordExposure(questionId: number, answerIndex: number) {
  const map = getExposure();
  const q = map[questionId] ?? {};
  q[answerIndex] = (q[answerIndex] ?? 0) + 1;
  map[questionId] = q;
  writeJSON(EXPOSURE_KEY, map);
}

export function recordTest(correct: number, total: number, passed: boolean) {
  const history = getHistory();
  history.push({ date: new Date().toISOString(), correct, total, passed });
  writeJSON(HISTORY_KEY, history);
}

export function resetProgress() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(EXPOSURE_KEY);
  window.localStorage.removeItem(HISTORY_KEY);
}

// ---------- test generation ----------

export interface QuizItem {
  question: Question;
  /** Multiple choice options, shuffled. Empty for self-graded items. */
  options: string[];
  /** Index into `options` of the correct option (-1 for self-graded). */
  correctOption: number;
  /** Index into question.answers of the acceptable answer used this round. */
  answerIndex: number;
  /** Self-graded reveal card (state-specific questions with a user-provided answer). */
  selfGraded: boolean;
  /** The answer to display for self-graded items. */
  revealAnswer?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick the acceptable answer the user has seen least often as the correct
 * option, so that repeated tests eventually expose every acceptable answer.
 */
function pickLeastSeenAnswer(q: Question, exposure: ExposureMap): number {
  const counts = exposure[q.id] ?? {};
  let minCount = Infinity;
  let candidates: number[] = [];
  for (let i = 0; i < q.answers.length; i++) {
    const c = counts[i] ?? 0;
    if (c < minCount) {
      minCount = c;
      candidates = [i];
    } else if (c === minCount) {
      candidates.push(i);
    }
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

const STATE_ANSWER_FIELD: Record<number, keyof StateAnswers> = {
  23: "senator",
  29: "representative",
  61: "governor",
  62: "capital",
};

/**
 * Build a new 20-question test (mirrors the real 2025 test: 20 of 128 questions).
 * State-specific questions are included as self-graded cards only when the user
 * has entered their answers in Settings.
 */
export function buildTest(size: number = TEST_SIZE): QuizItem[] {
  const exposure = getExposure();
  const stateAnswers = getStateAnswers();

  const eligible = QUESTIONS.filter((q) => {
    if (!q.stateSpecific) return true;
    const field = STATE_ANSWER_FIELD[q.id];
    return Boolean(field && stateAnswers[field]?.trim());
  });

  const selected = shuffle(eligible).slice(0, size);

  return selected.map((q) => {
    if (q.stateSpecific) {
      const field = STATE_ANSWER_FIELD[q.id];
      return {
        question: q,
        options: [],
        correctOption: -1,
        answerIndex: -1,
        selfGraded: true,
        revealAnswer: stateAnswers[field]!.trim(),
      };
    }
    const answerIndex = pickLeastSeenAnswer(q, exposure);
    const correct = q.answers[answerIndex];
    const distractors = shuffle(q.distractors).slice(0, 3);
    const options = shuffle([correct, ...distractors]);
    return {
      question: q,
      options,
      correctOption: options.indexOf(correct),
      answerIndex,
      selfGraded: false,
    };
  });
}

// ---------- progress stats ----------

export interface QuestionProgress {
  question: Question;
  seen: number;
  total: number;
}

export function answerCoverage(): QuestionProgress[] {
  const exposure = getExposure();
  return QUESTIONS.filter((q) => !q.stateSpecific).map((q) => {
    const counts = exposure[q.id] ?? {};
    let seen = 0;
    for (let i = 0; i < q.answers.length; i++) {
      if ((counts[i] ?? 0) > 0) seen++;
    }
    return { question: q, seen, total: q.answers.length };
  });
}
