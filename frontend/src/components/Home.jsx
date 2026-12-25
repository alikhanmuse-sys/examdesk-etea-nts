import React from "react";

function Brand({ sub }) {
  return (
    <div className="brand">
      <div className="brand-bubbles" aria-hidden="true">
        <span className="filled"></span><span></span><span></span><span className="filled"></span>
      </div>
      <div>
        <div className="brand-name">ExamDesk</div>
        <div className="brand-sub">{sub}</div>
      </div>
    </div>
  );
}

export { Brand };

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

export default function Home({ catalog, apiOnline, saved, onProtected, onPractice, onTopic, onResume, onDiscard }) {
  const { blueprints, pastPapers, topics } = catalog;
  return (
    <div className="wrap">
      <header className="topbar">
        <Brand sub="ETEA Engineering · NTS NAT-I preparation" />
        <div className="topbar-note">ROLL NO. SLIP · OMR SHEET · CBT TERMINAL<br />ONE DESK FOR TEST DAY</div>
      </header>

      <section className="hero">
        <h1>Practise on the same desk you will sit at on test day.</h1>
        <p>
          ETEA mocks run like the CBT terminal — verify, countdown, Save &amp; Next, Skip, instant result card.
          NTS papers open like the real question book, colour band and all, with an OMR sheet you fill bubble by bubble.
        </p>
        <p className="urdu" lang="ur" dir="rtl">اصل امتحان جیسا ماحول، روزانہ کی مشق کے لیے۔</p>
      </section>

      {saved && (
        <div className="strike-banner" style={{ borderColor: "var(--amber)", color: "var(--amber)", background: "#fdf6e3", margin: "22px 0 0" }}>
          <span>An unfinished {blueprints[saved.examId]?.exam || ""} protected mock is saved on this device. The clock kept running.</span>
          <span style={{ display: "flex", gap: 8 }}>
            <button className="btn small" onClick={onResume}>Resume paper</button>
            <button className="btn small ghost" onClick={onDiscard}>Discard</button>
          </span>
        </div>
      )}

      <section className="exam-cards" aria-label="Choose your exam">
        <ExamCard bp={blueprints.etea} onProtected={onProtected} onPractice={onPractice} />
        <ExamCard bp={blueprints.nts} onProtected={onProtected} onPractice={onPractice} />
      </section>

      <div className="section-head">
        <h2>Past-paper room</h2>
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

      <div className="section-head">
        <h2>Topic repair</h2>
        <p>Mastery shown the way you already read it — a bubble filling with ink.</p>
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

      <div className="api-note" role="status">
        {apiOnline
          ? <span><b>Python API connected.</b> Attempts, the clock and scoring are owned by the server.</span>
          : <span><b>Demo mode.</b> The Python API is not reachable from here, so this page is running on bundled demo data with local scoring. Start the backend (see README) for server-owned attempts.</span>}
      </div>

      <p className="footer-note">
        ExamDesk is an independent preparation platform. It is not affiliated with ETEA or the National Testing Service.
        Demo papers contain 20 original practice questions in the real pattern proportions; full blueprints above show the actual test structure.
        Always confirm pattern, dates and rules in the current official notice.
      </p>
    </div>
  );
}
