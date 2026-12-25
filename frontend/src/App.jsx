import React, { useCallback, useEffect, useRef, useState } from "react";
import Home from "./components/Home.jsx";
import Verify, { MAX_STRIKES } from "./components/Verify.jsx";
import PracticeSetup from "./components/PracticeSetup.jsx";
import Exam, { LETTERS } from "./components/Exam.jsx";
import Result from "./components/Result.jsx";
import ContentPage from "./components/ContentPage.jsx";
import { PAGES } from "./content/pages.js";
import { BLUEPRINTS, QUESTIONS, PAST_PAPERS, TOPICS } from "./data/fallback.js";
import * as api from "./api.js";
import { advanceTarget, canSubmit, remainingCount } from "./examLogic.js";

const SAVE_KEY = "examdesk-attempt-v2";
const FALLBACK_SECTION_COUNTS = Object.fromEntries(
  Object.entries(QUESTIONS).map(([examId, qs]) => [
    examId,
    Object.fromEntries(
      BLUEPRINTS[examId].fullPattern.map(({ section }) => [
        section,
        qs.filter((q) => q.section === section).length,
      ])
    ),
  ])
);
const FALLBACK_CATALOG = {
  blueprints: BLUEPRINTS, pastPapers: PAST_PAPERS, topics: TOPICS,
  sectionCounts: FALLBACK_SECTION_COUNTS,
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildLocalQuestions(examId, mode, topic, questionIds, sections, questionCount) {
  let qs = QUESTIONS[examId];
  if (mode === "protected") {
    // Protected papers always serve the full demo paper, whatever practice
    // filters were requested — same rule the Python API applies.
    const order = BLUEPRINTS[examId].fullPattern.map(({ section }) => section);
    return order.flatMap((section) => shuffle(qs.filter((q) => q.section === section)));
  }
  if (questionIds?.length) {
    qs = questionIds.map((id) => qs.find((q) => q.id === id)).filter(Boolean);
  }
  const requested = sections?.length ? sections : topic ? [topic] : null;
  if (requested) {
    const order = BLUEPRINTS[examId].fullPattern.map(({ section }) => section);
    const wanted = order.filter((section) => requested.includes(section));
    qs = wanted.flatMap((section) => qs.filter((q) => q.section === section));
  }
  if (questionCount) qs = qs.slice(0, questionCount);
  return qs;
}

function localScore(attempt) {
  const bank = Object.fromEntries(QUESTIONS[attempt.examId].map((q) => [q.id, q]));
  let correct = 0, wrong = 0, skipped = 0;
  const sections = {};
  const review = attempt.questions.map((q) => {
    const full = bank[q.id] || q;
    const chosen = attempt.answers[q.id] ?? null;
    let verdict = "skipped";
    if (chosen === null) skipped += 1;
    else if (chosen === full.answer) { correct += 1; verdict = "correct"; }
    else { wrong += 1; verdict = "wrong"; }
    const bucket = (sections[q.section] ||= { section: q.section, correct: 0, total: 0 });
    bucket.total += 1;
    if (verdict === "correct") bucket.correct += 1;
    return { ...full, chosen, verdict };
  });
  const total = attempt.questions.length;
  return {
    total, correct, wrong, skipped,
    attempted: Object.keys(attempt.answers).length,
    percent: total ? Math.round((correct * 100) / total) : 0,
    sections: Object.values(sections),
    strikes: attempt.strikes,
    integrity_events: attempt.integrityCount,
    review,
  };
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function routeFromHash() {
  const slug = window.location.hash.replace(/^#\/?/, "").split("/")[0];
  return PAGES[slug] ? slug : "home";
}

export default function App() {
  const [catalog, setCatalog] = useState(FALLBACK_CATALOG);
  const [apiOnline, setApiOnline] = useState(false);
  const [screen, setScreen] = useState("home"); // home | verify | practice-setup | countdown | exam | result
  const [route, setRoute] = useState(routeFromHash); // home | about | contact | privacy | terms | disclaimer | cookies
  const [verifyExam, setVerifyExam] = useState(null);
  const [practiceSetup, setPracticeSetup] = useState(null); // { examId, initialSection }
  const [pending, setPending] = useState(null);
  const [count, setCount] = useState(3);
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);
  const [strikeMessage, setStrikeMessage] = useState("");
  const [shielded, setShielded] = useState(false);
  const [fullscreenState, setFullscreenState] = useState("unknown"); // unknown | in | out | denied
  const [now, setNow] = useState(Date.now());
  const [saved, setSaved] = useState(loadSaved);

  const attemptRef = useRef(null);
  attemptRef.current = attempt;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const lastStrikeAt = useRef(0);
  const submitting = useRef(false);
  const everFullscreen = useRef(false);
  const shieldTimer = useRef(null);

  useEffect(() => {
    api.fetchCatalog()
      .then((data) => { setCatalog(data); setApiOnline(true); })
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    const onHash = () => {
      setRoute(routeFromHash());
      setScreen((current) => (current === "home" ? current : "home"));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const persist = useCallback((a) => {
    if (!a || a.mode !== "protected" || a.submitted) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        attemptId: a.attemptId, examId: a.examId, candidate: a.candidate,
        bookColour: a.bookColour, bookNumber: a.bookNumber,
        questionIds: a.questions.map((q) => q.id), answers: a.answers,
        skipped: a.skipped, marked: a.marked, current: a.current,
        deadline: a.deadline, startedAt: a.startedAt, strikes: a.strikes,
        integrityCount: a.integrityCount, rough: a.rough,
        revisiting: !!a.revisiting, notice: a.notice || "",
      }));
    } catch { /* storage unavailable */ }
  }, []);

  const updateAttempt = useCallback((patch) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const next = typeof patch === "function" ? patch(prev) : { ...prev, ...patch };
      persist(next);
      return next;
    });
  }, [persist]);

  const startAttempt = useCallback(async ({ examId, mode, topic = null, sections = null, questionCount = null, questionIds = null, candidate, bookColour, bookNumber }) => {
    const bp = catalog.blueprints[examId];
    const base = {
      examId, mode, topic, sections, questionCount, candidate, bookColour, bookNumber,
      skipped: [], marked: [], current: 0, strikes: 0, integrityCount: 0,
      rough: "", submitted: false, submitNote: "", finishedAt: null,
      revisiting: false, notice: "",
    };
    let next = null;
    try {
      const created = await api.createAttempt({
        exam_id: examId, mode, topic, sections, question_count: questionCount,
        candidate_name: candidate.name,
        roll: candidate.roll, book_colour: bookColour, book_number: bookNumber,
        question_ids: questionIds,
      });
      setApiOnline(true);
      next = { ...base, ...created, candidate: created.candidate, answers: created.answers || {} };
    } catch {
      setApiOnline(false);
      const startedAt = Date.now();
      next = {
        ...base, attemptId: null,
        questions: buildLocalQuestions(examId, mode, topic, questionIds, sections, questionCount),
        answers: {}, startedAt,
        deadline: mode === "protected" ? startedAt + bp.demoMinutes * 60 * 1000 : null,
      };
    }
    submitting.current = false;
    setStrikeMessage("");
    setResult(null);
    setAttempt(next);
    persist(next);
    setScreen("exam");
    window.scrollTo(0, 0);
  }, [catalog, persist]);

  const submit = useCallback(async (auto = false, note = "") => {
    const a = attemptRef.current;
    if (!a || a.submitted || submitting.current) return;
    // Manual submit is gated: a protected paper can only be submitted once
    // every question is answered. Auto-submit (time / strikes) bypasses.
    if (!auto && !canSubmit(a.questions, a.answers, a.mode)) {
      updateAttempt((p) => ({ ...p,
        notice: `Answer all questions to submit — ${remainingCount(p.questions, p.answers)} remaining.` }));
      return;
    }
    submitting.current = true;
    setShielded(false);
    const finished = {
      ...a, submitted: true, finishedAt: Date.now(),
      submitNote: note || (auto ? "Time expired — paper submitted automatically." : ""),
    };
    let scored = null;
    if (a.attemptId) {
      try {
        scored = await api.submitAttempt(a.attemptId);
        setApiOnline(true);
      } catch { setApiOnline(false); }
    }
    if (!scored) scored = localScore(finished);
    try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
    setSaved(null);
    setAttempt(finished);
    setResult(scored);
    setScreen("result");
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    window.scrollTo(0, 0);
  }, [updateAttempt]);

  const strike = useCallback((type, label, customMessage = "") => {
    const a = attemptRef.current;
    if (!a || a.mode !== "protected" || a.submitted || screenRef.current !== "exam") return;
    if (a.attemptId) api.recordIntegrity(a.attemptId, type).catch(() => {});
    if (Date.now() - lastStrikeAt.current < 2500) {
      updateAttempt((p) => ({ ...p, integrityCount: p.integrityCount + 1 }));
      return;
    }
    lastStrikeAt.current = Date.now();
    const strikes = a.strikes + 1;
    updateAttempt((p) => ({ ...p, strikes, integrityCount: p.integrityCount + 1 }));
    if (strikes >= MAX_STRIKES) {
      setStrikeMessage("");
      // Let the strike land in state before scoring reads it.
      setTimeout(() => submit(true, `Auto-submitted: ${MAX_STRIKES} integrity strikes recorded.`), 50);
    } else {
      setStrikeMessage(customMessage
        ? `${customMessage} Strike ${strikes} of ${MAX_STRIKES}. The clock kept running.`
        : `${label} recorded — strike ${strikes} of ${MAX_STRIKES}. The clock kept running.`);
    }
  }, [submit, updateAttempt]);

  // Protected-mode integrity listeners: deterrence + evidence, not total lockdown.
  useEffect(() => {
    const shieldBriefly = () => {
      setShielded(true);
      clearTimeout(shieldTimer.current);
      shieldTimer.current = setTimeout(() => setShielded(false), 3000);
    };
    const onVisibility = () => {
      if (document.hidden) { shieldBriefly(); strike("tab-hidden", "Leaving the test tab"); }
    };
    const onBlur = () => strike("window-blur", "Leaving the test window");
    const onFullscreen = () => {
      const a = attemptRef.current;
      if (document.fullscreenElement) {
        everFullscreen.current = true;
        setFullscreenState("in");
        return;
      }
      if (a?.mode === "protected" && !a.submitted && screenRef.current === "exam") {
        // Only strike if we had actually entered fullscreen; a browser that
        // denied the initial request gets the prompt without a strike.
        if (everFullscreen.current) {
          setFullscreenState("out");
          strike("fullscreen-exit", "Exiting fullscreen",
            "You left fullscreen — that is not allowed in protected mode.");
        } else {
          setFullscreenState("denied");
        }
      }
    };
    const onScreenshotKey = (e) => {
      const a = attemptRef.current;
      if (a?.mode !== "protected" || a.submitted || screenRef.current !== "exam") return;
      const key = (e.key || "").toLowerCase();
      const screenshotCombo =
        e.key === "PrintScreen" ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ["s", "3", "4", "5"].includes(key));
      if (!screenshotCombo) return;
      e.preventDefault();
      shieldBriefly();
      strike("screenshot-attempt", "Screenshot attempt",
        "Screenshots are prohibited in protected mode.");
    };
    const blockers = ["copy", "cut", "paste", "contextmenu"].map((evt) => {
      const handler = (e) => {
        const a = attemptRef.current;
        if (a?.mode === "protected" && !a.submitted && screenRef.current === "exam") {
          e.preventDefault();
          if (a.attemptId) api.recordIntegrity(a.attemptId, `${evt}-blocked`).catch(() => {});
          updateAttempt((p) => ({ ...p, integrityCount: p.integrityCount + 1 }));
        }
      };
      document.addEventListener(evt, handler);
      return [evt, handler];
    });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("keydown", onScreenshotKey, true);
    document.addEventListener("keyup", onScreenshotKey, true);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("keydown", onScreenshotKey, true);
      document.removeEventListener("keyup", onScreenshotKey, true);
      blockers.forEach(([evt, handler]) => document.removeEventListener(evt, handler));
    };
  }, [strike, updateAttempt]);

  // Clock
  useEffect(() => {
    if (screen !== "exam" || attempt?.mode !== "protected") return;
    const id = setInterval(() => {
      setNow(Date.now());
      const a = attemptRef.current;
      if (a?.deadline && Date.now() >= a.deadline) submit(true);
    }, 250);
    return () => clearInterval(id);
  }, [screen, attempt?.mode, submit]);

  // Countdown into a protected paper
  useEffect(() => {
    if (screen !== "countdown" || !pending) return;
    setCount(3);
    let n = 3;
    const id = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(id);
        startAttempt({ examId: verifyExam, mode: "protected", ...pending });
      } else setCount(n);
    }, 800);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);

  const answer = useCallback((option, index = null) => {
    const a = attemptRef.current;
    if (!a || a.submitted) return;
    const q = a.questions[index ?? a.current];
    updateAttempt((p) => {
      const answers = { ...p.answers, [q.id]: option };
      const remaining = remainingCount(p.questions, answers);
      let notice = p.notice;
      let revisiting = p.revisiting;
      if (p.mode === "protected" && remaining === 0) {
        notice = "All questions answered — submit is now available.";
        revisiting = false;
      } else if (p.revisiting) {
        notice = `Now answering skipped questions — ${remaining} remaining.`;
      }
      return {
        ...p, answers, revisiting, notice,
        skipped: p.skipped.filter((id) => id !== q.id),
      };
    });
    if (a.attemptId) api.saveAnswer(a.attemptId, q.id, option).catch(() => setApiOnline(false));
  }, [updateAttempt]);

  const goto = useCallback((index) => {
    updateAttempt((p) => {
      const target = Math.max(0, Math.min(p.questions.length - 1, index));
      const revisiting = p.answers[p.questions[target].id] === undefined && p.revisiting;
      return { ...p, current: target, revisiting };
    });
  }, [updateAttempt]);

  // Save & Next and Skip share one advance rule: move forward normally, and
  // at the end (or while revisiting) walk the skipped/unanswered queue one
  // by one until every question has an answer.
  const advance = useCallback(() => {
    updateAttempt((p) => {
      const q = p.questions[p.current];
      const skipped = p.answers[q.id] === undefined && !p.skipped.includes(q.id)
        ? [...p.skipped, q.id] : p.skipped;
      const target = advanceTarget(p.questions, p.answers, p.current, p.revisiting);
      let notice = p.notice;
      if (target.complete) {
        notice = "All questions answered — submit is now available.";
      } else if (target.stuck) {
        notice = "This is the last unanswered question — answer it to unlock submit.";
      } else if (target.revisiting) {
        notice = `Now answering skipped questions — ${target.remaining} remaining.`;
      } else if (p.mode === "protected") {
        notice = "";
      }
      return { ...p, skipped, current: target.index, revisiting: target.revisiting, notice };
    });
  }, [updateAttempt]);

  const saveNext = advance;
  const skip = advance;

  const mark = useCallback(() => {
    const a = attemptRef.current;
    if (!a) return;
    const q = a.questions[a.current];
    updateAttempt((p) => ({
      ...p,
      marked: p.marked.includes(q.id) ? p.marked.filter((id) => id !== q.id) : [...p.marked, q.id],
    }));
  }, [updateAttempt]);

  // Keyboard answering
  useEffect(() => {
    const onKey = (e) => {
      const a = attemptRef.current;
      if (!a || a.submitted || screenRef.current !== "exam") return;
      if (a.mode === "protected" && !document.fullscreenElement && everFullscreen.current) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const key = e.key.toLowerCase();
      if (["a", "b", "c", "d"].includes(key)) answer(LETTERS.indexOf(key.toUpperCase()));
      else if (["1", "2", "3", "4"].includes(key)) answer(Number(key) - 1);
      else if (e.key === "ArrowRight") saveNext();
      else if (e.key === "ArrowLeft") goto(a.current - 1);
      else if (key === "s") skip();
      else if (key === "m") mark();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [answer, saveNext, goto, skip, mark]);

  const requestFullscreen = useCallback(() => {
    const el = document.documentElement;
    if (!el.requestFullscreen) { setFullscreenState("denied"); return; }
    el.requestFullscreen()
      .then(() => { everFullscreen.current = true; setFullscreenState("in"); })
      .catch(() => setFullscreenState(everFullscreen.current ? "out" : "denied"));
  }, []);

  const goHome = () => {
    setAttempt(null);
    setResult(null);
    setSaved(loadSaved());
    setScreen("home");
    setRoute("home");
    if (window.location.hash !== "#/") window.location.hash = "#/";
    window.scrollTo(0, 0);
  };

  // In-page sections live on the home page; from a content page we first
  // return home, then scroll once the section exists.
  const goSection = (id) => {
    setScreen("home");
    setRoute("home");
    if (window.location.hash !== "#/") window.location.hash = "#/";
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
    });
  };

  const resume = async () => {
    const s = loadSaved();
    if (!s) return goHome();
    requestFullscreen();
    let restored = {
      attemptId: s.attemptId, examId: s.examId, mode: "protected", topic: null,
      candidate: s.candidate, bookColour: s.bookColour, bookNumber: s.bookNumber,
      questions: s.questionIds.map((id) => QUESTIONS[s.examId].find((q) => q.id === id)).filter(Boolean),
      answers: s.answers || {}, skipped: s.skipped || [], marked: s.marked || [],
      current: Math.min(s.current || 0, s.questionIds.length - 1),
      deadline: s.deadline, startedAt: s.startedAt, strikes: s.strikes || 0,
      integrityCount: s.integrityCount || 0, rough: s.rough || "",
      submitted: false, submitNote: "", finishedAt: null,
      revisiting: !!s.revisiting, notice: s.notice || "",
    };
    if (s.attemptId) {
      try {
        const server = await api.getAttempt(s.attemptId);
        setApiOnline(true);
        restored = { ...restored, ...server, answers: server.answers,
          skipped: restored.skipped, marked: restored.marked,
          current: restored.current, rough: restored.rough,
          integrityCount: restored.integrityCount };
      } catch { setApiOnline(false); }
    }
    submitting.current = false;
    setAttempt(restored);
    setScreen("exam");
    if (restored.deadline && Date.now() >= restored.deadline) {
      setTimeout(() => submit(true), 50);
    }
  };

  if (screen === "practice-setup" && practiceSetup) {
    const bp = catalog.blueprints[practiceSetup.examId];
    return (
      <PracticeSetup
        bp={bp}
        sectionCounts={catalog.sectionCounts?.[practiceSetup.examId] || FALLBACK_SECTION_COUNTS[practiceSetup.examId]}
        initialSection={practiceSetup.initialSection}
        onBack={goHome}
        onStart={({ sections, questionCount }) =>
          startAttempt({
            examId: practiceSetup.examId, mode: "practice", sections, questionCount,
            topic: sections?.length === 1 ? sections[0] : null,
            candidate: { name: "Saud", roll: `${bp.exam}-PRACTICE` },
            bookColour: null, bookNumber: null,
          })
        }
      />
    );
  }

  if (screen === "verify") {
    return (
      <Verify
        bp={catalog.blueprints[verifyExam]}
        onBack={goHome}
        onBegin={(info) => {
          everFullscreen.current = false;
          setFullscreenState("unknown");
          requestFullscreen();
          setPending(info);
          setScreen("countdown");
        }}
      />
    );
  }

  if (screen === "countdown") {
    const bp = catalog.blueprints[verifyExam];
    return (
      <div className="countdown">
        <p>{bp.title} · {pending.candidate.name} · {pending.candidate.roll}</p>
        <div className="num">{count}</div>
        <p>Your paper is opening. Good luck.</p>
      </div>
    );
  }

  if (screen === "exam" && attempt) {
    return (
      <Exam
        bp={catalog.blueprints[attempt.examId]}
        attempt={attempt}
        now={now}
        strikeMessage={strikeMessage}
        shielded={shielded}
        fullscreenBlocked={attempt.mode === "protected" && (fullscreenState === "out" || fullscreenState === "denied")}
        fullscreenDenied={fullscreenState === "denied"}
        onReturnFullscreen={requestFullscreen}
        onDismissStrike={() => setStrikeMessage("")}
        onAnswer={(option) => answer(option)}
        onOmrAnswer={(index, option) => answer(option, index)}
        onGoto={goto}
        onPrev={() => goto(attempt.current - 1)}
        onSkip={skip}
        onMark={mark}
        onSaveNext={saveNext}
        onSubmit={() => submit(false)}
        onLeave={goHome}
        onRoughChange={(rough) => updateAttempt({ rough })}
      />
    );
  }

  if (screen === "result" && attempt && result) {
    return (
      <Result
        bp={catalog.blueprints[attempt.examId]}
        attempt={attempt}
        result={result}
        onHome={goHome}
        onRetry={() => {
          if (attempt.mode === "protected") { setVerifyExam(attempt.examId); setScreen("verify"); }
          else startAttempt({ examId: attempt.examId, mode: "practice", topic: attempt.topic,
            sections: attempt.sections, questionCount: attempt.questionCount,
            candidate: attempt.candidate, bookColour: null, bookNumber: null });
        }}
        onClinic={() => {
          const missed = result.review.filter((r) => r.chosen !== r.answer).map((r) => r.id);
          startAttempt({ examId: attempt.examId, mode: "practice", questionIds: missed,
            candidate: attempt.candidate, bookColour: null, bookNumber: null });
        }}
      />
    );
  }

  if (route !== "home") {
    return (
      <ContentPage
        slug={route}
        onHome={goHome}
        onSection={goSection}
        onProtected={(examId) => { setVerifyExam(examId); setScreen("verify"); }}
        onPractice={(examId) => { setPracticeSetup({ examId, initialSection: null }); setScreen("practice-setup"); }}
      />
    );
  }

  return (
    <Home
      catalog={catalog}
      apiOnline={apiOnline}
      saved={saved}
      onProtected={(examId) => { setVerifyExam(examId); setScreen("verify"); }}
      onPractice={(examId) => { setPracticeSetup({ examId, initialSection: null }); setScreen("practice-setup"); }}
      onTopic={(examId, topic) => { setPracticeSetup({ examId, initialSection: topic }); setScreen("practice-setup"); }}
      onResume={resume}
      onDiscard={() => { try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } setSaved(null); }}
      onSection={goSection}
      onHome={goHome}
    />
  );
}
