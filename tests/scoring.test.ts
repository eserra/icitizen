import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  answerVariants,
  gradeQuestion,
  gradeTypedAnswer,
  normalize,
} from "../lib/scoring.ts";
import { QUESTIONS } from "../lib/questions.ts";

const verdict = (input: string, answers: string[]) =>
  gradeTypedAnswer(input, answers).verdict;

const assertCorrect = (input: string, answers: string[]) => {
  const result = gradeTypedAnswer(input, answers);
  assert.equal(
    result.verdict,
    "correct",
    `expected "${input}" to be correct, got ${result.verdict} (${result.score.toFixed(
      2
    )}: ${result.reason})`
  );
};

const assertNotCorrect = (input: string, answers: string[]) => {
  const result = gradeTypedAnswer(input, answers);
  assert.notEqual(
    result.verdict,
    "correct",
    `expected "${input}" not to be auto-accepted (${result.score.toFixed(2)}: ${result.reason})`
  );
};

const assertIncorrect = (input: string, answers: string[]) => {
  const result = gradeTypedAnswer(input, answers);
  assert.equal(
    result.verdict,
    "incorrect",
    `expected "${input}" to be incorrect, got ${result.verdict} (${result.score.toFixed(
      2
    )}: ${result.reason})`
  );
};

describe("normalize", () => {
  it("folds spelled-out numbers into digits", () => {
    assert.equal(normalize("twenty-seven").text, "27");
    assert.equal(normalize("Four hundred thirty-five").text, "435");
    assert.equal(normalize("one hundred").text, "100");
  });

  it("collapses a number written twice, as USCIS writes it", () => {
    assert.equal(normalize("Twenty-seven (27)").text, "27");
    assert.equal(normalize("Nine (9)").text, "9");
  });

  it("treats ordinals and digit ordinals alike", () => {
    assert.equal(normalize("twenty-second amendment").text, normalize("22nd Amendment").text);
    assert.equal(normalize("first amendment").text, normalize("1st Amendment").text);
  });

  it("unifies U.S. / USA / United States", () => {
    assert.equal(normalize("the United States").text, "us");
    assert.equal(normalize("U.S.A.").text, "us");
    assert.equal(normalize("U.S. Constitution").text, "us constitution");
  });

  it("drops articles and normalizes curly punctuation", () => {
    assert.equal(normalize("The New Year’s Day").text, normalize("new years day").text);
  });

  it("flags negation", () => {
    assert.equal(normalize("does not print money").negated, true);
    assert.equal(normalize("prints money").negated, false);
  });

  it("never leaves a short answer empty", () => {
    assert.notEqual(normalize("The").text, "");
  });
});

describe("answerVariants", () => {
  it("treats parentheses as optional wording", () => {
    const variants = answerVariants("The President (of the United States)");
    assert.ok(variants.includes("The President"));
    assert.ok(variants.includes("The President of the United States"));
  });

  it("expands every combination of several groups", () => {
    const variants = answerVariants("(For) life (of the judge)");
    assert.equal(variants.length, 4);
    assert.ok(variants.includes("life"));
  });

  it("leaves plain answers alone", () => {
    assert.deepEqual(answerVariants("Freedom of speech"), ["Freedom of speech"]);
  });
});

describe("gradeTypedAnswer — accepts real answers", () => {
  it("accepts an exact answer", () => {
    assertCorrect("Freedom of speech", ["Freedom of speech", "Freedom of religion"]);
  });

  it("accepts any acceptable answer, not just the first", () => {
    const result = gradeTypedAnswer("representative democracy", [
      "Republic",
      "Constitution-based federal republic",
      "Representative democracy",
    ]);
    assert.equal(result.verdict, "correct");
    assert.equal(result.matchedAnswerIndex, 2);
  });

  it("ignores case, articles and punctuation", () => {
    assertCorrect("the u.s. constitution", ["(U.S.) Constitution"]);
    assertCorrect("CONSTITUTION", ["(U.S.) Constitution"]);
  });

  it("accepts the optional half of a parenthetical", () => {
    assertCorrect("the president", ["The President (of the United States)"]);
    assertCorrect("the president of the united states", [
      "The President (of the United States)",
    ]);
  });

  it("accepts digits for spelled-out numbers and back", () => {
    assertCorrect("27", ["Twenty-seven (27)"]);
    assertCorrect("twenty seven", ["Twenty-seven (27)"]);
    assertCorrect("435", ["Four hundred thirty-five (435)"]);
    assertCorrect("six years", ["Six (6) years"]);
  });

  it("forgives typos", () => {
    assertCorrect("freedom of speach", ["Freedom of speech"]);
    assertCorrect("Washingtonn", ["(George) Washington"]);
    assertCorrect("the constitutoin", ["(U.S.) Constitution"]);
  });

  it("forgives word forms and plurals", () => {
    assertCorrect("voting", ["Vote"]);
    assertCorrect("serve on a jury", ["Serve on a jury"]);
    assertCorrect("checks and balance", ["Checks and balances"]);
  });

  it("accepts an answer wrapped in a full sentence", () => {
    assertCorrect("I think it is freedom of speech", ["Freedom of speech"]);
    assertCorrect("the answer is the Atlantic Ocean", ["Atlantic (Ocean)"]);
    assertCorrect("you can vote in a federal election", ["Vote"]);
  });

  it("accepts extra detail beyond the official answer", () => {
    assertCorrect("George Washington", ["(George) Washington"]);
    assertCorrect("the Speaker of the House of Representatives", [
      "The Speaker of the House (of Representatives)",
    ]);
  });

  it("accepts words in a different order", () => {
    assertCorrect("speech freedom", ["Freedom of speech"]);
  });
});

describe("gradeTypedAnswer — rejects wrong answers", () => {
  it("rejects an empty answer", () => {
    const result = gradeTypedAnswer("   ", ["Freedom of speech"]);
    assert.equal(result.verdict, "incorrect");
    assert.equal(result.score, 0);
  });

  it("rejects an unrelated answer", () => {
    assertIncorrect("the Prime Minister", ["The President (of the United States)"]);
    assertIncorrect("bananas", ["Freedom of speech"]);
    assertIncorrect("the Governor", ["(U.S.) Constitution"]);
  });

  it("rejects a different number", () => {
    assertIncorrect("18", ["Twenty-seven (27)"]);
    assertIncorrect("thirteen", ["Nine (9)"]);
    assertIncorrect("100", ["Four hundred thirty-five (435)"]);
  });

  it("rejects a plausible near-miss with the wrong key term", () => {
    assertIncorrect("freedom of religion", ["Freedom of the press"]);
    assertIncorrect("the Senate", ["The House of Representatives"]);
  });

  it("does not auto-accept a negated version of the answer", () => {
    const result = gradeTypedAnswer("it does not print money", ["Print money"]);
    assert.notEqual(result.verdict, "correct");
  });

  it("does not accept a fragment of a longer answer", () => {
    assert.equal(verdict("freedom", ["Freedom of speech and of the press"]), "incorrect");
  });
});

describe("gradeTypedAnswer — regressions found sweeping the question bank", () => {
  it("does not confuse one number of years for another", () => {
    assertIncorrect("Two (2) years", ["Six (6) years"]);
    assertIncorrect("Eight (8) years", ["Four (4) years"]);
  });

  it("does not confuse one amendment for another", () => {
    assertIncorrect("15th Amendment", ["14th Amendment"]);
    assertNotCorrect("Because of the 19th Amendment", ["(Because of) the 22nd Amendment"]);
    assertIncorrect("With the 15th Amendment", ["(With the) 19th Amendment"]);
  });

  it("does not confuse one dated event for another", () => {
    assertNotCorrect("July 4, 1774", ["July 4, 1776"]);
    assertIncorrect("First president of the United States", [
      "16th president of the United States",
    ]);
  });

  it("rejects a qualifier that changes who the answer is", () => {
    // "(George) Washington" expands to a bare "Washington", which anything
    // ending in Washington would otherwise cover.
    assertNotCorrect("The Vice President", ["The President (of the United States)"]);
    assertNotCorrect("Theodore Roosevelt", ["(Franklin) Roosevelt"]);
    assertIncorrect("American Indians", ["Africans"]);
  });

  it("still accepts elaboration that follows the answer", () => {
    assertCorrect("Congress makes laws", ["(U.S.) Congress"]);
    assertCorrect("vote in a federal election", ["Vote"]);
    assertCorrect("the Atlantic Ocean, on the east coast", ["Atlantic (Ocean)"]);
  });

  it("recovers a misspelled number word", () => {
    assertCorrect("twnty-seven", ["Twenty-seven (27)"]);
    assertCorrect("four hundred thiry-five", ["Four hundred thirty-five (435)"]);
  });

  it("does not read ordinary short words as numbers", () => {
    assert.equal(normalize("for life").text, "life");
    assert.equal(normalize("to the people").text, "people");
  });
});

describe("gradeTypedAnswer — close calls", () => {
  it("marks a partial answer close rather than guessing", () => {
    const result = gradeTypedAnswer("he was the 16th president", [
      "16th president of the United States",
    ]);
    assert.equal(result.verdict, "close");
    assert.equal(result.matchedAnswerIndex, 0);
  });

  it("reports the matched answer so the UI can show it", () => {
    const result = gradeTypedAnswer("checks and balances", [
      "Checks and balances",
      "Separation of powers",
    ]);
    assert.equal(result.matchedAnswer, "Checks and balances");
  });

  it("never returns a match below the close threshold", () => {
    const result = gradeTypedAnswer("pizza", ["Freedom of speech"]);
    assert.equal(result.matchedAnswerIndex, -1);
    assert.equal(result.matchedAnswer, null);
  });
});

describe("gradeQuestion — list questions", () => {
  const states = {
    id: 81,
    section: "Colonial Period and Independence",
    question: "There were 13 original states. Name five.",
    answers: ["New Hampshire, Massachusetts, Rhode Island, Connecticut, and New York"],
    distractors: [],
    listAnswer: {
      count: 5,
      pool: [
        "New Hampshire",
        "Massachusetts",
        "Rhode Island",
        "Connecticut",
        "New York",
        "New Jersey",
        "Pennsylvania",
        "Delaware",
        "Maryland",
        "Virginia",
        "North Carolina",
        "South Carolina",
        "Georgia",
      ],
    },
  } as const;

  it("accepts any five from the pool, in any order", () => {
    const result = gradeQuestion(
      "Georgia, Virginia, Delaware, Maryland and Pennsylvania",
      states as never
    );
    assert.equal(result.verdict, "correct");
  });

  it("accepts items separated by whatever the user typed, or nothing at all", () => {
    // The reported bug: two of the four commas were missing.
    for (const input of [
      "New York, North Carolina, Georgia, South Carolina, Virginia",
      "New York, North Carolina Georgia, South Carolina Virginia",
      "New York North Carolina Georgia South Carolina Virginia",
      "New York; North Carolina; Georgia; South Carolina; Virginia",
      "New York / North Carolina / Georgia / South Carolina / Virginia",
      "Virginia and Georgia and Delaware and Maryland and Pennsylvania",
      "1. New York 2. Georgia 3. Virginia 4. Delaware 5. Maryland",
      "i think new york, georgia, virginia, delaware and maryland",
    ]) {
      assert.equal(
        gradeQuestion(input, states as never).verdict,
        "correct",
        `expected "${input}" to be correct`
      );
    }
  });

  it("does not let a run of words swallow the item after it", () => {
    // "New Year's Day Memorial" scores as "New Year's Day" on its own; only the
    // no-leftovers rule stops it from eating Memorial Day.
    const holidays = QUESTIONS.find((q) => q.id === 126)!;
    const r = gradeQuestion("New Year's Day Memorial Day Independence Day", holidays);
    assert.equal(r.verdict, "correct", r.reason);
    assert.match(r.reason, /New Year/);
    assert.match(r.reason, /Memorial/);
    assert.match(r.reason, /Independence/);
  });

  it("accepts newline-separated items with typos", () => {
    const result = gradeQuestion(
      "Massachusets\nRhode Island\nConneticut\nNew York\nNew Jersey",
      states as never
    );
    assert.equal(result.verdict, "correct");
  });

  it("marks too few items as close and says how many landed", () => {
    const result = gradeQuestion("Virginia, Georgia, Delaware", states as never);
    assert.equal(result.verdict, "close");
    assert.match(result.reason, /3 of 5/);
  });

  it("does not count the same state twice", () => {
    const result = gradeQuestion(
      "Virginia, Virginia, Virginia, Virginia, Virginia",
      states as never
    );
    assert.notEqual(result.verdict, "correct");
  });

  it("accepts the short name people actually use for a holiday", () => {
    const holidays = QUESTIONS.find((q) => q.id === 126)!;
    for (const input of [
      "christmas, thanksgiving, labor day",
      "Thanksgiving, Christmas and New Year's",
      "juneteenth, memorial day, veterans day",
      "MLK day, presidents day, columbus day",
    ]) {
      assert.equal(
        gradeQuestion(input, holidays).verdict,
        "correct",
        `expected "${input}" to be correct`
      );
    }
  });

  it("does not let one item swallow the items after it", () => {
    const holidays = QUESTIONS.find((q) => q.id === 126)!;
    // Only one real holiday here; the rejoin must not read it as three.
    assert.notEqual(gradeQuestion("christmas", holidays).verdict, "correct");
  });

  it("grades the shipped list questions from their own official answers", () => {
    for (const id of [81, 126]) {
      const q = QUESTIONS.find((x) => x.id === id)!;
      for (const official of q.answers) {
        assert.equal(
          gradeQuestion(official, q).verdict,
          "correct",
          `Q${id} official answer "${official}" should grade correct`
        );
      }
    }
  });

  it("rejects states that were not original colonies", () => {
    const result = gradeQuestion(
      "Ohio, Texas, California, Florida, Nevada",
      states as never
    );
    assert.equal(result.verdict, "incorrect");
  });
});
