"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PASS_SCORE } from "@/lib/questions";
import {
  buildTest,
  QuizItem,
  recordExposure,
  recordTest,
  getStateAnswers,
} from "@/lib/quiz";

interface Answered {
  item: QuizItem;
  correct: boolean;
  /** What the user picked (multiple choice only) */
  picked?: string;
}

export default function QuizPage() {
  const [items, setItems] = useState<QuizItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [finished, setFinished] = useState(false);
  const [stateConfigured, setStateConfigured] = useState(true);

  useEffect(() => {
    startTest();
    const s = getStateAnswers();
    setStateConfigured(
      Boolean(s.senator && s.representative && s.governor && s.capital)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startTest() {
    setItems(buildTest());
    setIndex(0);
    setPicked(null);
    setRevealed(false);
    setAnswered([]);
    setFinished(false);
  }

  if (!items) {
    return <div className="card">Preparing your test…</div>;
  }

  const score = answered.filter((a) => a.correct).length;

  if (finished) {
    const passed = score >= Math.min(PASS_SCORE, items.length);
    return (
      <>
        <div className={`card result-banner ${passed ? "pass" : "fail"}`}>
          <div className="score">
            {score}/{items.length}
          </div>
          <h2>{passed ? "You passed! 🎉" : "Keep practicing"}</h2>
          <p>
            On the real test you need {PASS_SCORE} of 20 correct. The officer
            stops as soon as you reach {PASS_SCORE} correct answers.
          </p>
          <div className="quiz-actions" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={startTest}>
              Take another test
            </button>
            <Link href="/progress" className="btn secondary">
              View progress
            </Link>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Review</h2>
          {answered.map((a, i) => (
            <div className="review-item" key={i}>
              <div className="q">
                {i + 1}. {a.item.question.question}
              </div>
              {a.correct ? (
                <div className="a right">
                  ✓{" "}
                  {a.item.selfGraded
                    ? a.item.revealAnswer
                    : a.item.options[a.item.correctOption]}
                </div>
              ) : (
                <>
                  {a.picked && <div className="a miss">✗ You picked: {a.picked}</div>}
                  <div className="a right">
                    ✓ Correct:{" "}
                    {a.item.selfGraded
                      ? a.item.revealAnswer
                      : a.item.options[a.item.correctOption]}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </>
    );
  }

  const item = items[index];
  const q = item.question;
  const isAnswered =
    answered.length > index ||
    (item.selfGraded ? false : picked !== null);

  function finishOrNext(nextAnswered: Answered[]) {
    if (index + 1 >= items!.length) {
      const finalScore = nextAnswered.filter((a) => a.correct).length;
      recordTest(
        finalScore,
        items!.length,
        finalScore >= Math.min(PASS_SCORE, items!.length)
      );
      setFinished(true);
    } else {
      setIndex(index + 1);
      setPicked(null);
      setRevealed(false);
    }
  }

  function handlePick(optionIndex: number) {
    if (picked !== null) return;
    setPicked(optionIndex);
    recordExposure(q.id, item.answerIndex);
    setAnswered([
      ...answered,
      {
        item,
        correct: optionIndex === item.correctOption,
        picked: item.options[optionIndex],
      },
    ]);
  }

  function handleSelfGrade(gotIt: boolean) {
    const next = [...answered, { item, correct: gotIt }];
    setAnswered(next);
    finishOrNext(next);
  }

  const otherAnswers = q.answers.filter((_, i) => i !== item.answerIndex);

  return (
    <>
      {!stateConfigured && index === 0 && (
        <div className="card" style={{ padding: "0.9rem 1.25rem" }}>
          <span className="badge warn">Tip</span> Your state-specific questions
          (senators, representative, governor, state capital) are not in this
          test yet — <Link href="/settings">add them in Settings</Link>.
        </div>
      )}

      <div className="card">
        <div className="quiz-progress">
          <span>
            Question {index + 1} of {items.length}
          </span>
          <span>
            Score: {score}/{answered.length}
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${(index / items.length) * 100}%` }}
          />
        </div>

        {q.variable && <span className="badge warn">Answer may change</span>}
        {q.stateSpecific && <span className="badge">Your state</span>}
        <h2 className="question-text">{q.question}</h2>

        {item.selfGraded ? (
          <>
            {!revealed ? (
              <div className="quiz-actions" style={{ justifyContent: "flex-start" }}>
                <button className="btn" onClick={() => setRevealed(true)}>
                  Say your answer, then reveal
                </button>
              </div>
            ) : (
              <>
                <div className="feedback">
                  <h3>Your saved answer:</h3>
                  <p style={{ margin: 0, fontWeight: 600 }}>{item.revealAnswer}</p>
                  {q.note && <p className="note">{q.note}</p>}
                </div>
                <div className="quiz-actions">
                  <button className="btn secondary" onClick={() => handleSelfGrade(false)}>
                    I missed it
                  </button>
                  <button className="btn" onClick={() => handleSelfGrade(true)}>
                    I got it
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="options">
              {item.options.map((opt, i) => {
                let cls = "option";
                if (picked !== null) {
                  if (i === item.correctOption) cls += " correct";
                  else if (i === picked) cls += " wrong";
                }
                return (
                  <button
                    key={i}
                    className={cls}
                    disabled={picked !== null}
                    onClick={() => handlePick(i)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div
                className={`feedback ${
                  picked === item.correctOption ? "good" : "bad"
                }`}
              >
                <h3>
                  {picked === item.correctOption
                    ? "Correct!"
                    : `Not quite — the answer shown here is “${item.options[item.correctOption]}”.`}
                </h3>
                {otherAnswers.length > 0 && (
                  <>
                    <p style={{ margin: "0.3rem 0 0" }}>
                      USCIS also accepts:
                    </p>
                    <ul>
                      {otherAnswers.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </>
                )}
                {q.note && <p className="note">{q.note}</p>}
              </div>
            )}

            {isAnswered && (
              <div className="quiz-actions">
                <button className="btn" onClick={() => finishOrNext(answered)}>
                  {index + 1 >= items.length ? "See results" : "Next question"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
