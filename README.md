# ExamDesk — ETEA Engineering & NTS NAT-I Preparation

Interactive past-paper practice and protected, exam-style mocks for:

- **ETEA Engineering Entrance Test** (KP) — modelled on the real CBT terminal flow:
  candidate verification → instructions → countdown → Save & Next / Skip →
  skipped-question tray → instant result card.
- **NTS NAT-I** — modelled on the question book + OMR sheet:
  colour-coded book cover → section navigation → bubble palette → OMR sheet view.

> ExamDesk is an independent preparation platform. It is not affiliated with
> ETEA or the National Testing Service. Demo papers contain original practice
> questions in the real pattern proportions, each labelled with its source.

## Run the prototype

No dependencies and no build step.

```bash
npm run dev
# then open http://localhost:5173
```

Or serve the folder with any static file server.

## What works in this prototype

- Home desk with both exam blueprints, past-paper room and topic repair
- ETEA verification screen and NTS question-book cover (colour + book number)
- Protected mock: fullscreen, countdown, server-style deadline display,
  integrity strikes (tab switch / blur / fullscreen exit), copy-paste blocking,
  candidate watermark, autosave + resume after refresh, auto-submit on expiry
- Exam screen: section rail, one question at a time, OMR bubble options,
  question palette (answered / skipped / marked / unseen), rough-work sheet,
  keyboard answering (A–D, arrows, S, M)
- NTS OMR sheet view — fill and scan the whole answer sheet
- Practice mode with instant explanations; topic drills; review clinic
  that re-serves only missed questions
- Result card: score bubble, correct/wrong/skipped, subject split,
  integrity summary, full answer review with explanations

## Project layout

```
index.html            entry point
src/styles.css        design system ("exam hall, refined")
src/app.js            attempt engine, screens, protected-mode listeners
src/data.js           blueprints + sample question bank (original practice)
docs/architecture.md  production architecture, traffic plan, data model
```

## Next steps (see docs/architecture.md)

1. Backend API + PostgreSQL + Redis (attempts, answer events, sessions)
2. Admin CMS: blueprint builder, spreadsheet import, answer-key review
3. Real content pipeline with source/provenance labels per paper
4. Load testing against the spike targets before launch

## Content rules

- Every question carries a source label: official sample, recalled,
  academy compilation (licensed), or original practice.
- No paper may be labelled "official past paper" without proof.
- Explanations are mandatory for practice-mode questions.
- Patterns are versioned by year — ETEA/NTS rules change per notice.
