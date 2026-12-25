import React from "react";
import { Brand } from "./Home.jsx";
import { LETTERS } from "./Exam.jsx";

export default function Result({ bp, attempt, result, onClinic, onRetry, onHome }) {
  const missed = result.wrong + result.skipped;
  const minutesUsed = Math.max(
    1,
    Math.round(((attempt.finishedAt || Date.now()) - attempt.startedAt) / 60000)
  );
  const integritySummary = result.integrity_events
    ? `${result.integrity_events} integrity event(s) recorded · ${result.strikes} strike(s).`
    : "No integrity events recorded. Clean paper.";

  return (
    <div className="wrap">
      <header className="topbar">
        <Brand sub="Result card" />
        <button className="btn small ghost" onClick={onHome}>← Back to desk</button>
      </header>

      <main className="center-stage" style={{ maxWidth: 820 }}>
        <section className="slip result-card">
          <div className="result-top">
            <div className="score-bubble" aria-label={`Score ${result.correct} out of ${result.total}`}>
              <i style={{ height: `${result.percent}%` }}></i>
              <div className="score-text">
                <b>{result.correct}/{result.total}</b>
                <span>MARKS OBTAINED</span>
              </div>
            </div>
            <div>
              <h1>{attempt.mode === "protected" ? "Result submitted successfully" : "Practice complete"}</h1>
              <p>
                {attempt.candidate.name} · {attempt.candidate.roll} · {bp.title}<br />
                {result.percent}% · finished in about {minutesUsed} minute{minutesUsed === 1 ? "" : "s"}
                {attempt.submitNote && <><br /><b>{attempt.submitNote}</b></>}
              </p>
            </div>
          </div>

          <div className="result-stats">
            <div><b>{result.correct}</b><span>Correct</span></div>
            <div><b>{result.wrong}</b><span>Wrong</span></div>
            <div><b>{result.skipped}</b><span>Skipped / unseen</span></div>
            <div><b>{result.attempted}</b><span>Attempted</span></div>
          </div>

          <div className="subject-split">
            {result.sections.map(({ section, correct, total }) => (
              <div className="row" key={section}>
                <span>{section}</span>
                <span className="bar"><i style={{ width: `${total ? (correct / total) * 100 : 0}%` }}></i></span>
                <span className="val">{correct} / {total}</span>
              </div>
            ))}
          </div>

          {attempt.mode === "protected" && (
            <div className="integrity-note">INTEGRITY · {integritySummary}</div>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className={`btn ${bp.accent}`} disabled={missed === 0} onClick={onClinic}>
              Repair {missed} missed question{missed === 1 ? "" : "s"}
            </button>
            <button className="btn" onClick={onRetry}>Sit this paper again</button>
            <button className="btn ghost" onClick={onHome}>Back to desk</button>
          </div>
        </section>

        <div className="section-head">
          <h2>Answer review</h2>
          <p>Every question, with the reason.</p>
        </div>
        <div className="review-list">
          {result.review.map((item, i) => {
            const verdict =
              item.chosen === null || item.chosen === undefined ? (
                <span className="verdict skip">SKIPPED</span>
              ) : item.chosen === item.answer ? (
                <span className="verdict ok">CORRECT</span>
              ) : (
                <span className="verdict bad">WRONG · YOU CHOSE {LETTERS[item.chosen]}</span>
              );
            return (
              <article className="review-item" key={item.id}>
                <div className="q-meta">
                  <span className="qno">Q{i + 1}</span>
                  <span>{item.section.toUpperCase()}</span>
                  <span>·</span><span>{item.topic}</span>
                  {verdict}
                </div>
                <p className="q-stem">{item.stem}</p>
                <div className="options">
                  {item.options.map((opt, oi) => (
                    <div key={oi} style={{ cursor: "default" }}
                      className={`option ${oi === item.answer ? "correct" : oi === item.chosen ? "wrong" : ""}`}>
                      <span className={`bubble ${oi === item.answer || oi === item.chosen ? "filled" : ""}`}>{LETTERS[oi]}</span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
                <div className={`explain ${item.chosen === item.answer ? "" : "bad"}`}>
                  <b>Why {LETTERS[item.answer]}?</b>
                  {item.explain}
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
