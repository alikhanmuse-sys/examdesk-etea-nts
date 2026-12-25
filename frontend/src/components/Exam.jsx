import React, { useState } from "react";

export const LETTERS = ["A", "B", "C", "D"];

export function fmtTime(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function sectionsOf(questions) {
  const order = [];
  for (const q of questions) if (!order.includes(q.section)) order.push(q.section);
  return order;
}

export default function Exam({
  bp, attempt, now, strikeMessage, shielded = false,
  fullscreenBlocked = false, fullscreenDenied = false, onReturnFullscreen,
  onDismissStrike, onAnswer, onOmrAnswer,
  onGoto, onPrev, onSkip, onMark, onSaveNext, onSubmit, onLeave, onRoughChange,
}) {
  const [showRough, setShowRough] = useState(false);
  const [omrView, setOmrView] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);

  const { questions, answers, skipped, marked, current, mode, candidate } = attempt;
  const q = questions[current];
  const chosen = answers[q.id];
  const practice = mode === "practice";
  const showExplain = practice && chosen !== undefined && q.answer !== undefined;
  const answered = Object.keys(answers).length;
  const skippedCount = skipped.filter((id) => answers[id] === undefined).length;
  const unseen = questions.length - answered - skippedCount;
  const remaining = attempt.deadline ? attempt.deadline - now : null;
  const totalMs = bp.demoMinutes * 60 * 1000;
  const frac = remaining === null ? 1 : Math.max(0, Math.min(1, remaining / totalMs));
  const isLast = current === questions.length - 1;
  const unanswered = questions.map((qq, i) => ({ qq, i })).filter(({ qq }) => answers[qq.id] === undefined);
  const skippedList = questions
    .map((qq, i) => ({ qq, i }))
    .filter(({ qq }) => skipped.includes(qq.id) && answers[qq.id] === undefined);
  const allAnswered = unanswered.length === 0;
  const submitReady = practice || allAnswered;
  const submitReason = submitReady
    ? "Submit paper"
    : `Answer all questions to submit — ${unanswered.length} remaining`;

  const goto = (i) => { setShowSubmit(false); setOmrView(false); onGoto(i); };

  return (
    <div className={`exam-shell ${mode === "protected" ? "protected-shell" : ""}`}>
      <div className="candidate-strip">
        <div className="who">
          <b>{candidate.name}</b>
          <span>
            {candidate.roll} · {bp.exam} {mode === "protected" ? "PROTECTED MOCK" : "PRACTICE"}
            {attempt.bookColour ? ` · BOOK ${attempt.bookColour.toUpperCase()} ${attempt.bookNumber}` : ""}
          </span>
        </div>
        <div className="strip-spacer"></div>
        {mode === "protected" ? (
          <>
            <span className="saved-note">ANSWERS SAVED ✓</span>
            <div className={`timer ${remaining < 2 * 60 * 1000 ? "danger" : remaining < 10 * 60 * 1000 ? "warn" : ""}`}>
              <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
                <circle cx="21" cy="21" r="18" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="4" />
                <circle cx="21" cy="21" r="18" fill="none" stroke="#fff" strokeWidth="4"
                  strokeLinecap="round" strokeDasharray="113" strokeDashoffset={113 * (1 - frac)} />
              </svg>
              <span className="digits">{fmtTime(remaining)}</span>
            </div>
          </>
        ) : (
          <span className="saved-note">PRACTICE · EXPLANATIONS ON</span>
        )}
        <button className="btn small submit-btn" disabled={!submitReady} title={submitReason}
          onClick={() => submitReady && setShowSubmit(true)}>
          {submitReady ? "Submit" : `Submit · ${unanswered.length} left`}
        </button>
      </div>

      {strikeMessage && (
        <div className="strike-banner" role="alert">
          <span>{strikeMessage}</span>
          <button className="btn small" onClick={onDismissStrike}>Understood</button>
        </div>
      )}

      {attempt.notice && (
        <div className={`notice-banner ${allAnswered ? "ready" : ""}`} role="status">
          <span>{attempt.notice}</span>
          {allAnswered && mode === "protected" && (
            <button className="btn small primary" onClick={() => setShowSubmit(true)}>Review &amp; submit</button>
          )}
        </div>
      )}

      <div className="exam-grid">
        <aside className="rail">
          <h3>SECTIONS</h3>
          {sectionsOf(questions).map((s) => {
            const qs = questions.filter((x) => x.section === s);
            const done = qs.filter((x) => answers[x.id] !== undefined).length;
            const firstIndex = questions.findIndex((x) => x.section === s);
            return (
              <button key={s} className={`rail-section ${s === q.section ? "current" : ""}`} onClick={() => goto(firstIndex)}>
                <span className="name">{s}</span>
                <span className="frac">{done} / {qs.length} answered</span>
                <span className="rail-bar"><i style={{ width: `${qs.length ? (done / qs.length) * 100 : 0}%` }}></i></span>
              </button>
            );
          })}
          <button className="btn small ghost rough-btn" onClick={() => setShowRough(!showRough)}>
            {showRough ? "Hide rough sheet" : "Rough sheet"}
          </button>
          {showRough && (
            <div className="rough-sheet">
              <textarea placeholder="Rough work — not marked, not submitted."
                value={attempt.rough} onChange={(e) => onRoughChange(e.target.value)} />
              <p>Like the rough sheet at the end of the real paper.</p>
            </div>
          )}
          {practice && (
            <button className="btn small ghost rough-btn" onClick={onLeave}>Leave practice</button>
          )}
        </aside>

        {shielded && mode === "protected" ? (
          <section className="shield-panel" role="alert" aria-label="Screen shielded">
            <div className="shield-mark" aria-hidden="true">!</div>
            <h2>Screenshots are prohibited</h2>
            <p>
              This attempt has been recorded as an integrity strike.
              The question is hidden for a few seconds. {candidate.name} · {candidate.roll}
            </p>
          </section>
        ) : omrView ? (
          <section className="omr-sheet" aria-label="OMR answer sheet">
            <div className="omr-head">
              <h3>Answer Sheet</h3>
              <span>
                {candidate.name.toUpperCase()} · {candidate.roll}
                {attempt.bookColour ? ` · BOOK: ${attempt.bookColour.toUpperCase()} ${attempt.bookNumber}` : ""}
              </span>
            </div>
            <div className="omr-grid">
              {questions.map((qq, i) => (
                <div className="omr-row" key={qq.id}>
                  <span className="n">{i + 1}</span>
                  {LETTERS.map((L, oi) => (
                    <button key={L} className={answers[qq.id] === oi ? "filled" : ""}
                      aria-label={`Question ${i + 1} option ${L}`}
                      onClick={() => onOmrAnswer(i, oi)}>{L}</button>
                  ))}
                </div>
              ))}
            </div>
            <p style={{ color: "var(--ink-soft)", fontSize: 13.5, margin: "18px 0 0" }}>
              Scan the sheet the way you would in the hall: every row should carry exactly one filled bubble.
            </p>
          </section>
        ) : (
          <section className="question-sheet" aria-label={`Question ${current + 1}`}>
            {mode === "protected" && (
              <div className="watermark" aria-hidden="true">{candidate.name} · {candidate.roll}</div>
            )}
            <div className="q-meta">
              <span className="qno">Q{current + 1} / {questions.length}</span>
              <span>{q.section.toUpperCase()}</span>
              <span>·</span><span>{q.topic}</span>
              {marked.includes(q.id) && (
                <span style={{ color: "var(--warn)", fontWeight: 700 }}>MARKED FOR REVIEW</span>
              )}
            </div>
            <p className="q-stem">{q.stem}</p>
            <div className="options" role="radiogroup" aria-label="Options">
              {q.options.map((opt, i) => {
                let cls = "";
                if (showExplain && i === q.answer) cls = "correct";
                else if (showExplain && i === chosen) cls = "wrong";
                else if (i === chosen) cls = "selected";
                return (
                  <button key={i} className={`option ${cls}`} role="radio" aria-checked={i === chosen}
                    onClick={() => onAnswer(i)}>
                    <span className={`bubble ${i === chosen || (showExplain && i === q.answer) ? "filled" : ""}`}>{LETTERS[i]}</span>
                    <span>{opt}</span>
                    <span className="key-hint">{LETTERS[i]}</span>
                  </button>
                );
              })}
            </div>
            {showExplain && (
              <div className={`explain ${chosen === q.answer ? "" : "bad"}`}>
                <b>{chosen === q.answer ? "Correct." : `Not quite — the answer is ${LETTERS[q.answer]}.`}</b>
                {q.explain}
              </div>
            )}
          </section>
        )}

        <aside className="palette-box">
          <h3>{bp.personality === "cbt" ? "QUESTION TRAY" : "ANSWER PALETTE"}</h3>
          <div className="palette">
            {questions.map((qq, i) => {
              const cls = [
                answers[qq.id] !== undefined ? "answered" : "",
                skipped.includes(qq.id) && answers[qq.id] === undefined ? "skipped" : "",
                marked.includes(qq.id) ? "marked" : "",
                i === current ? "current" : "",
              ].join(" ");
              return (
                <button key={qq.id} className={cls} aria-label={`Question ${i + 1}`}
                  onClick={() => goto(i)}>{i + 1}</button>
              );
            })}
          </div>
          <div className="palette-legend">
            <span><i className="legend-dot f"></i> Answered</span>
            <span><i className="legend-dot s"></i> Skipped — return to these</span>
            <span><i className="legend-dot"></i> Not seen yet</span>
          </div>
          <div className="palette-counts">
            <div><span>ANSWERED</span><b>{answered}</b></div>
            <div><span>SKIPPED</span><b>{skippedCount}</b></div>
            <div><span>UNSEEN</span><b>{unseen}</b></div>
          </div>
          <div className="skipped-box">
            <h3>SKIPPED QUESTIONS</h3>
            {skippedList.length ? (
              <>
                <div className="skipped-chips">
                  {skippedList.map(({ i }) => (
                    <button key={i} className={i === current ? "current" : ""}
                      aria-label={`Go to skipped question ${i + 1}`}
                      onClick={() => goto(i)}>Q{i + 1}</button>
                  ))}
                </div>
                <p>These come back one by one at the end of the paper.</p>
              </>
            ) : (
              <p className="skipped-empty">No skipped questions.</p>
            )}
          </div>
        </aside>
      </div>

      <div className="exam-actions">
        <button className="btn" disabled={current === 0} onClick={onPrev}>← Previous</button>
        <button className="btn ghost" onClick={onSkip}>
          {attempt.revisiting ? "Skip for now" : "Skip"}
        </button>
        <button className="btn ghost" onClick={onMark}>
          {marked.includes(q.id) ? "Unmark" : "Mark for review"}
        </button>
        {bp.personality === "omr" && (
          <span className="view-toggle" role="group" aria-label="View">
            <button className={!omrView ? "on" : ""} onClick={() => setOmrView(false)}>Question</button>
            <button className={omrView ? "on" : ""} onClick={() => setOmrView(true)}>OMR sheet</button>
          </span>
        )}
        <span className="spacer"></span>
        {isLast && submitReady ? (
          <button className="btn primary" onClick={() => setShowSubmit(true)}>Review &amp; submit</button>
        ) : isLast && !allAnswered ? (
          <button className="btn primary" onClick={onSaveNext}>
            Answer skipped questions ({unanswered.length} left) →
          </button>
        ) : (
          <button className="btn primary" onClick={onSaveNext}>
            {attempt.revisiting ? "Save & next skipped →" : "Save & Next →"}
          </button>
        )}
      </div>

      {showSubmit && submitReady && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Review before submitting">
          <section className="slip review-sheet">
            <h2>Review your sheet</h2>
            <p className="sub">
              {mode === "protected" && attempt.deadline ? `Time remaining ${fmtTime(attempt.deadline - now)}. ` : ""}
              {allAnswered
                ? "Every question is answered. Once submitted, answers cannot be changed."
                : "Once submitted, answers cannot be changed."}
            </p>
            <div className="review-counts">
              <div><b>{answered}</b><span>ANSWERED</span></div>
              <div><b>{skippedCount}</b><span>SKIPPED</span></div>
              <div><b>{unseen}</b><span>UNSEEN</span></div>
            </div>
            {unanswered.length ? (
              <>
                <p style={{ margin: 0, fontWeight: 650 }}>Unanswered questions — tap to go back:</p>
                <div className="skipped-cells">
                  {unanswered.map(({ i }) => (
                    <button key={i} onClick={() => goto(i)}>{i + 1}</button>
                  ))}
                </div>
              </>
            ) : (
              <p>Every question is answered.</p>
            )}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button className="btn" onClick={() => setShowSubmit(false)}>Keep working</button>
              <button className="btn primary" style={{ flex: 1 }}
                onClick={() => { setShowSubmit(false); onSubmit(); }}>Submit paper</button>
            </div>
          </section>
        </div>
      )}

      {fullscreenBlocked && mode === "protected" && (
        <div className="overlay fullscreen-overlay" role="alertdialog" aria-modal="true"
          aria-label="Return to fullscreen">
          <section className="review-sheet fullscreen-card">
            <div className="shield-mark" aria-hidden="true">!</div>
            <h2>{fullscreenDenied ? "Fullscreen is required" : "You left fullscreen"}</h2>
            <p className="sub">
              {fullscreenDenied
                ? "This protected paper must be taken in fullscreen. Your clock is running."
                : "Leaving fullscreen is not allowed in protected mode and has been recorded as a strike. Your clock is still running."}
            </p>
            <button className="btn primary fullscreen-btn" onClick={onReturnFullscreen}>
              Return to fullscreen
            </button>
            <p className="fullscreen-note">
              {candidate.name} · {candidate.roll} · Screenshots and leaving the test window are recorded.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
