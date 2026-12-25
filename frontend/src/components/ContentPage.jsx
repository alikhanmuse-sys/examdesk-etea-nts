import React, { useEffect, useState } from "react";
import { SiteHeader, SiteFooter, ExamChoiceDialog } from "./SiteChrome.jsx";
import { PAGE_ORDER, PAGES } from "../content/pages.js";

// Paragraphs support [label](url) links. Internal #/page links stay in
// the app; external links open in a new tab.
export function renderRich(text) {
  const parts = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m;
  let key = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const external = /^https?:\/\//.test(m[2]);
    parts.push(
      <a
        key={key++}
        href={m[2]}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {m[1]}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function ContentPage({ slug, onHome, onSection, onProtected, onPractice }) {
  const page = PAGES[slug];
  const [choiceOpen, setChoiceOpen] = useState(false);

  useEffect(() => {
    document.title = `${page.title} — ExamDesk`;
    window.scrollTo(0, 0);
    return () => { document.title = "ExamDesk — ETEA Engineering & NTS NAT-I Preparation"; };
  }, [page]);

  return (
    <div className="site">
      <SiteHeader onHome={onHome} onSection={onSection} onStartMock={() => setChoiceOpen(true)} />
      <ExamChoiceDialog
        open={choiceOpen}
        onClose={() => setChoiceOpen(false)}
        onChoose={(examId) => { setChoiceOpen(false); onProtected(examId); }}
      />
      <main>
        <section className="page-hero">
          <div className="site-container">
            <p className="page-eyebrow">EXAMDESK · ETEA ENGINEERING + NTS NAT-I</p>
            <h1>{page.title}</h1>
            <p className="page-intro">{renderRich(page.intro)}</p>
          </div>
        </section>

        <section className="band band-white">
          <div className="site-container page-layout">
            <article className="page-article">
              {page.sections.map((section) => (
                <section key={section.h} className="page-section">
                  <h2>{section.h}</h2>
                  {section.paras?.map((para, i) => <p key={i}>{renderRich(para)}</p>)}
                  {section.list && (
                    <ul>
                      {section.list.map((item) => <li key={item}>{renderRich(item)}</li>)}
                    </ul>
                  )}
                </section>
              ))}
            </article>

            <aside className="page-aside" aria-label="More pages">
              <h2>More from ExamDesk</h2>
              <nav>
                {PAGE_ORDER.filter((s) => s !== slug).map((s) => (
                  <a key={s} href={`#/${s}`}>{PAGES[s].title}</a>
                ))}
              </nav>
              <div className="aside-cta">
                <h3>Ready to practise?</h3>
                <p>Sit a protected mock under test-hall rules, or warm up with a practice quiz.</p>
                <button className="btn primary" onClick={() => setChoiceOpen(true)}>Start mock</button>
                <button className="btn" onClick={() => onPractice("etea")}>Practice</button>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter onSection={onSection} onProtected={onProtected} onPractice={onPractice} />
    </div>
  );
}
