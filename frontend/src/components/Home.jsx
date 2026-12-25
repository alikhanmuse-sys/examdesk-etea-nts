import React from "react";
import { SiteHeader, SiteFooter } from "./SiteChrome.jsx";

export { Brand } from "./SiteChrome.jsx";

function ExamCard({ bp, onProtected, onPractice }) {
  return (
    <article className={`slip exam-card ${bp.accent}`}>
      <div className="kicker">
        {bp.exam} · {bp.personality === "cbt" ? "COMPUTER-BASED TEST" : "QUESTION BOOK + OMR"}
      </div>
      <h2>{bp.title}</h2>
      <div className="route">{bp.route}</div>
      <div className="blueprint">
        {bp.fullPattern.map(({ section, count }) => (
          <div className="blueprint-row" key={section}>
            <span className="sec">{section}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="dots" aria-hidden="true">
                {Array.from({ length: Math.round(count / 5) }, (_, i) => <i key={i}></i>)}
              </span>
              <span className="count">{count} MCQs</span>
            </span>
          </div>
        ))}
      </div>
      <div className="blueprint-meta">
        {bp.fullQuestions} MCQs · {bp.fullMinutes} MIN · NEGATIVE MARKING: {bp.negativeMarking.toUpperCase()}
      </div>
      <div className="card-actions">
        <button className={`btn ${bp.accent}`} onClick={() => onProtected(bp.id)}>Protected mock</button>
        <button className="btn" onClick={() => onPractice(bp.id)}>Practice quiz</button>
      </div>
    </article>
  );
}

const FEATURES = [
  {
    title: "Protected mock mode",
    text: "Fullscreen paper, server-owned clock, integrity strikes for tab switches, fullscreen exits and screenshot attempts — three strikes and the paper submits itself.",
  },
  {
    title: "Practice with explanations",
    text: "Choose a subject and question count, answer at your own pace, and read why the correct option is correct after every question.",
  },
  {
    title: "Real OMR sheet practice",
    text: "NTS papers come with a colour-coded question book and a full OMR answer sheet you fill bubble by bubble and scan before submitting.",
  },
  {
    title: "Skipped questions return",
    text: "Skip freely: skipped numbers collect in a tray on the right and come back automatically, one by one, until every question is answered.",
  },
  {
    title: "Instant result & review clinic",
    text: "Score card, subject split and a full answer review the moment you submit — then a repair drill that re-serves only what you missed.",
  },
  {
    title: "Topic repair",
    text: "See mastery topic by topic and drill your weakest subject first, instead of repeating whole papers you already know.",
  },
];

const FAQS = [
  {
    q: "Is ExamDesk affiliated with ETEA or NTS?",
    a: "No. ExamDesk is an independent preparation platform and a project of LogicStack. It is not affiliated with, endorsed by or connected to ETEA or the National Testing Service, and it cannot register you for an official test.",
  },
  {
    q: "Are these official past papers?",
    a: "No. The current demo papers contain original practice questions written in the real ETEA and NTS pattern proportions, and every paper carries a source label saying so. Nothing on ExamDesk claims to be an official or recalled paper.",
  },
  {
    q: "How does protected mode work?",
    a: "The paper opens in fullscreen with a server-owned countdown. Answers save as you choose them, questions are served without the answer key, and leaving fullscreen, switching tabs or attempting a screenshot records an integrity strike. Three strikes — or the clock reaching zero — submits the paper automatically.",
  },
  {
    q: "Why can't I submit until every question is answered?",
    a: "In a protected mock the submit button unlocks only when all questions have answers. Skipped questions are listed in a tray on the right and return automatically, one by one, at the end of the paper, so nothing is left blank by accident. Practice mode can be submitted at any time.",
  },
  {
    q: "What happens if I take a screenshot or leave fullscreen?",
    a: "A screenshot attempt hides the question behind a shield, shows a warning and counts as a strike. Leaving fullscreen blocks the paper behind a return-to-fullscreen prompt while the clock keeps running. A browser cannot fully block OS-level screenshots, so this is deterrence plus evidence, exactly as documented in our terms.",
  },
  {
    q: "Is ExamDesk free?",
    a: "The current demo papers and practice quizzes are free to use. If paid plans are introduced later, what is free today will be clearly labelled before anything changes.",
  },
  {
    q: "Do patterns ever change?",
    a: "Yes — subject counts, timing and negative marking are set by the testing bodies and can change from notice to notice. ExamDesk blueprints show the pattern we modelled; always confirm the current pattern and dates in the official notice for your session.",
  },
];

function HeroPreview() {
  return (
    <div className="hero-preview" aria-hidden="true">
      <div className="preview-strip">
        <span><b>ETEA</b> · PROTECTED MOCK</span>
        <span className="preview-timer">23:41</span>
      </div>
      <div className="preview-body">
        <div className="preview-question">
          <span className="preview-qno">Q7 / 20 · PHYSICS</span>
          <p>A convex lens has focal length 0.5 m. Its power is:</p>
          <div className="preview-options">
            <span><i>A</i> 0.5 D</span>
            <span><i>B</i> 1 D</span>
            <span className="chosen"><i>C</i> 2 D</span>
            <span><i>D</i> 5 D</span>
          </div>
        </div>
        <div className="preview-palette">
          {Array.from({ length: 20 }, (_, i) => (
            <span
              key={i}
              className={
                i < 6 ? "done" : i === 6 ? "current" : i === 11 ? "skipped" : ""
              }
            >
              {i + 1}
            </span>
          ))}
          <div className="preview-skipped">SKIPPED · Q12</div>
        </div>
      </div>
      <div className="preview-foot">
        <span>Save &amp; Next →</span>
        <span>Submit unlocks when all 20 are answered</span>
      </div>
    </div>
  );
}

export default function Home({
  catalog, apiOnline, saved,
  onProtected, onPractice, onTopic, onResume, onDiscard, onSection, onHome,
}) {
  const { blueprints, pastPapers, topics } = catalog;
  return (
    <div className="site">
      <SiteHeader onHome={onHome} onSection={onSection} onStartMock={() => onProtected("etea")} />

      <main>
        {/* ---------- hero (full width) ---------- */}
        <section className="site-hero">
          <div className="site-container hero-grid">
            <div className="hero-copy">
              <p className="hero-eyebrow">ETEA ENGINEERING · NTS NAT-I PREPARATION</p>
              <h1>Train in the same terminal you will face on test day.</h1>
              <p className="hero-lede">
                ETEA mocks run like the CBT terminal — verify, countdown, Save
                &amp; Next, Skip, instant result card. NTS papers open like the
                real question book, colour band and all, with an OMR sheet you
                fill bubble by bubble.
              </p>
              <p className="urdu" lang="ur" dir="rtl">اصل امتحان جیسا ماحول، روزانہ کی مشق کے لیے۔</p>
              <div className="hero-actions">
                <button className="btn etea hero-btn" onClick={() => onProtected("etea")}>
                  Start ETEA protected mock
                </button>
                <button className="btn nts hero-btn" onClick={() => onProtected("nts")}>
                  Start NTS protected mock
                </button>
                <button className="btn hero-btn ghost-light" onClick={() => onPractice("etea")}>
                  Practice quiz
                </button>
              </div>
              <div className="hero-stats" aria-label="ExamDesk at a glance">
                <div><b>20 + 20</b><span>demo questions, real pattern proportions</span></div>
                <div><b>Protected</b><span>fullscreen, strikes, server clock</span></div>
                <div><b>OMR</b><span>question book + answer sheet</span></div>
                <div><b>Instant</b><span>result card + answer review</span></div>
              </div>
            </div>
            <HeroPreview />
          </div>
        </section>

        {saved && (
          <section className="band band-white band-tight">
            <div className="site-container">
              <div className="resume-banner">
                <span>An unfinished {blueprints[saved.examId]?.exam || ""} protected mock is saved on this device. The clock kept running.</span>
                <span style={{ display: "flex", gap: 8 }}>
                  <button className="btn small" onClick={onResume}>Resume paper</button>
                  <button className="btn small ghost" onClick={onDiscard}>Discard</button>
                </span>
              </div>
            </div>
          </section>
        )}

        {/* ---------- features ---------- */}
        <section className="band band-white" id="features">
          <div className="site-container">
            <div className="band-head">
              <p className="band-eyebrow">WHY EXAMDESK</p>
              <h2>Built around the exam, not around a quiz template</h2>
              <p>Every screen mirrors a moment from the real test hall, so test day feels like a repeat.</p>
            </div>
            <div className="feature-grid">
              {FEATURES.map((f, i) => (
                <article className="feature-card" key={f.title}>
                  <span className="feature-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
            <div className="api-note" role="status">
              {apiOnline
                ? <span><b>Python API connected.</b> Attempts, the clock and scoring are owned by the server.</span>
                : <span><b>Demo mode.</b> The Python API is not reachable from here, so this page is running on bundled demo data with local scoring. Start the backend (see README) for server-owned attempts.</span>}
            </div>
          </div>
        </section>

        {/* ---------- ETEA ---------- */}
        <section className="band band-slate" id="etea">
          <div className="site-container exam-section">
            <div className="exam-copy">
              <p className="band-eyebrow teal">ETEA · COMPUTER-BASED TEST</p>
              <h2>The CBT terminal, rehearsed</h2>
              <p>
                Candidate verification, instructions and a countdown, then one
                question at a time with Save &amp; Next and Skip — exactly the
                rhythm of the ETEA terminal. Skipped questions collect in a
                tray and return automatically at the end, and the submit
                button only unlocks once every question is answered.
              </p>
              <ul className="check-list">
                <li>Physics-heavy blueprint in real proportions</li>
                <li>Keyboard answering: A–D, arrows, S to skip, M to mark</li>
                <li>Fullscreen protected mode with integrity strikes</li>
                <li>Instant result card with subject split and review</li>
              </ul>
              <div className="card-actions">
                <button className="btn etea" onClick={() => onProtected("etea")}>Sit the ETEA mock</button>
                <button className="btn" onClick={() => onPractice("etea")}>ETEA practice quiz</button>
              </div>
            </div>
            <ExamCard bp={blueprints.etea} onProtected={onProtected} onPractice={onPractice} />
          </div>
        </section>

        {/* ---------- NTS ---------- */}
        <section className="band band-white" id="nts">
          <div className="site-container exam-section reverse">
            <ExamCard bp={blueprints.nts} onProtected={onProtected} onPractice={onPractice} />
            <div className="exam-copy">
              <p className="band-eyebrow crimson">NTS NAT-I · QUESTION BOOK + OMR</p>
              <h2>The question book, colour band and all</h2>
              <p>
                Your paper opens with a question-book cover — colour and book
                number to confirm, just like the hall. Answer in the question
                view or switch to the full OMR sheet and fill every bubble,
                then scan the whole sheet for blanks before you submit.
              </p>
              <ul className="check-list">
                <li>English, Analytical, Quantitative and Subject sections</li>
                <li>OMR sheet view with one filled bubble per row</li>
                <li>Book colour and number carried onto the answer sheet</li>
                <li>Practice mode with explanations for every question</li>
              </ul>
              <div className="card-actions">
                <button className="btn nts" onClick={() => onProtected("nts")}>Sit the NTS mock</button>
                <button className="btn" onClick={() => onPractice("nts")}>NTS practice quiz</button>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- past papers ---------- */}
        <section className="band band-slate" id="past-papers">
          <div className="site-container">
            <div className="band-head">
              <p className="band-eyebrow">PAST-PAPER ROOM</p>
              <h2>Pattern papers, honestly labelled</h2>
              <p>Every paper carries its source. Nothing here claims to be official.</p>
            </div>
            <div className="paper-list">
              {pastPapers.map((p) => (
                <div className="paper-row" key={p.id}>
                  <div className="paper-year">{p.year.split(" ")[0]}</div>
                  <div>
                    <h3>{p.title}</h3>
                    <div className="meta">{p.year} · {p.questions} MCQs · {p.minutes} MIN DEMO PAPER</div>
                  </div>
                  <span className="source-tag">{p.label.toUpperCase()}</span>
                  <span style={{ display: "flex", gap: 8 }}>
                    <button className="btn small" onClick={() => onPractice(p.exam)}>Study</button>
                    <button className="btn small primary" onClick={() => onProtected(p.exam)}>Paper mode</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- topic repair ---------- */}
        <section className="band band-white" id="topic-repair">
          <div className="site-container">
            <div className="band-head">
              <p className="band-eyebrow">TOPIC REPAIR</p>
              <h2>Fix the weakest subject first</h2>
              <p>Mastery at a glance, topic by topic. Drill the weakest first.</p>
            </div>
            <div className="topic-grid">
              {topics.map((t) => (
                <article className="slip topic-card" key={`${t.exam}-${t.name}`}>
                  <div className={`exam-of ${t.exam}`}>{t.exam.toUpperCase()}</div>
                  <h3>{t.name}</h3>
                  <div className="mastery">
                    <div className="mastery-bubble" aria-hidden="true">
                      <i style={{ height: `${Math.round(t.mastery * 100)}%` }}></i>
                    </div>
                    <div><b>{Math.round(t.mastery * 100)}%</b><small>of this topic filled</small></div>
                  </div>
                  <button className="btn small" onClick={() => onTopic(t.exam, t.name)}>Drill this topic</button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- how it works ---------- */}
        <section className="band band-navy">
          <div className="site-container">
            <div className="band-head light">
              <p className="band-eyebrow light">HOW IT WORKS</p>
              <h2>From desk to result in four steps</h2>
            </div>
            <ol className="steps-grid">
              <li><b>1</b><h3>Verify</h3><p>Confirm your candidate details — or your NTS question-book colour and number — and read the instructions.</p></li>
              <li><b>2</b><h3>Sit the paper</h3><p>Fullscreen, timed, one question at a time. Skip freely; skipped questions return at the end.</p></li>
              <li><b>3</b><h3>Submit</h3><p>Submit unlocks when every question is answered. Scoring happens on the server, instantly.</p></li>
              <li><b>4</b><h3>Repair</h3><p>Read the full answer review, then drill only the questions you missed in the review clinic.</p></li>
            </ol>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="band band-white" id="faq">
          <div className="site-container faq-wrap">
            <div className="band-head">
              <p className="band-eyebrow">FAQ</p>
              <h2>Questions students ask</h2>
              <p>Straight answers about affiliation, papers, protected mode and cost.</p>
            </div>
            <div className="faq-list">
              {FAQS.map((f) => (
                <details className="faq-item" key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- final CTA ---------- */}
        <section className="band band-cta">
          <div className="site-container cta-inner">
            <div>
              <h2>Your next mock is one click away</h2>
              <p>Sit a protected paper under test-hall rules, or warm up with a practice quiz first.</p>
            </div>
            <div className="cta-actions">
              <button className="btn etea hero-btn" onClick={() => onProtected("etea")}>ETEA protected mock</button>
              <button className="btn nts hero-btn" onClick={() => onProtected("nts")}>NTS protected mock</button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onSection={onSection} onProtected={onProtected} onPractice={onPractice} />
    </div>
  );
}
