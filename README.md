# 🗽 iCitizen — 2025 Civics Test Practice

A study app for the **2025 USCIS naturalization civics test** — the version
used for applications filed on or after **October 20, 2025** (128 official
questions; the officer asks 20 and you need 12 correct to pass).

## Features

- **Realistic practice tests** — 20 random questions per test, pass at 12/20,
  multiple choice with plausible wrong answers.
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
