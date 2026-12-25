import React, { useState } from "react";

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
