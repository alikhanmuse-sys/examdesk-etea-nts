import React, { useState } from "react";
import { SiteHeader, SiteFooter, ExamChoiceDialog } from "./SiteChrome.jsx";

export { Brand } from "./SiteChrome.jsx";

const ICON_PATHS = {
  shield: ["M12 3l7 2.6V11c0 4.6-3 8.1-7 10-4-1.9-7-5.4-7-10V5.6L12 3z", "m9 11.8 2.1 2.1L15.4 9.6"],
  book: ["M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.7A1.7 1.7 0 0 0 5 19.7V4.5z", "M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5A1.5 1.5 0 0 1 5 19.5z"],
  grid: ["M4 4h16v16H4z", "M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"],
  return: ["M4.5 9a8 8 0 1 1-1 6", "M4 4v5h5"],
  chart: ["M4 20V10M10 20V4M16 20v-8M22 20H2"],
  target: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z", "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"],
  progress: ["M4 19V5", "M4 19h17", "m7 15 4-5 3.5 3L19 7", "M15.5 7H19v3.5"],
  calendar: ["M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z", "M4 10h16M8 3v4M16 3v4", "m9.5 16 2 2 3.5-4"],
  monitor: ["M4 5h16v11H4z", "M9 20h6M12 16v4"],
  file: ["M7 3h7l4 4v14H7z", "M14 3v4h4", "M9.5 12h5M9.5 16h5"],
};

function Icon({ name }) {
  return (
    <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(ICON_PATHS[name] || ICON_PATHS.book).map((d) => <path d={d} key={d} />)}
    </svg>
  );
}

function ExamCard({ bp, onProtected, onPractice }) {
  return (
    <article className={`slip exam-card ${bp.accent}`}>
      <div className="exam-card-top">
        <span className="icon-medallion"><Icon name={bp.personality === "cbt" ? "monitor" : "book"} /></span>
        <div className="kicker">
          {bp.exam} · {bp.personality === "cbt" ? "COMPUTER-BASED TEST" : "QUESTION BOOK + OMR"}
        </div>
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
    title: "Protected mock mode", icon: "shield", accent: "blue", meta: "Fullscreen · strikes · server clock",
    text: "Fullscreen paper, server-owned clock, integrity strikes for tab switches, fullscreen exits and screenshot attempts — three strikes and the paper submits itself.",
  },
  {
    title: "Practice with explanations", icon: "book", accent: "teal", meta: "Subject + question-count setup",
    text: "Choose a subject and question count, answer at your own pace, and read why the correct option is correct after every question.",
  },
  {
    title: "Real OMR sheet practice", icon: "grid", accent: "crimson", meta: "Question book · bubble palette",
    text: "NTS papers come with a colour-coded question book and a full OMR answer sheet to complete and scan before submitting.",
  },
  {
    title: "Skipped questions return", icon: "return", accent: "blue", meta: "Skipped tray · auto-revisit",
    text: "Skip freely: skipped numbers collect in a tray on the right and come back automatically, one by one, until every question is answered.",
  },
  {
    title: "Instant result & review clinic", icon: "chart", accent: "teal", meta: "Subject split · missed-question drill",
    text: "Score card, subject split and a full answer review the moment you submit — then a repair drill that re-serves only what you missed.",
  },
  {
    title: "Topic repair", icon: "target", accent: "crimson", meta: "Weakest subject first",
    text: "See mastery topic by topic and drill your weakest subject first, instead of repeating whole papers you already know.",
  },
];

const COMING_SOON = [
  {
    title: "Track your progress",
    icon: "progress",
    accent: "navy",
    text: "Mastery over time, subject trends and a full attempt history, so every mock shows whether the repair work is actually working.",
    meta: "Attempt history · subject trends",
  },
  {
    title: "Daily challenge",
    icon: "calendar",
    accent: "navy",
    text: "One fresh, timed set of questions every day with a streak to protect — small daily reps between full protected mocks.",
    meta: "Fresh set daily · streaks",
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
    q: "What is coming next on ExamDesk?",
    a: "Progress tracking (mastery over time, subject trends and attempt history) and a daily challenge are in the works and are marked Coming Soon on the home page. They are not live yet — everything without that badge is available today.",
  },
  {
    q: "Do patterns ever change?",
    a: "Yes — subject counts, timing and negative marking are set by the testing bodies and can change from notice to notice. ExamDesk blueprints show the pattern we modelled; always confirm the current pattern and dates in the official notice for your session.",
  },
];

const PROFESSIONS = [
  { file: "hero-engineer.webp", label: "Engineer", alt: "Young engineer holding a white hard hat" },
  { file: "hero-doctor.webp", label: "Doctor", alt: "Young doctor in a white coat with a stethoscope" },
  { file: "hero-teacher.webp", label: "Teacher", alt: "Teacher in a teal blazer holding a book" },
  { file: "hero-student.webp", label: "Student", alt: "Student holding a stack of exam preparation books" },
];

function HeroProfessions() {
  return (
    <div className="hero-professions" aria-label="Future professions ExamDesk students prepare for">
      {PROFESSIONS.map((person, i) => (
        <figure className="profession-card" key={person.label}>
          <img
            src={`${import.meta.env.BASE_URL}images/${person.file}`}
            alt={person.alt}
            width="640"
            height="800"
            loading={i < 2 ? "eager" : "lazy"}
            decoding="async"
          />
          <figcaption>{person.label}</figcaption>
        </figure>
      ))}
      <p className="hero-professions-note">
        One entrance test stands between you and the profession. Rehearse it properly.
      </p>
    </div>
  );
}

function StarIcon({ filled }) {
  return (
    <svg className="feedback-star-icon" viewBox="0 0 24 24" aria-hidden="true"
      fill={filled ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth="1.8" strokeLinejoin="round">
      <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />
    </svg>
  );
}

function FeedbackSection() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState("");
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (!rating) {
      setError("Please choose a star rating.");
      setThanks(false);
      return;
    }
    if (!text.trim()) {
      setError("Please write your feedback.");
      setThanks(false);
      return;
    }
    const entry = {
      id: `${Date.now()}-${entries.length}`,
      name: name.trim() || "Anonymous",
      rating,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    };
    setEntries((current) => [entry, ...current]);
    setName("");
    setRating(0);
    setHoverRating(0);
    setText("");
    setError("");
    setThanks(true);
  };

  return (
    <section className="band band-slate" id="feedback">
      <div className="site-container">
        <div className="band-head">
          <p className="band-eyebrow">FEEDBACK</p>
          <h2>Share your feedback</h2>
          <p>
            This is a temporary preview — feedback you submit here is shown on
            this page only and is not saved.
          </p>
        </div>
        <div className="feedback-grid">
          <form className="feedback-card feedback-form" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="feedback-name">NAME (OPTIONAL)</label>
              <input
                id="feedback-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name (optional)"
                maxLength="60"
                autoComplete="name"
              />
            </div>
            <fieldset className="feedback-rating">
              <legend>YOUR RATING</legend>
              <div className="feedback-stars" role="radiogroup" aria-label="Your rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    className={`feedback-star${(hoverRating || rating) >= value ? " selected" : ""}`}
                    onClick={() => { setRating(value); setError(""); }}
                    onMouseEnter={() => setHoverRating(value)}
                    onMouseLeave={() => setHoverRating(0)}
                    onFocus={() => setHoverRating(value)}
                    onBlur={() => setHoverRating(0)}
                  >
                    <StarIcon filled={(hoverRating || rating) >= value} />
                  </button>
                ))}
                <span className="feedback-rating-label" aria-live="polite">
                  {rating ? `${rating} of 5` : "Tap a star"}
                </span>
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="feedback-text">YOUR FEEDBACK</label>
              <textarea
                id="feedback-text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="What did you like? What should we improve?"
                maxLength="500"
                rows="5"
              />
              <div className="feedback-count">{text.length} / 500</div>
            </div>
            {error && <p className="feedback-error" role="alert">{error}</p>}
            {thanks && !error && (
              <p className="feedback-thanks" role="status">
                Thank you — your feedback is shown on this page.
              </p>
            )}
            <button className="btn primary feedback-submit" type="submit">
              Submit feedback
            </button>
          </form>

          <div className="feedback-card feedback-list-card" aria-live="polite">
            <h3>Feedback on this page</h3>
            {entries.length === 0 ? (
              <p className="feedback-empty">
                No feedback yet — be the first to share yours.
              </p>
            ) : (
              <ul className="feedback-list">
                {entries.map((entry) => (
                  <li className="feedback-entry" key={entry.id}>
                    <div className="feedback-entry-head">
                      <strong>{entry.name}</strong>
                      <span className="feedback-entry-stars" aria-label={`Rated ${entry.rating} of 5`}>
                        {[1, 2, 3, 4, 5].map((value) => (
                          <StarIcon key={value} filled={value <= entry.rating} />
                        ))}
                      </span>
                      <time>{entry.time}</time>
                    </div>
                    <p>{entry.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home({
  catalog, apiOnline, saved,
  onProtected, onPractice, onTopic, onResume, onDiscard, onSection, onHome,
}) {
  const { blueprints, pastPapers, topics } = catalog;
  const [choiceOpen, setChoiceOpen] = useState(false);
  const openChoice = () => setChoiceOpen(true);
  return (
    <div className="site">
      <SiteHeader onHome={onHome} onSection={onSection} onStartMock={openChoice} />
      <ExamChoiceDialog
        open={choiceOpen}
        onClose={() => setChoiceOpen(false)}
        onChoose={(examId) => { setChoiceOpen(false); onProtected(examId); }}
      />

      <main>
        {/* ---------- hero (full width) ---------- */}
        <section className="site-hero">
          <div className="site-container hero-grid">
            <div className="hero-copy">
              <p className="hero-eyebrow">ETEA ENGINEERING · NTS NAT-I PREPARATION</p>
              <h1>Train in the same terminal you will face on test day.</h1>
              <p className="urdu" lang="ur" dir="rtl">اصل امتحان جیسا ماحول، روزانہ کی مشق کے لیے۔</p>
              <div className="hero-actions">
                <button className="btn primary hero-btn" onClick={openChoice}>
                  Start mock
                </button>
                <button className="btn hero-btn ghost-light" onClick={() => onPractice("etea")}>
                  Practice
                </button>
              </div>
              <div className="hero-stats" aria-label="ExamDesk at a glance">
                <div><b>Protected</b><span>fullscreen, strikes, server clock</span></div>
                <div><b>OMR</b><span>question book + answer sheet</span></div>
                <div><b>Instant</b><span>result card + answer review</span></div>
              </div>
            </div>
            <HeroProfessions />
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
                <article className={`feature-card accent-${f.accent}`} key={f.title}>
                  <div className="feature-card-top">
                    <span className="icon-medallion"><Icon name={f.icon} /></span>
                    <span className="feature-num">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                  <div className="feature-meta">{f.meta}</div>
                </article>
              ))}
              {COMING_SOON.map((f) => (
                <article className={`feature-card coming-soon accent-${f.accent}`} key={f.title} aria-label={`${f.title} — coming soon`}>
                  <span className="coming-soon-badge">COMING SOON</span>
                  <div className="feature-card-top">
                    <span className="icon-medallion"><Icon name={f.icon} /></span>
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                  <div className="feature-meta">{f.meta}</div>
                  <button className="btn small coming-soon-btn" type="button" disabled aria-disabled="true">
                    Coming soon
                  </button>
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
                <article className={`paper-row paper-card accent-${p.exam}`} key={p.id}>
                  <div className="paper-card-top">
                    <span className="icon-medallion"><Icon name="file" /></span>
                    <div className="paper-year">{p.year.split(" ")[0]}</div>
                    <span className="source-tag">{p.label.toUpperCase()}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p className="paper-desc">
                    {p.exam === "etea"
                      ? "CBT-style demo paper in ETEA proportions, with the skipped tray and submit unlock."
                      : "Question-book demo paper with the full OMR sheet to fill and scan before submitting."}
                  </p>
                  <div className="meta">{p.year} · {p.questions} MCQs · {p.minutes} MIN DEMO PAPER</div>
                  <span className="paper-actions">
                    <button className="btn small" onClick={() => onPractice(p.exam)}>Study</button>
                    <button className="btn small primary" onClick={() => onProtected(p.exam)}>Paper mode</button>
                  </span>
                </article>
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
                <article className={`slip topic-card accent-${t.exam}`} key={`${t.exam}-${t.name}`}>
                  <div className="topic-card-top">
                    <span className="icon-medallion"><Icon name="target" /></span>
                    <div className={`exam-of ${t.exam}`}>{t.exam.toUpperCase()}</div>
                  </div>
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

        <FeedbackSection />

        {/* ---------- final CTA ---------- */}
        <section className="band band-cta">
          <div className="site-container cta-inner">
            <div>
              <h2>Your next mock is one click away</h2>
              <p>Sit a protected paper under test-hall rules, or warm up with a practice quiz first.</p>
            </div>
            <div className="cta-actions">
              <button className="btn primary hero-btn" onClick={openChoice}>Start mock</button>
              <button className="btn hero-btn ghost-light" onClick={() => onPractice("etea")}>Practice</button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onSection={onSection} onProtected={onProtected} onPractice={onPractice} />
    </div>
  );
}
