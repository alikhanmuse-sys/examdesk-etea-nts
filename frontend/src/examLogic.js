// Pure exam-flow helpers, kept separate from React so the skipped-question
// queue and submit gating can be unit-tested with plain Node.

export function unansweredIndexes(questions, answers) {
  const out = [];
  questions.forEach((q, i) => {
    if (answers[q.id] === undefined) out.push(i);
  });
  return out;
}

export function remainingCount(questions, answers) {
  return unansweredIndexes(questions, answers).length;
}

// Protected mocks can only be submitted manually once every question has an
// answer. Practice is study, so it can be submitted at any point. Auto-submit
// (time expiry / strikes) bypasses this in App.submit(auto=true).
export function canSubmit(questions, answers, mode) {
  if (mode !== "protected") return true;
  return questions.length > 0 && remainingCount(questions, answers) === 0;
}

// Decide where Save & Next / Skip goes.
// - Normal flow: simply the next question.
// - At the last question, or while revisiting skipped questions: jump to the
//   next unanswered question (wrapping to the first), one by one.
// - If the only unanswered question is the current one, stay put (stuck) so
//   the student must answer it before submitting.
// `answers` must already reflect the current question's state (i.e. if the
// student skipped it, it is still unanswered and therefore in the queue).
export function advanceTarget(questions, answers, current, revisiting) {
  const unanswered = unansweredIndexes(questions, answers);
  const last = questions.length - 1;

  if (!revisiting && current < last) {
    return { index: current + 1, revisiting: false, remaining: unanswered.length, stuck: false, complete: false };
  }

  if (unanswered.length === 0) {
    return { index: current, revisiting: false, remaining: 0, stuck: false, complete: true };
  }

  const next = unanswered.find((i) => i > current) ?? unanswered[0];
  if (next === current) {
    // Only this question remains unanswered; skipping again cannot move on.
    return { index: current, revisiting: true, remaining: 1, stuck: true, complete: false };
  }
  return { index: next, revisiting: true, remaining: unanswered.length, stuck: false, complete: false };
}
