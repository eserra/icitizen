# 🗽 iCitizen — 2025 Civics Test Practice

A study app for the **2025 USCIS naturalization civics test** — the version
used for applications filed on or after **October 20, 2025** (128 official
questions; the officer asks 20 and you need 12 correct to pass).

## Features

- **Two ways to practice** — *multiple choice* to learn the material, and
  *typed answers* to check you can produce it from memory. Both are full
  20-question tests; typed mode is an addition, not a replacement.
- **Typed answers, graded on meaning** — the alternatives are hidden, you write
  the answer in your own words, and a local scoring engine decides whether it
  is right. Any USCIS-acceptable answer counts, not just the one the test
  happened to pick. Genuinely ambiguous answers come back as *close* for you to
  call, and you can override any grade.
- **Realistic practice tests** — 20 random questions per test, pass at 12/20,
  multiple choice with plausible wrong answers.
- **Coverage-first question picking** — each test draws mostly from the
  questions you have been asked least, holding five of the twenty slots for
  ones you have already met. The whole 128-question bank comes round in about
  eight tests; a uniform random draw takes about thirty-one, and re-drills what
  you know at the same rate as what you have never seen.
- **Answer rotation** — many official questions accept several answers. Each
  test picks *one* acceptable answer as the correct choice and rotates through
  the alternatives on later tests, so repeated practice exposes you to every
  acceptable answer. After each question, all other acceptable answers are
  shown too.
- **Progress tracking** — see per-question coverage of acceptable answers and
  your full test history (stored in your browser's localStorage).
- **State-specific questions** — enter your senators / representative /
  governor / state capital in Settings; they appear as self-graded oral-style
  cards.
- **Change-prone answers flagged** — questions about current officeholders are
  marked, with a pointer to
  [uscis.gov/citizenship/testupdates](https://www.uscis.gov/citizenship/testupdates).

## How typed answers are graded

`lib/scoring.ts` is a deterministic, offline matcher — no network, no model —
so grading is fast, private and reproducible. It works in three steps:

1. **Normalize** — case, punctuation, accents and articles are stripped;
   plurals and verb endings are folded to a stem; "U.S.", "USA" and "United
   States" become one token; spelled-out numbers become digits, so
   `twenty-seven`, `27` and a misspelled `twnty-seven` all compare equal.
2. **Expand** — USCIS marks optional wording in parentheses, so
   `The President (of the United States)` is expanded into every combination of
   keeping and dropping those groups. Each becomes an answer you may have typed.
3. **Grade in tiers** — exact match, then same words in another order, then
   whole-string edit distance for typos, then key-term coverage. The result is
   `correct`, `close` or `incorrect`; only `correct` is auto-accepted.

List questions ("Name five of the 13 original states") are segmented by walking
the words and taking the longest run that names an item not yet claimed, rather
than splitting on punctuation — people separate items with commas, newlines, or
nothing at all. A run only counts if the item accounts for every word in it, so
one item cannot swallow the next.

Two deliberate choices keep it honest. Unmatched words *before* the answer are
penalized in full while words *after* it are nearly free, because English puts
qualifiers in front: "Congress makes laws" elaborates, but "**vice** president"
is a different answer. And a negation the official answer lacks is never
auto-accepted.

Measured against the shipped question bank (`npm test` covers the behavior
below):

| | result |
|---|---|
| All 479 official answers and parenthetical variants | 100% graded correct |
| All 496 multiple-choice distractors | 0% graded correct |
| Answers retyped with one typo | 91% correct, 4% close |
| Answers wrapped in a sentence, or with articles/punctuation/parentheses dropped | 100% correct |

## Tests

```bash
npm test
```

Runs the scoring-engine suite on Node's built-in test runner (no test framework
dependency; Node 22+ for TypeScript stripping).

## Deploy to Vercel

No local checkout needed:

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub
   repository.
2. Vercel auto-detects Next.js — accept the defaults and click **Deploy**.

## Local development

```bash
npm install
npm run dev
```

## Disclaimer

Unofficial study aid. Question and answer content is based on the official
USCIS "128 Civics Questions and Answers (2025 version)". Officeholder answers
are current as of mid-2026 — always verify current answers on
[uscis.gov](https://www.uscis.gov/citizenship/testupdates) before your
interview.
