import { QUESTIONS, Question, TEST_SIZE } from "./questions";
import { selectQuestions, shuffle } from "./selection";

// ---------- localStorage persistence ----------

const EXPOSURE_KEY = "icitizen:exposure";
const HISTORY_KEY = "icitizen:history";
const STATE_KEY = "icitizen:stateAnswers";

/**
 * questionId -> answerIndex -> times shown as the correct option.
 *
 * Self-graded (state) questions record under `-1`: they have no acceptable
 * answer to rotate, but they still need to count as asked so test selection
 * does not treat them as permanently unseen. Readers that walk a question's
 * real answers by index skip `-1` for free.
 */
export type ExposureMap = Record<string, Record<string, number>>;

/** How the user answers: pick from four options, or type the answer blind. */
export type QuizMode = "choice" | "typed";

export interface TestRecord {
  date: string;
  correct: number;
  total: number;
  passed: boolean;
  /** Absent on tests taken before typed mode existed; those were all multiple choice. */
  mode?: QuizMode;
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

/** How many times each question has been asked, across all its answers. */
export function timesAsked(exposure: ExposureMap): Record<number, number> {
  const totals: Record<number, number> = {};
  for (const [id, counts] of Object.entries(exposure)) {
    totals[Number(id)] = Object.values(counts).reduce((sum, n) => sum + n, 0);
  }
  return totals;
}

export function recordTest(
  correct: number,
  total: number,
  passed: boolean,
  mode: QuizMode = "choice"
) {
  const history = getHistory();
  history.push({ date: new Date().toISOString(), correct, total, passed, mode });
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
  /** Multiple choice options, shuffled. Empty in typed mode and for self-graded items. */
  options: string[];
  /** Index into `options` of the correct option (-1 when there are no options). */
  correctOption: number;
  /** Index into question.answers of the acceptable answer used this round. */
  answerIndex: number;
  /** Self-graded reveal card (state-specific questions with a user-provided answer). */
  selfGraded: boolean;
  /** The answer to display for self-graded items. */
  revealAnswer?: string;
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
 *
 * Questions are not drawn uniformly — see lib/selection.ts. The test favours
 * whatever you have been asked least, so the whole bank comes round quickly.
 *
 * In typed mode there are no options to build: the user never sees alternatives,
 * and any USCIS-acceptable answer counts, so `answerIndex` only picks which
 * answer to lead with when the result is revealed.
 */
export function buildTest(
  size: number = TEST_SIZE,
  mode: QuizMode = "choice"
): QuizItem[] {
  const exposure = getExposure();
  const stateAnswers = getStateAnswers();

  const eligible = QUESTIONS.filter((q) => {
    if (!q.stateSpecific) return true;
    const field = STATE_ANSWER_FIELD[q.id];
    return Boolean(field && stateAnswers[field]?.trim());
  });

  const selected = selectQuestions(eligible, timesAsked(exposure), size);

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
    if (mode === "typed") {
      return {
        question: q,
        options: [],
        correctOption: -1,
        answerIndex,
        selfGraded: false,
      };
    }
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
