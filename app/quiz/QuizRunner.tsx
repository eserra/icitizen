"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PASS_SCORE } from "@/lib/questions";
import {
  buildTest,
  QuizItem,
  QuizMode,
  recordExposure,
  recordTest,
  getStateAnswers,
} from "@/lib/quiz";
import { gradeQuestion, GradeResult } from "@/lib/scoring";

interface Answered {
  item: QuizItem;
  correct: boolean;
  /** What the user picked (multiple choice) or typed (typed mode). */
  picked?: string;
  /** The acceptable answer to show in the review (typed mode accepts any of them). */
  shownAnswer: string;
}

/** Per-question state in typed mode, from the moment the answer is submitted. */
interface TypedState {
  input: string;
  grade: GradeResult;
  /** Set once the user overrides (or confirms) the grade. */
  override: boolean | null;
}

export default function QuizRunner({ mode }: { mode: QuizMode }) {
  const typed = mode === "typed";

  const [items, setItems] = useState<QuizItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [draft, setDraft] = useState("");
  const [typedState, setTypedState] = useState<TypedState | null>(null);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [finished, setFinished] = useState(false);
  const [stateConfigured, setStateConfigured] = useState(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    startTest();
    const s = getStateAnswers();
    setStateConfigured(
      Boolean(s.senator && s.representative && s.governor && s.capital)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Keep typed mode keyboard-only: the cursor lands in the box for each new
  // question, and moves to "Next question" once the answer has been graded.
  useEffect(() => {
    if (!typed || finished || !items) return;
    if (typedState) nextRef.current?.focus();
    else inputRef.current?.focus();
  }, [typed, finished, items, typedState, index]);

  function startTest() {
    setItems(buildTest(undefined, mode));
    setIndex(0);
    setPicked(null);
    setRevealed(false);
    setDraft("");
    setTypedState(null);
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
            {typed ? "Typed answers" : "Multiple choice"} — on the real test you
            need {PASS_SCORE} of 20 correct. The officer stops as soon as you
            reach {PASS_SCORE} correct answers.
          </p>
          <div className="quiz-actions" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={startTest}>
              Take another test
            </button>
            <Link
              href={typed ? "/quiz" : "/quiz/typed"}
              className="btn secondary"
            >
              {typed ? "Try multiple choice" : "Try typed answers"}
            </Link>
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
                <>
                  <div className="a right">✓ {a.picked || a.shownAnswer}</div>
                  {/* A paraphrase that counted is still worth seeing next to the
                      official wording. */}
                  {a.picked && a.picked !== a.shownAnswer && (
                    <div className="a official">Official answer: {a.shownAnswer}</div>
                  )}
                </>
              ) : (
                <>
                  {a.picked && (
                    <div className="a miss">
                      ✗ You {typed ? "wrote" : "picked"}: {a.picked}
                    </div>
                  )}
                  <div className="a right">✓ Correct: {a.shownAnswer}</div>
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

  function finishOrNext(nextAnswered: Answered[]) {
    if (index + 1 >= items!.length) {
      const finalScore = nextAnswered.filter((a) => a.correct).length;
      recordTest(
        finalScore,
        items!.length,
        finalScore >= Math.min(PASS_SCORE, items!.length),
        mode
      );
      setFinished(true);
    } else {
      setIndex(index + 1);
      setPicked(null);
      setRevealed(false);
      setDraft("");
      setTypedState(null);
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
        shownAnswer: item.options[item.correctOption],
      },
    ]);
  }

  function handleSelfGrade(gotIt: boolean) {
    // Self-graded questions have no answer to rotate (answerIndex is -1), but
    // they must still count as asked — otherwise selection sees them as never
    // seen and puts them in every single test.
    recordExposure(q.id, item.answerIndex);
    const next = [
      ...answered,
      { item, correct: gotIt, shownAnswer: item.revealAnswer ?? "" },
    ];
    setAnswered(next);
    finishOrNext(next);
  }

  // ---- typed mode ----

  /** The answer to show the user: whichever one they matched, else the rotated one. */
  function revealFor(grade: GradeResult) {
    return grade.matchedAnswer ?? q.answers[item.answerIndex] ?? q.answers[0];
  }

  function submitTyped(input: string) {
    const grade = gradeQuestion(input, q);
    // Credit the answer they actually matched, so rotation tracks what they know.
    recordExposure(q.id, grade.matchedAnswerIndex >= 0 ? grade.matchedAnswerIndex : item.answerIndex);
    setTypedState({ input, grade, override: null });

    if (grade.verdict !== "close") {
      setAnswered([
        ...answered,
        {
          item,
          correct: grade.verdict === "correct",
          picked: input.trim(),
          shownAnswer: revealFor(grade),
        },
      ]);
    }
  }

  /** Record a "close" call, or change a grade the user disagrees with. */
  function settleTyped(correct: boolean) {
    if (!typedState) return;
    const entry: Answered = {
      item,
      correct,
      picked: typedState.input.trim(),
      shownAnswer: revealFor(typedState.grade),
    };
    setTypedState({ ...typedState, override: correct });
    // One entry per question, in order, so entry `index` is this question's.
    setAnswered((prev) =>
      prev.length > index
        ? prev.map((a, i) => (i === index ? entry : a))
        : [...prev, entry]
    );
  }

  const decided =
    typedState !== null &&
    (typedState.grade.verdict !== "close" || typedState.override !== null);

  const otherAnswers = typedState
    ? q.answers.filter((a) => a !== revealFor(typedState.grade))
    : q.answers.filter((_, i) => i !== item.answerIndex);

  const verdictClass =
    typedState === null
      ? ""
      : typedState.override === true ||
        (typedState.override === null && typedState.grade.verdict === "correct")
      ? "good"
      : typedState.override === false ||
        typedState.grade.verdict === "incorrect"
      ? "bad"
      : "maybe";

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

        <div className="mode-switch">
          <Link href="/quiz" className={typed ? "" : "active"}>
            Multiple choice
          </Link>
          <Link href="/quiz/typed" className={typed ? "active" : ""}>
            Typed answers
          </Link>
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
        ) : typed ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!typedState && draft.trim()) submitTyped(draft);
              }}
            >
              <textarea
                ref={inputRef}
                className="typed-input"
                rows={2}
                value={typedState ? typedState.input : draft}
                readOnly={typedState !== null}
                placeholder="Type your answer in your own words…"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!typedState && draft.trim()) submitTyped(draft);
                    else if (decided) finishOrNext(answered);
                  }
                }}
              />
              {q.listAnswer && !typedState && (
                <p className="typed-hint">Name {q.listAnswer.count}.</p>
              )}
              {!typedState && (
                <div className="quiz-actions">
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => submitTyped(draft)}
                  >
                    I don’t know
                  </button>
                  <button type="submit" className="btn" disabled={!draft.trim()}>
                    Check answer
                  </button>
                </div>
              )}
            </form>

            {typedState && (
              <>
                <div className={`feedback ${verdictClass}`}>
                  <h3>
                    {verdictClass === "good"
                      ? "Correct!"
                      : verdictClass === "maybe"
                      ? "Close — you decide"
                      : "Not quite"}
                  </h3>
                  <p style={{ margin: "0.3rem 0 0" }}>
                    Official answer:{" "}
                    <strong>{revealFor(typedState.grade)}</strong>
                  </p>
                  <p className="note" style={{ marginTop: "0.35rem" }}>
                    Graded {Math.round(typedState.grade.score * 100)}% match —{" "}
                    {typedState.grade.reason}.
                  </p>
                  {otherAnswers.length > 0 && (
                    <>
                      <p style={{ margin: "0.5rem 0 0" }}>USCIS also accepts:</p>
                      <ul>
                        {otherAnswers.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {q.note && <p className="note">{q.note}</p>}
                </div>

                <div className="quiz-actions grade-actions">
                  {!decided ? (
                    <>
                      <button
                        className="btn secondary"
                        onClick={() => settleTyped(false)}
                      >
                        I got it wrong
                      </button>
                      <button className="btn" onClick={() => settleTyped(true)}>
                        I had it right
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn link"
                        onClick={() => settleTyped(!answered[index]?.correct)}
                      >
                        {answered[index]?.correct
                          ? "Actually, mark it wrong"
                          : "Actually, count it as correct"}
                      </button>
                      <button
                        ref={nextRef}
                        className="btn"
                        onClick={() => finishOrNext(answered)}
                      >
                        {index + 1 >= items.length ? "See results" : "Next question"}
                      </button>
                    </>
                  )}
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
                    <p style={{ margin: "0.3rem 0 0" }}>USCIS also accepts:</p>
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

            {picked !== null && (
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
