"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QUESTIONS, TEST_SIZE, PASS_SCORE } from "@/lib/questions";
import { answerCoverage, getHistory, TestRecord } from "@/lib/quiz";

export default function Home() {
  const [history, setHistory] = useState<TestRecord[]>([]);
  const [coverage, setCoverage] = useState({ seen: 0, total: 0 });

  useEffect(() => {
    setHistory(getHistory());
    const cov = answerCoverage();
    setCoverage({
      seen: cov.reduce((s, c) => s + c.seen, 0),
      total: cov.reduce((s, c) => s + c.total, 0),
    });
  }, []);

  const testsTaken = history.length;
  const testsPassed = history.filter((h) => h.passed).length;
  const lastScore = testsTaken
    ? `${history[testsTaken - 1].correct}/${history[testsTaken - 1].total}`
    : "—";

  return (
    <>
      <div className="card hero">
        <h1>2025 U.S. Naturalization Civics Test</h1>
        <p className="lead">
          For applications filed on or after <strong>October 20, 2025</strong>{" "}
          (yours: January 2026). The officer asks{" "}
          <strong>{TEST_SIZE} questions</strong> from the official list of{" "}
          <strong>{QUESTIONS.length}</strong>; you need{" "}
          <strong>{PASS_SCORE} correct</strong> to pass.
        </p>
        <p className="lead">
          Tests favour the questions you have been asked least, so the whole
          bank comes round in about eight tests instead of thirty. A few slots
          each test go to questions you have already met, so nothing goes stale.
        </p>
        <p className="lead">
          Many questions have several acceptable answers. Each practice test
          picks <em>one</em> of them as the correct choice — and rotates through
          the alternatives on later tests, so keep practicing to see them all.
        </p>
        <div className="quiz-actions" style={{ justifyContent: "flex-start" }}>
          <Link href="/quiz" className="btn">
            Multiple choice test
          </Link>
          <Link href="/quiz/typed" className="btn secondary">
            Typed answers test
          </Link>
        </div>
        <p className="lead" style={{ marginBottom: 0 }}>
          <strong>Typed answers</strong> hide the alternatives: you write the
          answer in your own words and it is graded on meaning, the way the
          officer judges your spoken answer. Wording, spelling and word order
          are forgiving; a genuinely ambiguous answer is handed back to you to
          call.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Your progress</h2>
        <div className="stat-row">
          <div className="stat">
            <div className="value">{testsTaken}</div>
            <div className="label">Tests taken</div>
          </div>
          <div className="stat">
            <div className="value">{testsPassed}</div>
            <div className="label">Tests passed</div>
          </div>
          <div className="stat">
            <div className="value">{lastScore}</div>
            <div className="label">Last score</div>
          </div>
          <div className="stat">
            <div className="value">
              {coverage.total
                ? Math.round((coverage.seen / coverage.total) * 100)
                : 0}
              %
            </div>
            <div className="label">Answers seen</div>
          </div>
        </div>
        <p style={{ marginBottom: 0 }}>
          <Link href="/progress">See which answers you haven’t seen yet →</Link>
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Before your interview</h2>
        <ul>
          <li>
            Four questions (your senators, representative, governor, and state
            capital) depend on where you live —{" "}
            <Link href="/settings">set them up in Settings</Link> to include
            them in your practice tests.
          </li>
          <li>
            Answers about current officeholders can change with elections and
            appointments. This app is current as of mid-2026 — double-check at{" "}
            <a
              href="https://www.uscis.gov/citizenship/testupdates"
              target="_blank"
              rel="noreferrer"
            >
              uscis.gov/citizenship/testupdates
            </a>
            .
          </li>
          <li>
            The real test is oral: the officer reads the question and you answer
            in your own words — no multiple choice. Learn the content with
            multiple choice, then switch to{" "}
            <Link href="/quiz/typed">typed answers</Link> to check you can
            produce them from memory, and practice saying them out loud.
          </li>
        </ul>
      </div>
    </>
  );
}
