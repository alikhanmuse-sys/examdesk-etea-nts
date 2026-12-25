import React, { useMemo, useState } from "react";
import { Brand } from "./Home.jsx";

const COLOURS = ["white", "yellow", "green", "pink"];
export const MAX_STRIKES = 3;

export default function Verify({ bp, onBack, onBegin }) {
  const [name, setName] = useState("Saud");
  const [agreed, setAgreed] = useState(false);
  const book = useMemo(
    () => ({
      colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      number: String(Math.floor(100000 + Math.random() * 900000)),
      roll: `${bp.exam}-${Math.floor(10000 + Math.random() * 90000)}`,
    }),
    [bp]
  );
  const isEtea = bp.personality === "cbt";

  return (
    <div className="wrap">
      <header className="topbar">
        <Brand sub={`${bp.exam} protected mock`} />
        <button className="btn small ghost" onClick={onBack}>← Back to desk</button>
      </header>

      <main className="center-stage">
        <section className="slip verify-card">
          {!isEtea && <div className={`book-band ${book.colour}`} aria-hidden="true"></div>}
          <div
            className="kicker"
            style={{
              fontFamily: "var(--mono)", fontSize: 12, letterSpacing: 2.5, fontWeight: 700,
              color: isEtea ? "var(--etea)" : "var(--nts)",
            }}
          >
            {isEtea ? "WELCOME TO THE CBT TERMINAL" : "QUESTION BOOK · DO NOT OPEN UNTIL TOLD"}
          </div>
          <h1>{bp.title}</h1>
          <p className="sub">{bp.route} · Demo paper: 20 MCQs in {bp.demoMinutes} minutes, in real pattern proportions.</p>

          <div className="field">
            <label htmlFor="cand-name">CANDIDATE NAME</label>
            <input id="cand-name" type="text" value={name} autoComplete="name"
              onChange={(e) => setName(e.target.value)} />
          </div>

          <table className="candidate-table">
            <tbody>
              <tr><td>ROLL NUMBER</td><td style={{ fontFamily: "var(--mono)" }}>{book.roll}</td></tr>
              <tr><td>TEST</td><td>{bp.title}</td></tr>
              {isEtea ? (
                <tr><td>ROUTE</td><td>{bp.route}</td></tr>
              ) : (
                <>
                  <tr><td>QUESTION BOOK COLOUR</td><td style={{ textTransform: "capitalize" }}>{book.colour}</td></tr>
                  <tr><td>QUESTION BOOK NUMBER</td><td style={{ fontFamily: "var(--mono)" }}>{book.number}</td></tr>
                </>
              )}
              <tr><td>DEMO PAPER</td><td>20 MCQs · {bp.demoMinutes} minutes · 1 mark each</td></tr>
              <tr><td>NEGATIVE MARKING</td><td>{bp.negativeMarking}</td></tr>
            </tbody>
          </table>

          <div className="rules">
            <h3>{isEtea ? "Test instructions" : "Instructions for candidates"}</h3>
            <ul>
              {isEtea ? (
                <>
                  <li>One question appears at a time. Use <b>Save &amp; Next</b> to answer, <b>Skip</b> to leave a question for later — skipped question numbers are listed on the right.</li>
                  <li>At the end of the paper, skipped questions come back automatically, one by one. <b>Submit unlocks only when every question is answered.</b></li>
                  <li>You may return to any question from the palette and change your answer before submitting.</li>
                </>
              ) : (
                <>
                  <li>Confirm your question-book colour above — in the real hall you bubble this colour on the answer sheet, and a wrong colour means wrong evaluation.</li>
                  <li>Fill one bubble per question. Use the OMR sheet view to scan your whole answer sheet before submitting.</li>
                </>
              )}
              <li>The paper opens in fullscreen and must stay there. Leaving fullscreen blocks the paper until you return, and is recorded as an integrity strike; {MAX_STRIKES} strikes auto-submit the paper.</li>
              <li><b>Screenshots are prohibited.</b> A screenshot attempt hides the question, shows a warning and counts as a strike.</li>
              <li>The clock is controlled by the system and keeps running if you refresh or disconnect. Your answers save the moment you choose them.</li>
              <li>Copying, pasting, text selection and right-click are disabled in protected mode. Your name and roll number are watermarked on the paper.</li>
              <li>Keyboard: <b>A–D</b> answer · <b>← →</b> move · <b>S</b> skip · <b>M</b> mark for review.</li>
            </ul>
          </div>

          <label className="agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              I have read the instructions
              {!isEtea && (
                <> and my question book is <b style={{ textTransform: "capitalize" }}>{book.colour}</b>,
                number <b style={{ fontFamily: "var(--mono)" }}>{book.number}</b></>
              )}. Start the paper.
            </span>
          </label>

          <button
            className={`btn ${bp.accent}`}
            disabled={!agreed}
            style={{ width: "100%", padding: 15, fontSize: 16.5 }}
            onClick={() =>
              onBegin({
                candidate: { name: name.trim() || "Candidate", roll: book.roll },
                bookColour: isEtea ? null : book.colour,
                bookNumber: isEtea ? null : book.number,
              })
            }
          >
            Begin test
          </button>
        </section>
      </main>
    </div>
  );
}
