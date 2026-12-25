import React, { useEffect, useRef, useState } from "react";

export function Brand({ sub }) {
  return (
    <div className="brand">
      <div className="brand-mark" aria-hidden="true">
        <span className="filled"></span><span></span><span></span><span className="filled"></span>
      </div>
      <div>
        <div className="brand-name">ExamDesk</div>
        <div className="brand-sub">{sub}</div>
      </div>
    </div>
  );
}

const SECTION_LINKS = [
  ["features", "Features"],
  ["etea", "ETEA"],
  ["nts", "NTS"],
  ["past-papers", "Past Papers"],
  ["topic-repair", "Topic Repair"],
  ["faq", "FAQ"],
];

export function SiteHeader({ onHome, onSection, onStartMock }) {
  const [open, setOpen] = useState(false);
  const go = (id) => { setOpen(false); onSection(id); };
  return (
    <header className="site-header">
      <div className="site-container header-inner">
        <button className="brand-button" onClick={() => { setOpen(false); onHome(); }} aria-label="ExamDesk home">
          <Brand sub="ETEA Engineering · NTS NAT-I" />
        </button>
        <button
          className="nav-toggle"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <span></span><span></span><span></span>
        </button>
        <nav className={`site-nav ${open ? "open" : ""}`} aria-label="Main navigation">
          {SECTION_LINKS.map(([id, label]) => (
            <button key={id} className="nav-link" onClick={() => go(id)}>{label}</button>
          ))}
          <a className="nav-link" href="#/about" onClick={() => setOpen(false)}>About</a>
          <a className="nav-link" href="#/contact" onClick={() => setOpen(false)}>Contact</a>
          <button className="btn primary small nav-cta" onClick={() => { setOpen(false); onStartMock(); }}>
            Start a mock
          </button>
        </nav>
      </div>
    </header>
  );
}

// Exam choice shown when "Start mock" is clicked: the user picks ETEA or
// NTS first, and only then goes to that exam's protected verify screen.
// Closing (X, backdrop or Escape) returns to the page with nothing started.
export function ExamChoiceDialog({ open, onClose, onChoose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="exam-choice-backdrop"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        className="exam-choice"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-choice-title"
        aria-describedby="exam-choice-sub"
      >
        <button
          ref={closeRef}
          type="button"
          className="exam-choice-close"
          aria-label="Close exam choice"
          onClick={onClose}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <p className="exam-choice-eyebrow">PROTECTED MOCK</p>
        <h2 id="exam-choice-title">Choose your exam</h2>
        <p className="exam-choice-sub" id="exam-choice-sub">
          Apna exam chunein — the mock opens at the verification screen, so
          nothing starts until you confirm.
        </p>
        <div className="exam-choice-options">
          <button type="button" className="exam-choice-option etea" onClick={() => onChoose("etea")}>
            <span className="exam-choice-name">ETEA</span>
            <span className="exam-choice-detail">ETEA Engineering · CBT-style protected mock</span>
            <span className="exam-choice-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" className="exam-choice-option nts" onClick={() => onChoose("nts")}>
            <span className="exam-choice-name">NTS</span>
            <span className="exam-choice-detail">NTS NAT-I · question book + OMR sheet</span>
            <span className="exam-choice-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function SiteFooter({ onSection, onProtected, onPractice }) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="brand">
              <div className="brand-mark light" aria-hidden="true">
                <span className="filled"></span><span></span><span></span><span className="filled"></span>
              </div>
              <div>
                <div className="brand-name light">ExamDesk</div>
                <div className="brand-sub light">ETEA Engineering · NTS NAT-I preparation</div>
              </div>
            </div>
            <p>
              Protected exam-style mocks, practice quizzes with explanations,
              OMR practice and instant results — built around the real test
              experience.
            </p>
            <p className="footer-logicstack">
              A project of{" "}
              <a href="https://logicstack.org" target="_blank" rel="noreferrer">LogicStack</a>
            </p>
          </div>

          <nav className="footer-col" aria-label="Explore">
            <h3>Explore</h3>
            {SECTION_LINKS.map(([id, label]) => (
              <button key={id} className="footer-link" onClick={() => onSection(id)}>{label}</button>
            ))}
          </nav>

          <nav className="footer-col" aria-label="Exams">
            <h3>Exams</h3>
            <button className="footer-link" onClick={() => onProtected("etea")}>ETEA protected mock</button>
            <button className="footer-link" onClick={() => onPractice("etea")}>ETEA practice quiz</button>
            <button className="footer-link" onClick={() => onProtected("nts")}>NTS NAT-I protected mock</button>
            <button className="footer-link" onClick={() => onPractice("nts")}>NTS practice quiz</button>
          </nav>

          <nav className="footer-col" aria-label="Company and legal">
            <h3>Company &amp; Legal</h3>
            <a className="footer-link" href="#/about">About Us</a>
            <a className="footer-link" href="#/contact">Contact Us</a>
            <a className="footer-link" href="#/privacy">Privacy Policy</a>
            <a className="footer-link" href="#/terms">Terms of Service</a>
            <a className="footer-link" href="#/disclaimer">Disclaimer</a>
            <a className="footer-link" href="#/cookies">Cookies Policy</a>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© {year} ExamDesk. A project of{" "}
            <a href="https://logicstack.org" target="_blank" rel="noreferrer">LogicStack</a>.
          </span>
          <span>
            Independent preparation platform — not affiliated with ETEA or the
            National Testing Service. Always confirm patterns and dates in the
            current official notice.
          </span>
        </div>
      </div>
    </footer>
  );
}
