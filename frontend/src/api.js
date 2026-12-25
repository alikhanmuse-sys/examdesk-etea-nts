// Talks to the Python (FastAPI) backend when it is reachable.
// VITE_API_BASE_URL points at the deployed API; in local dev the Vite proxy
// forwards /api to http://localhost:8000, so the base can stay empty.
// Every call throws on failure so the app can fall back to bundled demo data.

const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options,
    });
    if (!res.ok) throw new Error(`API ${res.status} on ${path}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCatalog() {
  const data = await request("/api/catalog");
  return {
    blueprints: data.blueprints,
    pastPapers: data.past_papers,
    topics: data.topics,
    sectionCounts: data.section_counts || null,
  };
}

function normalizeAttempt(data) {
  return {
    attemptId: data.attempt_id,
    examId: data.exam_id,
    mode: data.mode,
    topic: data.topic,
    sections: data.sections || null,
    questionCount: data.question_count ?? data.questions?.length ?? null,
    candidate: data.candidate,
    bookColour: data.book_colour,
    bookNumber: data.book_number,
    questions: data.questions,
    answers: data.answers || {},
    deadline: data.deadline ? data.deadline * 1000 : null,
    startedAt: data.started_at ? data.started_at * 1000 : Date.now(),
    strikes: data.strikes || 0,
  };
}

export async function createAttempt(body) {
  return normalizeAttempt(
    await request("/api/attempts", { method: "POST", body: JSON.stringify(body) })
  );
}

export async function getAttempt(attemptId) {
  return normalizeAttempt(await request(`/api/attempts/${attemptId}`));
}

export function saveAnswer(attemptId, questionId, option) {
  return request(`/api/attempts/${attemptId}/answers`, {
    method: "POST",
    body: JSON.stringify({ question_id: questionId, option }),
  });
}

export function recordIntegrity(attemptId, type) {
  return request(`/api/attempts/${attemptId}/integrity`, {
    method: "POST",
    body: JSON.stringify({ type }),
  });
}

export function submitAttempt(attemptId) {
  return request(`/api/attempts/${attemptId}/submit`, { method: "POST" });
}
