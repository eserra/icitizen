"use client";

import { useEffect, useState } from "react";
import {
  answerCoverage,
  getHistory,
  QuestionProgress,
  resetProgress,
  TestRecord,
} from "@/lib/quiz";
import { Section } from "@/lib/questions";

export default function ProgressPage() {
  const [coverage, setCoverage] = useState<QuestionProgress[]>([]);
  const [history, setHistory] = useState<TestRecord[]>([]);

  useEffect(() => {
    setCoverage(answerCoverage());
    setHistory(getHistory());
  }, []);

  const totalSeen = coverage.reduce((s, c) => s + c.seen, 0);
  const totalAnswers = coverage.reduce((s, c) => s + c.total, 0);
  const fullySeen = coverage.filter((c) => c.seen === c.total).length;
  const questionsSeen = coverage.filter((c) => c.seen > 0).length;

  const sections = [...new Set(coverage.map((c) => c.question.section))] as Section[];

  function handleReset() {
    if (
      window.confirm(
        "Reset all progress? Test history and answer-rotation tracking will be cleared."
      )
    ) {
      resetProgress();
      setCoverage(answerCoverage());
      setHistory(getHistory());
    }
  }

  return (
    <>
      <div className="card">
        <h1 style={{ marginTop: 0, fontSize: "1.5rem" }}>Answer coverage</h1>
        <p>
          Questions with several acceptable answers rotate which one appears as
          the correct choice. This page shows how many of each question’s
          acceptable answers you have already seen as the correct option.
        </p>
        <p>
          Tests draw from whatever you have been asked least, so “Questions
          seen” fills up quickly; “fully covered” takes longer, because it needs
          every acceptable answer to a question, not just one.
        </p>
        <div className="stat-row">
          <div className="stat">
            <div className="value">
              {totalAnswers ? Math.round((totalSeen / totalAnswers) * 100) : 0}%
            </div>
            <div className="label">
              Answers seen ({totalSeen}/{totalAnswers})
            </div>
          </div>
          <div className="stat">
            <div className="value">
              {questionsSeen}/{coverage.length}
            </div>
            <div className="label">Questions seen</div>
          </div>
          <div className="stat">
            <div className="value">
              {fullySeen}/{coverage.length}
            </div>
            <div className="label">Questions fully covered</div>
          </div>
          <div className="stat">
            <div className="value">{history.length}</div>
            <div className="label">Tests taken</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Per question</h2>
        {sections.map((section) => (
          <div key={section}>
            <h3 className="section-title">{section}</h3>
            {coverage
              .filter((c) => c.question.section === section)
              .map((c) => (
                <div className="coverage-item" key={c.question.id}>
                  <span className="qtext">
                    {c.question.id}. {c.question.question}
                  </span>
                  <span className="count">
                    {c.seen}/{c.total}
                  </span>
                  <span className="coverage-bar">
                    <span
                      className="fill"
                      style={{ width: `${(c.seen / c.total) * 100}%` }}
                    />
                  </span>
                </div>
              ))}
          </div>
        ))}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Test history</h2>
        {history.length === 0 ? (
          <p>No tests taken yet.</p>
        ) : (
          [...history].reverse().map((h, i) => (
            <div className="review-item" key={i}>
              <span className={h.passed ? "a right" : "a miss"}>
                {h.passed ? "✓ Passed" : "✗ Failed"} — {h.correct}/{h.total}
              </span>{" "}
              <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                {h.mode === "typed" ? "typed" : "multiple choice"} ·{" "}
                {new Date(h.date).toLocaleString()}
              </span>
            </div>
          ))
        )}
        <div className="quiz-actions" style={{ justifyContent: "flex-start" }}>
          <button className="btn danger" onClick={handleReset}>
            Reset all progress
          </button>
        </div>
      </div>
    </>
  );
}
