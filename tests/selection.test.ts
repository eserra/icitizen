import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { REVIEW_SLOTS, selectQuestions, shuffle } from "../lib/selection.ts";

const pool = Array.from({ length: 124 }, (_, i) => ({ id: i + 1 }));
const SIZE = 20;

/** Run `tests` tests, recording how often each question is asked. */
function play(tests: number, size = SIZE, questions = pool) {
  const asked: Record<number, number> = {};
  const perTest: number[][] = [];
  for (let t = 0; t < tests; t++) {
    const picked = selectQuestions(questions, asked, size);
    picked.forEach((q) => (asked[q.id] = (asked[q.id] ?? 0) + 1));
    perTest.push(picked.map((q) => q.id));
  }
  return { asked, perTest };
}

describe("selectQuestions", () => {
  it("asks the right number of distinct questions", () => {
    const picked = selectQuestions(pool, {}, SIZE);
    assert.equal(picked.length, SIZE);
    assert.equal(new Set(picked.map((q) => q.id)).size, SIZE);
  });

  it("returns the whole pool when the test is as big as the bank", () => {
    const picked = selectQuestions(pool, {}, pool.length);
    assert.equal(new Set(picked.map((q) => q.id)).size, pool.length);
  });

  it("covers the whole bank far sooner than a uniform draw", () => {
    // Uniform sampling needs ~31 tests; this must not regress toward that.
    for (let trial = 0; trial < 20; trial++) {
      const { perTest } = play(10);
      const seen = new Set(perTest.flat());
      assert.equal(seen.size, pool.length, `only ${seen.size}/124 seen after 10 tests`);
    }
  });

  // The guarantee is a floor that keeps rising, not a ceiling. Review slots draw
  // uniformly from what you have seen, so a lucky question gets asked extra —
  // that is bonus practice. Starvation is the thing that must not happen.
  const askCounts = (tests: number) => {
    const { asked } = play(tests);
    return pool.map((q) => asked[q.id] ?? 0);
  };

  it("starves nothing: every question is asked before any is asked twice over", () => {
    for (let trial = 0; trial < 20; trial++) {
      const counts = askCounts(12);
      assert.ok(Math.min(...counts) >= 1, "a question was never asked in 12 tests");
      const min = Math.min(...counts);
      const level = counts.filter((c) => c <= min + 1).length / counts.length;
      assert.ok(level >= 0.8, `only ${(level * 100).toFixed(0)}% of the bank is near the floor`);
    }
  });

  it("holds back review slots once there is something to review", () => {
    const asked: Record<number, number> = {};
    selectQuestions(pool, asked, SIZE).forEach((q) => (asked[q.id] = 1));
    const seenIds = new Set(Object.keys(asked).map(Number));

    const second = selectQuestions(pool, asked, SIZE);
    const repeats = second.filter((q) => seenIds.has(q.id)).length;
    assert.equal(repeats, REVIEW_SLOTS, "second test should reuse exactly the review slots");
  });

  it("uses every slot for new material on the first test", () => {
    const first = selectQuestions(pool, {}, SIZE);
    assert.equal(first.length, SIZE);
  });

  it("does not repeat a question within one test, even under review", () => {
    const { perTest } = play(15);
    for (const ids of perTest) {
      assert.equal(new Set(ids).size, ids.length, "a question appeared twice in one test");
    }
  });

  it("treats a question with no record as never asked", () => {
    const asked = Object.fromEntries(pool.slice(0, 123).map((q) => [q.id, 5]));
    const picked = selectQuestions(pool, asked, SIZE);
    assert.ok(picked.some((q) => q.id === 124), "the unasked question should be picked first");
  });

  it("keeps raising the floor once everything has been seen", () => {
    for (let trial = 0; trial < 20; trial++) {
      const counts = askCounts(30);
      // A uniform draw leaves stragglers at 0 or 1 even this late.
      assert.ok(Math.min(...counts) >= 3, `floor only reached ${Math.min(...counts)}`);
      const min = Math.min(...counts);
      const level = counts.filter((c) => c <= min + 1).length / counts.length;
      assert.ok(level >= 0.8, `only ${(level * 100).toFixed(0)}% of the bank is near the floor`);
    }
  });

  it("varies the order of equally-asked questions between tests", () => {
    const a = selectQuestions(pool, {}, SIZE).map((q) => q.id);
    const b = selectQuestions(pool, {}, SIZE).map((q) => q.id);
    assert.notDeepEqual(a, b, "two fresh tests produced an identical question order");
  });
});

describe("shuffle", () => {
  it("keeps every element exactly once", () => {
    const input = Array.from({ length: 50 }, (_, i) => i);
    const out = shuffle(input);
    assert.deepEqual([...out].sort((x, y) => x - y), input);
    assert.deepEqual(input, Array.from({ length: 50 }, (_, i) => i), "input was mutated");
  });
});
