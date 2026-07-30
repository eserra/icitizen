"use client";

import { useEffect, useState } from "react";
import { getStateAnswers, saveStateAnswers, StateAnswers } from "@/lib/quiz";

const FIELDS: {
  key: keyof StateAnswers;
  label: string;
  hint: string;
  placeholder: string;
}[] = [
  {
    key: "senator",
    label: "One of your state’s U.S. senators (question 23)",
    hint: "Find yours at senate.gov. Territory residents: territories have no U.S. senators.",
    placeholder: "e.g. Alex Padilla",
  },
  {
    key: "representative",
    label: "Your U.S. representative (question 29)",
    hint: "Find yours at house.gov by ZIP code.",
    placeholder: "e.g. Nancy Pelosi",
  },
  {
    key: "governor",
    label: "The governor of your state (question 61)",
    hint: "D.C. residents: answer that D.C. does not have a governor.",
    placeholder: "e.g. Gavin Newsom",
  },
  {
    key: "capital",
    label: "The capital of your state (question 62)",
    hint: "D.C. residents: answer that D.C. is not a state and has no capital.",
    placeholder: "e.g. Sacramento",
  },
];

export default function SettingsPage() {
  const [values, setValues] = useState<StateAnswers>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setValues(getStateAnswers());
  }, []);

  function handleSave() {
    saveStateAnswers(values);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="card">
      <h1 style={{ marginTop: 0, fontSize: "1.5rem" }}>
        Your state-specific answers
      </h1>
      <p>
        Four of the 128 questions depend on where you live. Enter your answers
        below and they will appear in your practice tests as self-check cards:
        say the answer out loud, reveal it, and grade yourself — just like the
        real oral test.
      </p>
      {FIELDS.map((f) => (
        <div className="field" key={f.key}>
          <label htmlFor={f.key}>{f.label}</label>
          <p className="hint">{f.hint}</p>
          <input
            id={f.key}
            type="text"
            value={values[f.key] ?? ""}
            placeholder={f.placeholder}
            onChange={(e) =>
              setValues({ ...values, [f.key]: e.target.value })
            }
          />
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center" }}>
        <button className="btn" onClick={handleSave}>
          Save
        </button>
        {saved && <span className="saved-msg">Saved ✓</span>}
      </div>
    </div>
  );
}
