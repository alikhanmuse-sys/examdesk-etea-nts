import React, { useMemo, useState } from "react";
import { Brand } from "./Home.jsx";

// Practice setup: choose a subject (or all subjects) and how many questions,
// the way the live prototype's Practice setup screen works. Counts come from
// the API catalog when connected, otherwise from the bundled demo bank.
export default function PracticeSetup({ bp, sectionCounts, initialSection = null, onBack, onStart }) {
  const subjects = useMemo(
    () =>
      bp.fullPattern.map(({ section }) => ({
        name: section,
        available: sectionCounts?.[section] ?? 0,
      })),
    [bp, sectionCounts]
  );
  const totalAvailable = subjects.reduce((sum, s) => sum + s.available, 0);

  const [subject, setSubject] = useState(
    initialSection && subjects.some((s) => s.name === initialSection) ? initialSection : null
  );
  const available = subject
    ? subjects.find((s) => s.name === subject)?.available ?? 0
    : totalAvailable;
  const minCount = available >= 5 ? 5 : 1;
  const [count, setCount] = useState(() => {
    const startAvailable = initialSection
      ? subjects.find((s) => s.name === initialSection)?.available ?? totalAvailable
      : totalAvailable;
    return Math.max(1, Math.min(20, startAvailable));
  });

  const chooseSubject = (name) => {
    setSubject(name);
    const nextAvailable = name
      ? subjects.find((s) => s.name === name)?.available ?? 0
      : totalAvailable;
    setCount(Math.max(1, Math.min(20, nextAvailable)));
  };

  const clampedCount = Math.max(minCount, Math.min(count, Math.max(available, 1)));

  return (
    <div className="wrap">
      <header className="topbar">
        <Brand sub={`${bp.exam} practice setup`} />
        <button className="btn small ghost" onClick={onBack}>← Back to desk</button>
      </header>

      <main className="center-stage">
        <section className="slip verify-card setup-card">
          <div
            className="kicker"
            style={{
              fontFamily: "var(--mono)", fontSize: 12, letterSpacing: 2.5, fontWeight: 700,
              color: bp.accent === "etea" ? "var(--etea)" : "var(--nts)",
            }}
          >
            PRACTICE SETUP
          </div>
          <h1>{bp.title}</h1>
          <p className="sub">
            {bp.route} · Pick a subject and how many questions. Explanations appear
            as soon as you answer — no clock, no strikes.
          </p>

          <div className="field">
            <label id="subject-label">SUBJECT</label>
            <div className="subject-choices" role="radiogroup" aria-labelledby="subject-label">
              <button
                type="button"
                role="radio"
                aria-checked={subject === null}
                className={`subject-choice ${subject === null ? "selected" : ""}`}
                onClick={() => chooseSubject(null)}
              >
                <span className={`bubble ${subject === null ? "filled" : ""}`} aria-hidden="true"></span>
                <span className="subject-name">All subjects</span>
                <span className="subject-count">{totalAvailable} MCQs</span>
              </button>
              {subjects.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  role="radio"
                  aria-checked={subject === s.name}
                  disabled={s.available === 0}
                  className={`subject-choice ${subject === s.name ? "selected" : ""}`}
                  onClick={() => chooseSubject(s.name)}
                >
                  <span className={`bubble ${subject === s.name ? "filled" : ""}`} aria-hidden="true"></span>
                  <span className="subject-name">{s.name}</span>
                  <span className="subject-count">{s.available} MCQs</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="question-count">
              QUESTIONS · <span className="count-value">{clampedCount}</span>
              <span className="count-of"> of {available} available</span>
            </label>
            <input
              id="question-count"
              className="count-slider"
              type="range"
              min={minCount}
              max={Math.max(available, 1)}
              step="1"
              value={clampedCount}
              disabled={available <= minCount}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-valuetext={`${clampedCount} questions`}
            />
            <div className="slider-scale" aria-hidden="true">
              <span>{minCount}</span>
              <span>{available}</span>
            </div>
          </div>

          <button
            className={`btn ${bp.accent}`}
            disabled={available === 0}
            style={{ width: "100%", padding: 15, fontSize: 16.5 }}
            onClick={() =>
              onStart({
                sections: subject ? [subject] : null,
                questionCount: clampedCount,
              })
            }
          >
            Start practice · {clampedCount} question{clampedCount === 1 ? "" : "s"}
          </button>
        </section>
      </main>
    </div>
  );
}
