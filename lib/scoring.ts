// Free-text answer scoring for the typed-answer quiz mode.
//
// The real civics test is oral: the officer hears an answer in the applicant's
// own words and decides whether it is right. Typed mode approximates that with
// a deterministic, offline matcher — no network, no model — built around three
// ideas:
//
//   1. NORMALIZE aggressively (case, punctuation, articles, plurals, spelled-out
//      numbers, "United States"/"U.S."/"USA"), so wording differences vanish.
//   2. EXPAND each official answer into variants, because USCIS writes optional
//      words in parentheses: "The President (of the United States)" accepts both
//      "the president" and "the president of the United States".
//   3. GRADE in tiers, from exact match down to key-term coverage, and report a
//      three-way verdict. Anything genuinely ambiguous comes back as "close" so
//      the UI can hand the call to the person studying, rather than guessing.

import type { Question } from "./questions";

export type Verdict = "correct" | "close" | "incorrect";

export interface GradeResult {
  verdict: Verdict;
  /** Confidence the typed answer is right, 0..1. */
  score: number;
  /** Index into `answers` of the best-matching acceptable answer (-1 if none). */
  matchedAnswerIndex: number;
  /** Text of the best-matching acceptable answer (null if none). */
  matchedAnswer: string | null;
  /** Short human-readable explanation of how the grade was reached. */
  reason: string;
}

/** At or above this score the answer is auto-accepted. */
export const CORRECT_THRESHOLD = 0.85;
/** At or above this score the answer is "close" and the user decides. */
export const CLOSE_THRESHOLD = 0.55;

// ---------- normalization ----------

// Dropped before comparing. "us" is deliberately absent: it is how "U.S." and
// "United States" normalize, and it carries meaning here.
const STOPWORDS = new Set([
  "the", "a", "an", "of", "to", "in", "on", "at", "by", "for", "from", "with",
  "as", "is", "are", "was", "were", "be", "been", "being", "am", "do", "does",
  "did", "has", "have", "had", "will", "would", "shall", "should", "can",
  "could", "may", "might", "must", "that", "this", "these", "those", "there",
  "it", "its", "his", "her", "hers", "their", "theirs", "our", "ours", "your",
  "yours", "my", "mine", "i", "you", "he", "she", "they", "we", "them", "him",
  "then", "than", "so", "such", "about", "into", "onto", "just", "also",
  "very", "answer",
]);

// Country/qualifier tokens: real content, but so often dropped in speech that a
// missing one should barely move the needle.
const LOW_WEIGHT = new Set(["us", "american", "america", "national", "federal"]);

// Conversational scaffolding. People type "I think it's X"; those words are not
// part of the answer, so they must not count against it.
const FILLER = new Set([
  "think", "guess", "believe", "know", "say", "said", "mean", "remember",
  "maybe", "probably", "definitely", "actually", "really", "pretty", "sure",
  "word", "thing", "something", "anything", "called", "well", "ok", "okay",
  "like", "question", "reckon", "suppose",
]);

const NEGATIONS = new Set([
  "not", "no", "never", "nor", "cannot", "cant", "dont", "doesnt", "didnt",
  "isnt", "arent", "wasnt", "werent", "wont", "none", "neither", "without",
]);

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
  thousand: 1000,
};

const ORDINAL_WORDS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7,
  eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13,
  fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17,
  eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30,
  fortieth: 40, fiftieth: 50, sixtieth: 60, seventieth: 70, eightieth: 80,
  ninetieth: 90, hundredth: 100,
};

/** Multi-word rewrites, applied in order to the space-joined string. */
const PHRASE_ALIASES: [RegExp, string][] = [
  [/\bunited states of america\b/g, "us"],
  [/\bunited states\b/g, "us"],
  [/\busa\b/g, "us"],
  [/\bu s a\b/g, "us"],
  [/\bu s\b/g, "us"],
  [/\bamerican government\b/g, "us government"],
  [/\bgovt\b/g, "government"],
  [/\bconstitution of the us\b/g, "us constitution"],
  [/\bhouse of representatives\b/g, "house of representatives"],
  [/\breps\b/g, "representatives"],
  [/\bwwi\b/g, "world war 1"],
  [/\bww1\b/g, "world war 1"],
  [/\bwwii\b/g, "world war 2"],
  [/\bww2\b/g, "world war 2"],
  [/\bworld war one\b/g, "world war 1"],
  [/\bworld war two\b/g, "world war 2"],
  [/\bmlk\b/g, "martin luther king jr"],
  [/\bdc\b/g, "dc"],
  [/\bscotus\b/g, "supreme court"],
];

/** Strip accents, unify quotes/dashes, drop punctuation, collapse whitespace. */
function clean(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015]/g, " ")
    .replace(/&/g, " and ")
    .replace(/[.'"]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Fold spelled-out numbers into digits so "twenty-seven", "27" and "twenty
 * seventh" all compare equal. Runs of number words combine ("four hundred
 * thirty five" -> 435); an ordinal ends the run ("twenty second" -> 22).
 */
const NUMBER_VOCAB = [...Object.keys(NUMBER_WORDS), ...Object.keys(ORDINAL_WORDS)];

/**
 * Map a misspelled number word onto the real one ("twnty" -> "twenty"). Only
 * for tokens of five characters or more: at four, "for"/"four", "to"/"two" and
 * "on"/"one" would all collide with ordinary English.
 */
function resolveNumberWord(token: string): string {
  if (token.length < 5 || token in NUMBER_WORDS || token in ORDINAL_WORDS) return token;
  for (const word of NUMBER_VOCAB) {
    if (Math.abs(word.length - token.length) <= 1 && levenshtein(token, word) === 1) {
      return word;
    }
  }
  return token;
}

function foldNumbers(input: string[]): string[] {
  const tokens = input.map(resolveNumberWord);
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (!(token in NUMBER_WORDS) && !(token in ORDINAL_WORDS)) {
      // "22nd" / "1st" -> "22" / "1"
      out.push(token.replace(/^(\d+)(st|nd|rd|th)$/, "$1"));
      i++;
      continue;
    }
    let total = 0;
    let current = 0;
    while (i < tokens.length) {
      const t = tokens[i];
      const cardinal = NUMBER_WORDS[t];
      const ordinal = ORDINAL_WORDS[t];
      if (cardinal === undefined && ordinal === undefined) break;
      const value = cardinal ?? ordinal;
      if (value === 1000) {
        total += (current || 1) * 1000;
        current = 0;
      } else if (value === 100) {
        current = (current || 1) * 100;
      } else {
        current += value;
      }
      i++;
      if (ordinal !== undefined) break; // an ordinal terminates the run
    }
    out.push(String(total + current));
  }
  return out;
}

/** Light suffix stripping so "vote"/"voting"/"votes" share a stem. */
function stem(token: string): string {
  if (/^\d+$/.test(token) || token.length <= 3) return token;
  let t = token;
  if (t.endsWith("ies") && t.length > 4) t = t.slice(0, -3) + "y";
  else if (t.endsWith("sses")) t = t.slice(0, -2);
  else if (t.endsWith("s") && !t.endsWith("ss") && !t.endsWith("us")) t = t.slice(0, -1);
  if (t.endsWith("ing") && t.length > 5) t = t.slice(0, -3);
  else if (t.endsWith("ed") && t.length > 4) t = t.slice(0, -2);
  if (t.endsWith("e") && t.length > 3) t = t.slice(0, -1);
  return t;
}

export interface Normalized {
  /** Normalized text, stopwords removed, numbers folded. */
  text: string;
  /** Tokens of `text`. */
  tokens: string[];
  /** Stemmed tokens, used for key-term coverage. */
  stems: string[];
  /** True if the text contains a negation word. */
  negated: boolean;
}

export function normalize(text: string): Normalized {
  let s = clean(text);
  for (const [pattern, replacement] of PHRASE_ALIASES) s = s.replace(pattern, replacement);
  s = s.replace(/\s+/g, " ").trim();

  const raw = s ? s.split(" ") : [];
  const negated = raw.some((t) => NEGATIONS.has(t));

  let tokens = foldNumbers(raw).filter((t) => t && !STOPWORDS.has(t));
  // "Nine (9)" folds to ["9", "9"]; keep one.
  tokens = tokens.filter((t, i) => t !== tokens[i - 1]);
  // Don't let stopword removal erase a short answer entirely.
  if (tokens.length === 0 && raw.length > 0) tokens = foldNumbers(raw);

  return {
    text: tokens.join(" "),
    tokens,
    stems: tokens.map(stem),
    negated,
  };
}

// ---------- parenthetical variants ----------

const MAX_PAREN_GROUPS = 4;

/**
 * USCIS marks optional wording with parentheses. Expand an official answer into
 * every combination of keeping/dropping those groups, so each is a full answer
 * the user may reasonably have typed.
 */
export function answerVariants(answer: string): string[] {
  const groups: { start: number; end: number }[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < answer.length; i++) {
    if (answer[i] === "(") {
      if (depth === 0) start = i;
      depth++;
    } else if (answer[i] === ")") {
      depth--;
      if (depth === 0 && start >= 0) {
        groups.push({ start, end: i });
        start = -1;
      }
      if (depth < 0) depth = 0;
    }
  }

  if (groups.length === 0) return [answer];

  const build = (keep: boolean[]) => {
    let out = "";
    let cursor = 0;
    groups.forEach((g, i) => {
      out += answer.slice(cursor, g.start);
      if (keep[i]) out += answer.slice(g.start + 1, g.end);
      cursor = g.end + 1;
    });
    return (out + answer.slice(cursor)).replace(/\s+/g, " ").trim();
  };

  // Too many groups to enumerate: keep the two endpoints.
  if (groups.length > MAX_PAREN_GROUPS) {
    return [build(groups.map(() => true)), build(groups.map(() => false))];
  }

  const variants = new Set<string>();
  for (let mask = 0; mask < 1 << groups.length; mask++) {
    variants.add(build(groups.map((_, i) => Boolean(mask & (1 << i)))));
  }
  return [...variants].filter(Boolean);
}

// ---------- similarity primitives ----------

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

function similarity(a: string, b: string): number {
  const longest = Math.max(a.length, b.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(a, b) / longest;
}

/**
 * Are two stems the same word, allowing for a typo?
 *
 * Deliberately tight. Loosening this to two edits on medium words makes
 * "African" match "American" — a wrong answer scored right.
 */
function tokensMatch(a: string, b: string): boolean {
  if (a === b) return true;
  // Never fuzz digits into each other: "13" and "18" are different answers.
  if (/\d/.test(a) || /\d/.test(b)) return false;
  const shortest = Math.min(a.length, b.length);
  if (shortest < 5 || Math.abs(a.length - b.length) > 2) return false;
  return levenshtein(a, b) <= (shortest >= 9 ? 2 : 1);
}

/** Digits carry the whole meaning of "Six (6) years"; they must agree exactly. */
function numbersAgree(a: Normalized, b: Normalized): boolean {
  const digits = (n: Normalized) => n.tokens.filter((t) => /^\d+$/.test(t)).sort().join(",");
  return digits(a) === digits(b);
}

const weightOf = (stemToken: string) => (LOW_WEIGHT.has(stemToken) ? 0.25 : 1);

/** How much an unmatched word placed after the answer counts against it. */
const TRAILING_WEIGHT = 0.2;

interface Coverage {
  /** Weighted share of the reference's terms present in the input, 0..1. */
  covered: number;
  /**
   * How much of what the user said the reference does not account for, as
   * unmatched-weight / (reference-weight + unmatched-weight). Filler words are
   * excluded, and trailing words count for little (see TRAILING_WEIGHT). High
   * values mean the user put something meaningful in front of the official
   * answer — "vice" president, "Theodore" Roosevelt — which changes the answer
   * rather than elaborating on it.
   */
  extra: number;
}

function coverage(input: Normalized, reference: Normalized, strict = false): Coverage {
  const used = new Set<number>();
  let matchedWeight = 0;
  let totalWeight = 0;

  for (const refStem of reference.stems) {
    const w = weightOf(refStem);
    totalWeight += w;
    const hit = input.stems.findIndex((s, i) => !used.has(i) && tokensMatch(s, refStem));
    if (hit >= 0) {
      used.add(hit);
      matchedWeight += w;
    }
  }

  // English puts qualifiers in front of the head word, so an unmatched word
  // BEFORE the answer usually changes it ("vice president"), while one after it
  // usually just elaborates ("Congress makes laws", "vote in a federal
  // election"). Discount the trailing ones heavily.
  const firstMatch = used.size ? Math.min(...used) : input.stems.length;
  let extraWeight = 0;
  input.stems.forEach((s, i) => {
    if (used.has(i) || FILLER.has(s) || FILLER.has(input.tokens[i])) return;
    extraWeight += weightOf(s) * (!strict && i > firstMatch ? TRAILING_WEIGHT : 1);
  });

  return {
    covered: totalWeight === 0 ? 0 : matchedWeight / totalWeight,
    extra:
      totalWeight + extraWeight === 0 ? 0 : extraWeight / (totalWeight + extraWeight),
  };
}

const sameMultiset = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");

// ---------- single-answer scoring ----------

interface Scored {
  score: number;
  reason: string;
}

/**
 * Score a typed answer against one variant of one official answer.
 *
 * `strict` drops the allowance for trailing elaboration. List questions grade
 * one item at a time, and there the leftover words are the *next* items, not
 * elaboration — without this, "christmas, thanksgiving, labor day" matches
 * "Christmas Day" as a whole and the other two items are swallowed.
 */
function scoreVariant(input: Normalized, reference: Normalized, strict = false): Scored {
  if (!input.text || !reference.text) return { score: 0, reason: "empty answer" };

  if (input.text === reference.text) {
    return { score: 1, reason: "matches the official answer" };
  }
  if (sameMultiset(input.tokens, reference.tokens)) {
    return { score: 0.97, reason: "same words, different order" };
  }
  if (sameMultiset(input.stems, reference.stems)) {
    return { score: 0.95, reason: "same answer, different word forms" };
  }

  const whole = similarity(input.text, reference.text);
  if (whole >= 0.85 && numbersAgree(input, reference)) {
    return { score: Math.max(0.86, whole), reason: "close enough on spelling" };
  }

  const { covered, extra } = coverage(input, reference, strict);
  if (covered >= 0.999) {
    // Every key term is there. A little unmatched wording is normal speech; a
    // lot of it means the user said something the official answer does not.
    const penalty = Math.min(0.45, Math.max(0, extra - 0.25) * 1.2);
    return {
      score: 0.93 - penalty,
      reason: penalty ? "has the key terms, plus wording we can't verify" : "has all the key terms",
    };
  }
  if (covered >= 0.85) return { score: 0.75, reason: "has almost all the key terms" };
  if (covered >= 0.6) return { score: 0.62, reason: "has most of the key terms" };
  if (covered >= 0.35) return { score: 0.4, reason: "has some of the key terms" };

  return { score: Math.max(covered * 0.5, whole * 0.4), reason: "does not match" };
}

// ---------- list questions ("Name five of the 13 original states") ----------

// Words that join items but never belong to one. Stripped before segmenting so
// "Virginia and Georgia" reads as two items rather than one three-token phrase.
const LIST_CONNECTORS = new Set(["and", "or", "plus"]);

/** A window of an already-normalized answer, ready to compare against the pool. */
function sliceNormalized(source: Normalized, start: number, end: number): Normalized {
  const tokens = source.tokens.slice(start, end);
  return {
    text: tokens.join(" "),
    tokens,
    stems: source.stems.slice(start, end),
    negated: false,
  };
}

/**
 * Does this window of the user's answer name exactly this pool entry?
 *
 * `extra === 0` is the point: the window has to be fully accounted for by the
 * entry, with nothing spilling over. Scoring alone is not enough — one stray
 * token sits inside the extra-word allowance, so "New Year's Day Memorial"
 * scores as "New Year's Day" and swallows the item after it.
 */
function windowNamesEntry(window: Normalized, entry: string): boolean {
  if (!window.text) return false;
  for (const variant of answerVariants(entry)) {
    const reference = normalize(variant);
    if (!reference.text) continue;
    if (coverage(window, reference, true).extra > 0) continue;
    if (scoreVariant(window, reference, true).score >= CORRECT_THRESHOLD) return true;
  }
  return false;
}

function gradeList(
  input: string,
  list: NonNullable<Question["listAnswer"]>,
  answers: string[]
): GradeResult {
  // Longest pool entry, in tokens — the widest window worth trying.
  const maxWindow = list.pool.reduce(
    (longest, entry) =>
      answerVariants(entry).reduce(
        (best, v) => Math.max(best, normalize(v).tokens.length),
        longest
      ),
    1
  );

  const full = normalize(input);
  // Keep a connector if some pool entry actually uses it as a word.
  const droppable = new Set(
    [...LIST_CONNECTORS].filter(
      (c) => !list.pool.some((entry) => normalize(entry).tokens.includes(c))
    )
  );
  const keep = full.tokens
    .map((t, i) => (droppable.has(t) ? -1 : i))
    .filter((i) => i >= 0);
  const answer: Normalized = {
    text: keep.map((i) => full.tokens[i]).join(" "),
    tokens: keep.map((i) => full.tokens[i]),
    stems: keep.map((i) => full.stems[i]),
    negated: false,
  };

  // Walk the answer, taking the longest run of words that names an unclaimed
  // item. Punctuation is a hint, not a requirement: people separate items with
  // commas, newlines, or nothing at all.
  //
  // Words that name nothing are stepped over, which is what lets "i think new
  // york, georgia, ..." and numbered lists work. The cost is that a wrong name
  // built on a right one still counts — "West Virginia" reads as Virginia,
  // "Christmas Eve" as Christmas. Rejecting those would mean rejecting any
  // unrecognized neighbouring word, which throws out the verbose answers this
  // is here to accept.
  const matched = new Set<number>();
  let i = 0;
  while (i < answer.tokens.length) {
    let consumed = 0;
    for (let width = Math.min(maxWindow, answer.tokens.length - i); width >= 1; width--) {
      const window = sliceNormalized(answer, i, i + width);
      const hit = list.pool.findIndex(
        (entry, index) => !matched.has(index) && windowNamesEntry(window, entry)
      );
      if (hit >= 0) {
        matched.add(hit);
        consumed = width;
        break;
      }
    }
    i += consumed || 1;
  }

  const need = list.count;
  const got = matched.size;
  const score = Math.min(1, got / need);
  // Show the full name, without the parentheses that mark its optional half.
  const named = [...matched].map((i) => list.pool[i].replace(/[()]/g, "")).join(", ");

  if (got >= need) {
    return {
      verdict: "correct",
      score: 1,
      matchedAnswerIndex: 0,
      matchedAnswer: answers[0] ?? null,
      reason: `named ${got} of the ${need} needed: ${named}`,
    };
  }
  return {
    verdict: got > 0 && score >= CLOSE_THRESHOLD ? "close" : "incorrect",
    score,
    matchedAnswerIndex: -1,
    matchedAnswer: answers[0] ?? null,
    reason: got
      ? `only ${got} of ${need} recognized: ${named}`
      : `no valid items recognized — name ${need}`,
  };
}

// ---------- public API ----------

/**
 * Grade a typed answer against every acceptable answer for a question.
 *
 * Typed mode hides the alternatives, so — unlike multiple choice, which pins one
 * acceptable answer as "the" correct option — any USCIS-acceptable answer counts.
 */
export function gradeTypedAnswer(input: string, answers: string[]): GradeResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      verdict: "incorrect",
      score: 0,
      matchedAnswerIndex: -1,
      matchedAnswer: answers[0] ?? null,
      reason: "no answer given",
    };
  }

  const normInput = normalize(trimmed);
  let best: Scored = { score: 0, reason: "does not match" };
  let bestIndex = -1;

  answers.forEach((answer, index) => {
    for (const variant of answerVariants(answer)) {
      const result = scoreVariant(normInput, normalize(variant));
      if (result.score > best.score) {
        best = result;
        bestIndex = index;
      }
    }
  });

  let { score, reason } = best;

  // A negation the official answer doesn't have flips the meaning. Never
  // auto-accept those; let the user judge.
  if (score >= CORRECT_THRESHOLD && bestIndex >= 0 && normInput.negated) {
    const referenceNegated = answerVariants(answers[bestIndex]).some(
      (v) => normalize(v).negated
    );
    if (!referenceNegated) {
      score = Math.min(score, 0.7);
      reason = "matches the wording, but you wrote it as a negative";
    }
  }

  const verdict: Verdict =
    score >= CORRECT_THRESHOLD ? "correct" : score >= CLOSE_THRESHOLD ? "close" : "incorrect";

  return {
    verdict,
    score,
    matchedAnswerIndex: score >= CLOSE_THRESHOLD ? bestIndex : -1,
    matchedAnswer: score >= CLOSE_THRESHOLD && bestIndex >= 0 ? answers[bestIndex] : null,
    reason,
  };
}

/** Grade a typed answer for a whole question, handling list-style questions. */
export function gradeQuestion(input: string, question: Question): GradeResult {
  if (question.listAnswer) {
    return gradeList(input, question.listAnswer, question.answers);
  }
  return gradeTypedAnswer(input, question.answers);
}
