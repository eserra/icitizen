// Which questions a practice test asks.
//
// A uniform random draw needs ~31 tests before you have seen all 128 questions
// — the coupon-collector tail, where the last few stragglers take as long as the
// first hundred — and it re-drills what you already know at exactly the rate it
// shows you something new.
//
// So most of each test comes from the questions asked least often, with a few
// slots held back for ones you have already met, so early material does not go
// stale while the rest of the bank is still being introduced.

/** The only thing selection needs to know about a question. */
export interface Selectable {
  id: number;
}

/** Slots per test held back for questions you have already been asked. */
export const REVIEW_SLOTS = 5;

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Pick the questions for one test.
 *
 * `timesAsked` maps question id to how many times it has been asked; anything
 * missing counts as never asked.
 */
export function selectQuestions<T extends Selectable>(
  pool: T[],
  timesAsked: Record<number, number>,
  size: number
): T[] {
  if (size >= pool.length) return shuffle(pool);

  const asked = (q: T) => timesAsked[q.id] ?? 0;

  // Review needs something to review, and can never outgrow the test itself.
  const seen = pool.filter((q) => asked(q) > 0);
  const reviewCount = Math.min(REVIEW_SLOTS, seen.length, size);
  const review = shuffle(seen).slice(0, reviewCount);
  const taken = new Set(review.map((q) => q.id));

  // Shuffle first, then order by how often each has been asked. Sort is stable,
  // so the shuffle survives within each tier: questions asked equally often stay
  // in random order rather than always coming up in question-bank order.
  const byLeastAsked = shuffle(pool.filter((q) => !taken.has(q.id))).sort(
    (a, b) => asked(a) - asked(b)
  );

  // Shuffle the result so the review questions are not all at the front.
  return shuffle([...review, ...byLeastAsked.slice(0, size - reviewCount)]);
}
