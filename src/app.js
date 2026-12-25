import { BLUEPRINTS, QUESTIONS, PAST_PAPERS, TOPICS } from "./data.js";

const app = document.getElementById("app");
const SAVE_KEY = "examdesk-attempt-v1";
const MAX_STRIKES = 3;
const LETTERS = ["A", "B", "C", "D"];

let state = null; // active attempt
let timerId = null;
let strikeMessage = "";
let showSubmitReview = false;
let showRough = false;
let omrView = false;

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtTime(ms) {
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

/* ---------------- persistence (crash / refresh resume) ---------------- */

function saveAttempt() {
  if (!state || state.mode !== "protected" || state.submitted) return;
  const payload = {
    examId: state.examId,
    mode: state.mode,
    candidate: state.candidate,
    bookColour: state.bookColour,
    bookNumber: state.bookNumber,
    questionIds: state.questions.map((q) => q.id),
    answers: Object.fromEntries(state.answers),
    skipped: [...state.skipped],
    marked: [...state.marked],
    current: state.current,
    deadline: state.deadline,
    startedAt: state.startedAt,
    strikes: state.strikes,
    integrity: state.integrity,
    rough: state.rough,
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); } catch { /* storage unavailable */ }
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function clearSaved() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

/* ---------------- home ---------------- */

function blueprintRows(bp) {
  return bp.fullPattern.map(({ section, count }) => {
    const dots = Array.from({ length: Math.round(count / 5) }, () => "<i></i>").join("");
    return `<div class="blueprint-row">
      <span class="sec">${esc(section)}</span>
      <span style="display:flex;align-items:center;gap:12px">
        <span class="dots" aria-hidden="true">${dots}</span>
        <span class="count">${count} MCQs</span>
      </span>
    </div>`;
  }).join("");
}

function examCard(bp) {
  return `<article class="slip exam-card ${bp.accent}">
    <div class="kicker">${bp.exam} · ${bp.personality === "cbt" ? "COMPUTER-BASED TEST" : "QUESTION BOOK + OMR"}</div>
    <h2>${esc(bp.title)}</h2>
    <div class="route">${esc(bp.route)}</div>
    <div class="blueprint">${blueprintRows(bp)}</div>
    <div class="blueprint-meta">${bp.fullQuestions} MCQs · ${bp.fullMinutes} MIN · NEGATIVE MARKING: ${esc(bp.negativeMarking).toUpperCase()}</div>
    <div class="card-actions">
      <button class="btn ${bp.accent}" data-action="start-verify" data-exam="${bp.id}" data-mode="protected">Protected mock</button>
      <button class="btn" data-action="start-practice" data-exam="${bp.id}">Practice quiz</button>
    </div>
  </article>`;
}

function renderHome() {
  stopTimer();
  state = null;
  const saved = loadSaved();
  const resume = saved
    ? `<div class="strike-banner" style="border-color:var(--amber);color:var(--amber);background:#fdf6e3;margin:22px 0 0">
         <span>An unfinished ${esc(BLUEPRINTS[saved.examId]?.exam || "")} protected mock is saved on this device. The clock kept running.</span>
         <span style="display:flex;gap:8px">
           <button class="btn small" data-action="resume">Resume paper</button>
           <button class="btn small ghost" data-action="discard-saved">Discard</button>
         </span>
       </div>`
    : "";

  app.innerHTML = `<div class="wrap">
    <header class="topbar">
      <div class="brand">
        <div class="brand-bubbles" aria-hidden="true"><span class="filled"></span><span></span><span></span><span class="filled"></span></div>
        <div>
          <div class="brand-name">ExamDesk</div>
          <div class="brand-sub">ETEA Engineering · NTS NAT-I preparation</div>
        </div>
      </div>
      <div class="topbar-note">ROLL NO. SLIP · OMR SHEET · CBT TERMINAL<br/>ONE DESK FOR TEST DAY</div>
    </header>

    <section class="hero">
      <h1>Practise on the same desk you will sit at on test day.</h1>
      <p>ETEA mocks run like the CBT terminal — verify, countdown, Save &amp; Next, Skip, instant result card.
         NTS papers open like the real question book, colour band and all, with an OMR sheet you fill bubble by bubble.</p>
      <p class="urdu" lang="ur" dir="rtl">اصل امتحان جیسا ماحول، روزانہ کی مشق کے لیے۔</p>
    </section>
    ${resume}

    <section class="exam-cards" aria-label="Choose your exam">
      ${examCard(BLUEPRINTS.etea)}
      ${examCard(BLUEPRINTS.nts)}
    </section>

    <div class="section-head">
      <h2>Past-paper room</h2>
      <p>Every paper carries its source. Nothing here claims to be official.</p>
    </div>
    <div class="paper-list">
      ${PAST_PAPERS.map((p) => `
        <div class="paper-row">
          <div class="paper-year">${esc(p.year.split(" ")[0])}</div>
          <div>
            <h3>${esc(p.title)}</h3>
            <div class="meta">${esc(p.year)} · ${p.questions} MCQs · ${p.minutes} MIN DEMO PAPER</div>
          </div>
          <span class="source-tag">${esc(p.label).toUpperCase()}</span>
          <span style="display:flex;gap:8px">
            <button class="btn small" data-action="start-practice" data-exam="${p.exam}">Study</button>
            <button class="btn small primary" data-action="start-verify" data-exam="${p.exam}" data-mode="protected">Paper mode</button>
          </span>
        </div>`).join("")}
    </div>

    <div class="section-head">
      <h2>Topic repair</h2>
      <p>Mastery shown the way you already read it — a bubble filling with ink.</p>
    </div>
    <div class="topic-grid">
      ${TOPICS.map((t) => `
        <article class="slip topic-card">
          <div class="exam-of ${t.exam}">${t.exam.toUpperCase()}</div>
          <h3>${esc(t.name)}</h3>
          <div class="mastery">
            <div class="mastery-bubble" aria-hidden="true"><i style="height:${Math.round(t.mastery * 100)}%"></i></div>
            <div><b>${Math.round(t.mastery * 100)}%</b><small>of this topic filled</small></div>
          </div>
          <button class="btn small" data-action="start-topic" data-exam="${t.exam}" data-topic="${esc(t.name)}">Drill this topic</button>
        </article>`).join("")}
    </div>

    <p class="footer-note">
      ExamDesk is an independent preparation platform. It is not affiliated with ETEA or the National Testing Service.
      Demo papers contain 20 original practice questions in the real pattern proportions; full blueprints above show the actual test structure.
      Always confirm pattern, dates and rules in the current official notice.
    </p>
  </div>`;
  window.scrollTo(0, 0);
}

/* ---------------- verification / question-book cover ---------------- */

let pending = null; // { examId, mode, topic? }

function renderVerify(examId, mode) {
  const bp = BLUEPRINTS[examId];
  pending = { examId, mode };
  const colours = ["white", "yellow", "green", "pink"];
  const bookColour = colours[Math.floor(Math.random() * colours.length)];
  const bookNumber = String(Math.floor(100000 + Math.random() * 900000));
  pending.bookColour = bookColour;
  pending.bookNumber = bookNumber;
  const roll = `${bp.exam}-${Math.floor(10000 + Math.random() * 90000)}`;
  pending.roll = roll;

  const isEtea = bp.personality === "cbt";
  app.innerHTML = `<div class="wrap">
    <header class="topbar">
      <div class="brand">
        <div class="brand-bubbles" aria-hidden="true"><span class="filled"></span><span></span><span></span><span class="filled"></span></div>
        <div><div class="brand-name">ExamDesk</div><div class="brand-sub">${bp.exam} protected mock</div></div>
      </div>
      <button class="btn small ghost" data-action="home">← Back to desk</button>
    </header>

    <main class="center-stage">
      <section class="slip verify-card">
        ${isEtea ? "" : `<div class="book-band ${bookColour}" aria-hidden="true"></div>`}
        <div class="kicker" style="font-family:var(--mono);font-size:12px;letter-spacing:2.5px;font-weight:700;color:${isEtea ? "var(--etea)" : "var(--nts)"}">
          ${isEtea ? "WELCOME TO THE CBT TERMINAL" : "QUESTION BOOK · DO NOT OPEN UNTIL TOLD"}
        </div>
        <h1>${esc(bp.title)}</h1>
        <p class="sub">${esc(bp.route)} · Demo paper: 20 MCQs in ${bp.demoMinutes} minutes, in real pattern proportions.</p>

        <div class="field">
          <label for="cand-name">CANDIDATE NAME</label>
          <input id="cand-name" type="text" value="Saud" autocomplete="name" />
        </div>

        <table class="candidate-table">
          <tr><td>ROLL NUMBER</td><td style="font-family:var(--mono)">${roll}</td></tr>
          <tr><td>TEST</td><td>${esc(bp.title)}</td></tr>
          ${isEtea
            ? `<tr><td>ROUTE</td><td>${esc(bp.route)}</td></tr>`
            : `<tr><td>QUESTION BOOK COLOUR</td><td style="text-transform:capitalize">${bookColour}</td></tr>
               <tr><td>QUESTION BOOK NUMBER</td><td style="font-family:var(--mono)">${bookNumber}</td></tr>`}
          <tr><td>DEMO PAPER</td><td>20 MCQs · ${bp.demoMinutes} minutes · 1 mark each</td></tr>
          <tr><td>NEGATIVE MARKING</td><td>${esc(bp.negativeMarking)}</td></tr>
        </table>

        <div class="rules">
          <h3>${isEtea ? "Test instructions" : "Instructions for candidates"}</h3>
          <ul>
            ${isEtea
              ? `<li>One question appears at a time. Use <b>Save &amp; Next</b> to answer, <b>Skip</b> to leave a question for later — skipped questions wait in the tray on the right.</li>
                 <li>You may return to any question from the palette and change your answer before submitting.</li>`
              : `<li>Confirm your question-book colour above — in the real hall you bubble this colour on the answer sheet, and a wrong colour means wrong evaluation.</li>
                 <li>Fill one bubble per question. Use the OMR sheet view to scan your whole answer sheet before submitting.</li>`}
            <li>The paper opens in fullscreen. Leaving fullscreen, switching tabs or minimising is recorded as an integrity strike; ${MAX_STRIKES} strikes auto-submit the paper.</li>
            <li>The clock is controlled by the system and keeps running if you refresh or disconnect. Your answers save the moment you choose them.</li>
            <li>Copying, pasting and right-click are disabled in protected mode. Your name and roll number are watermarked on the paper.</li>
            <li>Keyboard: <b>A–D</b> answer · <b>← →</b> move · <b>S</b> skip · <b>M</b> mark for review.</li>
          </ul>
        </div>

        <label class="agree">
          <input type="checkbox" id="agree" />
          <span>I have read the instructions${isEtea ? "" : ` and my question book is <b style="text-transform:capitalize">${bookColour}</b>, number <b style="font-family:var(--mono)">${bookNumber}</b>`}. Start the paper.</span>
        </label>

        <button class="btn ${bp.accent}" id="begin-btn" data-action="begin" disabled style="width:100%;padding:15px;font-size:16.5px">
          Begin test
        </button>
      </section>
    </main>
  </div>`;
  window.scrollTo(0, 0);
  document.getElementById("agree").addEventListener("change", (e) => {
    document.getElementById("begin-btn").disabled = !e.target.checked;
  });
}

function beginCountdown() {
  const name = document.getElementById("cand-name")?.value.trim() || "Candidate";
  pending.candidate = { name, roll: pending.roll };
  // Fullscreen must be requested from the click gesture.
  document.documentElement.requestFullscreen?.().catch(() => {});
  let n = 3;
  const draw = () => {
    app.innerHTML = `<div class="countdown">
      <p>${esc(BLUEPRINTS[pending.examId].title)} · ${esc(name)} · ${esc(pending.roll)}</p>
      <div class="num">${n}</div>
      <p>Your paper is opening. Good luck.</p>
    </div>`;
  };
  draw();
  const iv = setInterval(() => {
    n -= 1;
    if (n <= 0) {
      clearInterval(iv);
      startAttempt(pending.examId, "protected", { candidate: pending.candidate, bookColour: pending.bookColour, bookNumber: pending.bookNumber });
    } else draw();
  }, 800);
}

/* ---------------- attempt engine ---------------- */

function buildQuestions(examId, mode, topic) {
  let qs = QUESTIONS[examId];
  if (topic) {
    const filtered = qs.filter((q) => q.section === topic);
    if (filtered.length) qs = filtered;
  }
  if (mode === "protected") {
    // Shuffle within each section; section order stays as in the real paper.
    const bySection = sectionsOf(qs).map((s) => shuffle(qs.filter((q) => q.section === s)));
    qs = bySection.flat();
  }
  return qs;
}

function startAttempt(examId, mode, opts = {}) {
  const bp = BLUEPRINTS[examId];
  const questions = opts.questions || buildQuestions(examId, mode, opts.topic);
  const now = Date.now();
  state = {
    examId,
    mode,
    topic: opts.topic || null,
    candidate: opts.candidate || { name: "Saud", roll: `${bp.exam}-PRACTICE` },
    bookColour: opts.bookColour || null,
    bookNumber: opts.bookNumber || null,
    questions,
    answers: new Map(),
    skipped: new Set(),
    marked: new Set(),
    current: 0,
    startedAt: now,
    deadline: mode === "protected" ? now + bp.demoMinutes * 60 * 1000 : null,
    strikes: 0,
    integrity: [],
    rough: "",
    submitted: false,
    autoSubmitted: false,
  };
  strikeMessage = "";
  showSubmitReview = false;
  showRough = false;
  omrView = false;
  saveAttempt();
  renderExam();
  startTimer();
}

function resumeSaved() {
  const saved = loadSaved();
  if (!saved) return renderHome();
  const all = QUESTIONS[saved.examId];
  const questions = saved.questionIds.map((id) => all.find((q) => q.id === id)).filter(Boolean);
  state = {
    examId: saved.examId,
    mode: "protected",
    topic: null,
    candidate: saved.candidate,
    bookColour: saved.bookColour,
    bookNumber: saved.bookNumber,
    questions,
    answers: new Map(Object.entries(saved.answers).map(([k, v]) => [k, Number(v)])),
    skipped: new Set(saved.skipped),
    marked: new Set(saved.marked),
    current: Math.min(saved.current, questions.length - 1),
    startedAt: saved.startedAt,
    deadline: saved.deadline,
    strikes: saved.strikes || 0,
    integrity: saved.integrity || [],
    rough: saved.rough || "",
    submitted: false,
    autoSubmitted: false,
  };
  document.documentElement.requestFullscreen?.().catch(() => {});
  if (Date.now() >= state.deadline) {
    submitAttempt(true);
    return;
  }
  renderExam();
  startTimer();
}

function startTimer() {
  stopTimer();
  if (!state || state.mode !== "protected") return;
  timerId = setInterval(() => {
    if (!state || state.submitted) return stopTimer();
    const remaining = state.deadline - Date.now();
    const digits = document.getElementById("timer-digits");
    const ring = document.getElementById("timer-ring");
    const box = document.getElementById("timer-box");
    if (digits) digits.textContent = fmtTime(remaining);
    if (ring) {
      const total = BLUEPRINTS[state.examId].demoMinutes * 60 * 1000;
      const frac = Math.max(0, Math.min(1, remaining / total));
      ring.style.strokeDashoffset = String(113 * (1 - frac));
    }
    if (box) {
      box.classList.toggle("warn", remaining < 10 * 60 * 1000 && remaining >= 2 * 60 * 1000);
      box.classList.toggle("danger", remaining < 2 * 60 * 1000);
    }
    if (remaining <= 0) submitAttempt(true);
  }, 250);
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

function counts() {
  const answered = state.answers.size;
  const skipped = [...state.skipped].filter((id) => !state.answers.has(id)).length;
  return { answered, skipped, unseen: state.questions.length - answered - skipped };
}

function logIntegrity(type) {
  if (!state || state.mode !== "protected" || state.submitted) return;
  state.integrity.push({ type, at: new Date().toISOString() });
  saveAttempt();
}

let lastStrikeAt = 0;
function strike(type, label) {
  if (!state || state.mode !== "protected" || state.submitted) return;
  // One departure often fires blur + visibility + fullscreen together; count it once.
  if (Date.now() - lastStrikeAt < 2500) { logIntegrity(type); return; }
  lastStrikeAt = Date.now();
  state.strikes += 1;
  logIntegrity(type);
  if (state.strikes >= MAX_STRIKES) {
    strikeMessage = "";
    submitAttempt(true, `Auto-submitted: ${MAX_STRIKES} integrity strikes recorded.`);
    return;
  }
  strikeMessage = `${label} recorded — strike ${state.strikes} of ${MAX_STRIKES}. The clock kept running.`;
  renderExam();
}

/* ---------------- exam screen ---------------- */

function paletteHtml() {
  return state.questions.map((q, i) => {
    const cls = [
      state.answers.has(q.id) ? "answered" : "",
      state.skipped.has(q.id) && !state.answers.has(q.id) ? "skipped" : "",
      state.marked.has(q.id) ? "marked" : "",
      i === state.current ? "current" : "",
    ].join(" ");
    return `<button class="${cls}" data-action="goto" data-index="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`;
  }).join("");
}

function railHtml() {
  const sections = sectionsOf(state.questions);
  const currentSection = state.questions[state.current]?.section;
  return sections.map((s) => {
    const qs = state.questions.filter((q) => q.section === s);
    const done = qs.filter((q) => state.answers.has(q.id)).length;
    const firstIndex = state.questions.findIndex((q) => q.section === s);
    return `<button class="rail-section ${s === currentSection ? "current" : ""}" data-action="goto" data-index="${firstIndex}">
      <span class="name">${esc(s)}</span>
      <span class="frac">${done} / ${qs.length} answered</span>
      <span class="rail-bar"><i style="width:${qs.length ? (done / qs.length) * 100 : 0}%"></i></span>
    </button>`;
  }).join("");
}

function questionHtml() {
  const q = state.questions[state.current];
  const chosen = state.answers.get(q.id);
  const practice = state.mode === "practice";
  const showExplain = practice && chosen !== undefined;
  return `<section class="question-sheet" aria-label="Question ${state.current + 1}">
    ${state.mode === "protected" ? `<div class="watermark" aria-hidden="true">${esc(state.candidate.name)} · ${esc(state.candidate.roll)}</div>` : ""}
    <div class="q-meta">
      <span class="qno">Q${state.current + 1} / ${state.questions.length}</span>
      <span>${esc(q.section).toUpperCase()}</span>
      <span>·</span><span>${esc(q.topic)}</span>
      ${state.marked.has(q.id) ? `<span style="color:var(--amber);font-weight:700">MARKED FOR REVIEW</span>` : ""}
    </div>
    <p class="q-stem">${esc(q.stem)}</p>
    <div class="options" role="radiogroup" aria-label="Options">
      ${q.options.map((opt, i) => {
        let cls = "";
        if (showExplain && i === q.answer) cls = "correct";
        else if (showExplain && i === chosen) cls = "wrong";
        else if (i === chosen) cls = "selected";
        return `<button class="option ${cls}" data-action="answer" data-option="${i}" role="radio" aria-checked="${i === chosen}">
          <span class="bubble ${i === chosen || (showExplain && i === q.answer) ? "filled" : ""}">${LETTERS[i]}</span>
          <span>${esc(opt)}</span>
          <span class="key-hint">${LETTERS[i]}</span>
        </button>`;
      }).join("")}
    </div>
    ${showExplain ? `<div class="explain ${chosen === q.answer ? "" : "bad"}">
      <b>${chosen === q.answer ? "Correct." : `Not quite — the answer is ${LETTERS[q.answer]}.`}</b>
      ${esc(q.explain)}
    </div>` : ""}
  </section>`;
}

function omrHtml() {
  return `<section class="omr-sheet" aria-label="OMR answer sheet">
    <div class="omr-head">
      <h3>Answer Sheet</h3>
      <span>${esc(state.candidate.name).toUpperCase()} · ${esc(state.candidate.roll)}${state.bookColour ? ` · BOOK: ${esc(state.bookColour).toUpperCase()} ${esc(state.bookNumber)}` : ""}</span>
    </div>
    <div class="omr-grid">
      ${state.questions.map((q, i) => `
        <div class="omr-row">
          <span class="n">${i + 1}</span>
          ${LETTERS.map((L, oi) => `<button class="${state.answers.get(q.id) === oi ? "filled" : ""}"
            data-action="omr-answer" data-index="${i}" data-option="${oi}"
            aria-label="Question ${i + 1} option ${L}">${L}</button>`).join("")}
        </div>`).join("")}
    </div>
    <p style="color:var(--ink-soft);font-size:13.5px;margin:18px 0 0">
      Scan the sheet the way you would in the hall: every row should carry exactly one filled bubble.
    </p>
  </section>`;
}

function submitReviewHtml() {
  if (!showSubmitReview) return "";
  const c = counts();
  const skippedIdx = state.questions
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => !state.answers.has(q.id));
  return `<div class="overlay" role="dialog" aria-modal="true" aria-label="Review before submitting">
    <section class="slip review-sheet">
      <h2>Review your sheet</h2>
      <p class="sub">${state.mode === "protected" && state.deadline ? `Time remaining ${fmtTime(state.deadline - Date.now())}. ` : ""}Once submitted, answers cannot be changed.</p>
      <div class="review-counts">
        <div><b>${c.answered}</b><span>ANSWERED</span></div>
        <div><b>${c.skipped}</b><span>SKIPPED</span></div>
        <div><b>${c.unseen}</b><span>UNSEEN</span></div>
      </div>
      ${skippedIdx.length ? `<p style="margin:0;font-weight:650">Unanswered questions — tap to go back:</p>
        <div class="skipped-cells">${skippedIdx.map(({ i }) => `<button data-action="goto" data-index="${i}">${i + 1}</button>`).join("")}</div>` : `<p>Every question is answered.</p>`}
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" data-action="close-submit">Keep working</button>
        <button class="btn primary" data-action="confirm-submit" style="flex:1">Submit paper</button>
      </div>
    </section>
  </div>`;
}

function renderExam() {
  const bp = BLUEPRINTS[state.examId];
  const c = counts();
  const remaining = state.deadline ? state.deadline - Date.now() : null;
  const isLast = state.current === state.questions.length - 1;

  app.innerHTML = `<div class="exam-shell">
    <div class="candidate-strip">
      <div class="who">
        <b>${esc(state.candidate.name)}</b>
        <span>${esc(state.candidate.roll)} · ${bp.exam} ${state.mode === "protected" ? "PROTECTED MOCK" : "PRACTICE"}${state.bookColour ? ` · BOOK ${esc(state.bookColour).toUpperCase()} ${esc(state.bookNumber)}` : ""}</span>
      </div>
      <div class="strip-spacer"></div>
      ${state.mode === "protected"
        ? `<span class="saved-note">ANSWERS SAVED ✓</span>
           <div class="timer" id="timer-box">
             <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
               <circle cx="21" cy="21" r="18" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4"/>
               <circle id="timer-ring" cx="21" cy="21" r="18" fill="none" stroke="#fff" stroke-width="4"
                 stroke-linecap="round" stroke-dasharray="113" stroke-dashoffset="0"/>
             </svg>
             <span class="digits" id="timer-digits">${fmtTime(remaining)}</span>
           </div>`
        : `<span class="saved-note">PRACTICE · EXPLANATIONS ON</span>`}
      <button class="btn small" data-action="open-submit" style="background:#fff">Submit</button>
    </div>

    ${strikeMessage ? `<div class="strike-banner" role="alert">
      <span>${esc(strikeMessage)}</span>
      <button class="btn small" data-action="dismiss-strike">Understood</button>
    </div>` : ""}

    <div class="exam-grid">
      <aside class="rail">
        <h3>SECTIONS</h3>
        ${railHtml()}
        <button class="btn small ghost rough-btn" data-action="toggle-rough">${showRough ? "Hide rough sheet" : "Rough sheet"}</button>
        ${showRough ? `<div class="rough-sheet">
          <textarea id="rough-text" placeholder="Rough work — not marked, not submitted.">${esc(state.rough)}</textarea>
          <p>Like the rough sheet at the end of the real paper.</p>
        </div>` : ""}
        ${state.mode === "practice" ? `<button class="btn small ghost rough-btn" data-action="home">Leave practice</button>` : ""}
      </aside>

      ${omrView ? omrHtml() : questionHtml()}

      <aside class="palette-box">
        <h3>${bp.personality === "cbt" ? "QUESTION TRAY" : "ANSWER PALETTE"}</h3>
        <div class="palette">${paletteHtml()}</div>
        <div class="palette-legend">
          <span><i class="legend-dot f"></i> Answered</span>
          <span><i class="legend-dot s"></i> Skipped — return to these</span>
          <span><i class="legend-dot"></i> Not seen yet</span>
        </div>
        <div class="palette-counts">
          <div><span>ANSWERED</span><b>${c.answered}</b></div>
          <div><span>SKIPPED</span><b>${c.skipped}</b></div>
          <div><span>UNSEEN</span><b>${c.unseen}</b></div>
        </div>
      </aside>
    </div>

    <div class="exam-actions">
      <button class="btn" data-action="prev" ${state.current === 0 ? "disabled" : ""}>← Previous</button>
      <button class="btn ghost" data-action="skip">Skip</button>
      <button class="btn ghost" data-action="mark">${state.marked.has(state.questions[state.current].id) ? "Unmark" : "Mark for review"}</button>
      ${bp.personality === "omr" ? `<span class="view-toggle" role="group" aria-label="View">
        <button class="${omrView ? "" : "on"}" data-action="view-question">Question</button>
        <button class="${omrView ? "on" : ""}" data-action="view-omr">OMR sheet</button>
      </span>` : ""}
      <span class="spacer"></span>
      ${isLast
        ? `<button class="btn primary" data-action="open-submit">Review &amp; submit</button>`
        : `<button class="btn primary" data-action="save-next">Save &amp; Next →</button>`}
    </div>
  </div>
  ${submitReviewHtml()}`;

  const rough = document.getElementById("rough-text");
  if (rough) {
    rough.addEventListener("input", () => { state.rough = rough.value; saveAttempt(); });
  }
}

function gotoQuestion(index) {
  state.current = Math.max(0, Math.min(state.questions.length - 1, index));
  showSubmitReview = false;
  omrView = false;
  saveAttempt();
  renderExam();
}

function answerCurrent(option) {
  const q = state.questions[state.current];
  state.answers.set(q.id, option);
  state.skipped.delete(q.id);
  saveAttempt();
  renderExam();
}

function saveAndNext() {
  const q = state.questions[state.current];
  if (!state.answers.has(q.id)) state.skipped.add(q.id);
  if (state.current < state.questions.length - 1) state.current += 1;
  saveAttempt();
  renderExam();
}

/* ---------------- result ---------------- */

function submitAttempt(auto = false, note = "") {
  if (!state || state.submitted) return;
  state.submitted = true;
  state.autoSubmitted = auto;
  state.submitNote = note || (auto ? "Time expired — paper submitted automatically." : "");
  state.finishedAt = Date.now();
  stopTimer();
  clearSaved();
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  renderResult();
}

function renderResult() {
  const bp = BLUEPRINTS[state.examId];
  const total = state.questions.length;
  let correct = 0, wrong = 0, skipped = 0;
  for (const q of state.questions) {
    const a = state.answers.get(q.id);
    if (a === undefined) skipped += 1;
    else if (a === q.answer) correct += 1;
    else wrong += 1;
  }
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const minutesUsed = Math.max(1, Math.round((state.finishedAt - state.startedAt) / 60000));
  const sections = sectionsOf(state.questions).map((s) => {
    const qs = state.questions.filter((q) => q.section === s);
    const ok = qs.filter((q) => state.answers.get(q.id) === q.answer).length;
    return { s, ok, n: qs.length };
  });
  const integritySummary = state.integrity.length
    ? `${state.integrity.length} integrity event(s) recorded · ${state.strikes} strike(s).`
    : "No integrity events recorded. Clean paper.";

  app.innerHTML = `<div class="wrap">
    <header class="topbar">
      <div class="brand">
        <div class="brand-bubbles" aria-hidden="true"><span class="filled"></span><span></span><span></span><span class="filled"></span></div>
        <div><div class="brand-name">ExamDesk</div><div class="brand-sub">Result card</div></div>
      </div>
      <button class="btn small ghost" data-action="home">← Back to desk</button>
    </header>

    <main class="center-stage" style="max-width:820px">
      <section class="slip result-card">
        <div class="result-top">
          <div class="score-bubble" aria-label="Score ${correct} out of ${total}">
            <i style="height:${pct}%"></i>
            <div class="score-text"><b>${correct}/${total}</b><span>MARKS OBTAINED</span></div>
          </div>
          <div>
            <h1>${state.mode === "protected" ? "Result submitted successfully" : "Practice complete"}</h1>
            <p>${esc(state.candidate.name)} · ${esc(state.candidate.roll)} · ${esc(bp.title)}<br/>
            ${pct}% · finished in about ${minutesUsed} minute${minutesUsed === 1 ? "" : "s"}${state.submitNote ? `<br/><b>${esc(state.submitNote)}</b>` : ""}</p>
          </div>
        </div>

        <div class="result-stats">
          <div><b>${correct}</b><span>Correct</span></div>
          <div><b>${wrong}</b><span>Wrong</span></div>
          <div><b>${skipped}</b><span>Skipped / unseen</span></div>
          <div><b>${state.answers.size}</b><span>Attempted</span></div>
        </div>

        <div class="subject-split">
          ${sections.map(({ s, ok, n }) => `
            <div class="row">
              <span>${esc(s)}</span>
              <span class="bar"><i style="width:${n ? (ok / n) * 100 : 0}%"></i></span>
              <span class="val">${ok} / ${n}</span>
            </div>`).join("")}
        </div>

        ${state.mode === "protected" ? `<div class="integrity-note">INTEGRITY · ${esc(integritySummary)}</div>` : ""}

        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn ${bp.accent}" data-action="review-clinic" ${wrong + skipped === 0 ? "disabled" : ""}>
            Repair ${wrong + skipped} missed question${wrong + skipped === 1 ? "" : "s"}
          </button>
          <button class="btn" data-action="retry">Sit this paper again</button>
          <button class="btn ghost" data-action="home">Back to desk</button>
        </div>
      </section>

      <div class="section-head"><h2>Answer review</h2><p>Every question, with the reason.</p></div>
      <div class="review-list">
        ${state.questions.map((q, i) => {
          const a = state.answers.get(q.id);
          const verdict = a === undefined
            ? `<span class="verdict skip">SKIPPED</span>`
            : a === q.answer
              ? `<span class="verdict ok">CORRECT</span>`
              : `<span class="verdict bad">WRONG · YOU CHOSE ${LETTERS[a]}</span>`;
          return `<article class="review-item">
            <div class="q-meta"><span class="qno">Q${i + 1}</span><span>${esc(q.section).toUpperCase()}</span><span>·</span><span>${esc(q.topic)}</span>${verdict}</div>
            <p class="q-stem">${esc(q.stem)}</p>
            <div class="options">
              ${q.options.map((opt, oi) => `
                <div class="option ${oi === q.answer ? "correct" : oi === a ? "wrong" : ""}" style="cursor:default">
                  <span class="bubble ${oi === q.answer || oi === a ? "filled" : ""}">${LETTERS[oi]}</span>
                  <span>${esc(opt)}</span>
                </div>`).join("")}
            </div>
            <div class="explain ${a === q.answer ? "" : "bad"}"><b>Why ${LETTERS[q.answer]}?</b>${esc(q.explain)}</div>
          </article>`;
        }).join("")}
      </div>
    </main>
  </div>`;
  window.scrollTo(0, 0);
}

/* ---------------- global events ---------------- */

app.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const { action, exam, mode, topic, index, option } = el.dataset;
  switch (action) {
    case "home": renderHome(); break;
    case "start-verify": renderVerify(exam, mode || "protected"); break;
    case "start-practice": startAttempt(exam, "practice"); break;
    case "start-topic": startAttempt(exam, "practice", { topic }); break;
    case "begin": beginCountdown(); break;
    case "resume": resumeSaved(); break;
    case "discard-saved": clearSaved(); renderHome(); break;
    case "answer": answerCurrent(Number(option)); break;
    case "omr-answer": {
      const q = state.questions[Number(index)];
      state.answers.set(q.id, Number(option));
      state.skipped.delete(q.id);
      saveAttempt();
      renderExam();
      break;
    }
    case "goto": gotoQuestion(Number(index)); break;
    case "prev": gotoQuestion(state.current - 1); break;
    case "save-next": saveAndNext(); break;
    case "skip": {
      const q = state.questions[state.current];
      if (!state.answers.has(q.id)) state.skipped.add(q.id);
      if (state.current < state.questions.length - 1) state.current += 1;
      saveAttempt();
      renderExam();
      break;
    }
    case "mark": {
      const q = state.questions[state.current];
      state.marked.has(q.id) ? state.marked.delete(q.id) : state.marked.add(q.id);
      saveAttempt();
      renderExam();
      break;
    }
    case "toggle-rough": showRough = !showRough; renderExam(); break;
    case "view-question": omrView = false; renderExam(); break;
    case "view-omr": omrView = true; renderExam(); break;
    case "open-submit": showSubmitReview = true; renderExam(); break;
    case "close-submit": showSubmitReview = false; renderExam(); break;
    case "confirm-submit": showSubmitReview = false; submitAttempt(false); break;
    case "dismiss-strike": strikeMessage = ""; renderExam(); break;
    case "retry": {
      const { examId, mode: m } = state;
      if (m === "protected") renderVerify(examId, "protected");
      else startAttempt(examId, "practice", { topic: state.topic });
      break;
    }
    case "review-clinic": {
      const missed = state.questions.filter((q) => state.answers.get(q.id) !== q.answer);
      startAttempt(state.examId, "practice", { questions: missed });
      break;
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (!state || state.submitted) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  const key = e.key.toLowerCase();
  if (["a", "b", "c", "d"].includes(key)) answerCurrent(LETTERS.indexOf(key.toUpperCase()));
  else if (["1", "2", "3", "4"].includes(key)) answerCurrent(Number(key) - 1);
  else if (e.key === "ArrowRight") saveAndNext();
  else if (e.key === "ArrowLeft") gotoQuestion(state.current - 1);
  else if (key === "s") app.querySelector('[data-action="skip"]')?.click();
  else if (key === "m") app.querySelector('[data-action="mark"]')?.click();
});

/* Protected-mode integrity listeners. These are deterrents + evidence,
   not a claim of total lockdown — see docs/architecture.md. */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) strike("tab-hidden", "Leaving the test tab");
});
window.addEventListener("blur", () => {
  // Ignore blur caused by the submit-review overlay interactions.
  if (showSubmitReview) return;
  strike("window-blur", "Leaving the test window");
});
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && state?.mode === "protected" && !state.submitted) {
    strike("fullscreen-exit", "Exiting fullscreen");
  }
});
for (const evt of ["copy", "cut", "paste", "contextmenu"]) {
  document.addEventListener(evt, (e) => {
    if (state?.mode === "protected" && !state.submitted) {
      e.preventDefault();
      logIntegrity(`${evt}-blocked`);
    }
  });
}

renderHome();
