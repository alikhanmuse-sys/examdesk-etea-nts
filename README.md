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

## Stack

| Part | Technology | Folder |
| --- | --- | --- |
| Frontend | React 19 + Vite | `frontend/` |
| Backend | Python 3.12 + FastAPI | `backend/` |
| Database | SQLite now (schema ready for PostgreSQL) | `backend/examdesk.db` |

The Python API owns the attempt clock, the answer key and scoring whenever it
is reachable. If it is not (for example the static GitHub Pages demo), the
frontend falls back to bundled demo data with local scoring and says so on the
home page.

## Design identity

ExamDesk has its own "test centre terminal" identity: deep navy and cool
slate surfaces, electric-blue primary actions, teal for ETEA and crimson for
NTS, sharp geometric cards and strong sans-serif type. The exam screen runs
full width, like a CBT terminal, with the section rail on the left, the
question in the middle and the answer palette plus skipped-question tray on
the right.

## Website & public pages

The home page is a full-width website — sticky header/navigation, hero
with profession portraits (engineer, doctor, teacher and student —
AI-generated illustrations, optimised WebP in `frontend/public/images/`),
attractive equal-height feature cards with icons and hover states
(including clearly badged **Coming Soon** cards for progress tracking and
the daily challenge, which are not live yet), dedicated ETEA and NTS
sections, past-paper room, topic repair,

how-it-works, FAQ, call to action and a rich footer — in the same navy
"test centre terminal" identity as the exam screens. The footer credits
**A project of [LogicStack](https://logicstack.org)**.

Public information pages (About, Contact, Privacy Policy, Terms of
Service, Disclaimer, Cookies Policy) exist twice, from one content source
(`frontend/src/content/pages.js`):

- **In-app hash routes** — `#/about`, `#/contact`, `#/privacy`, `#/terms`,
  `#/disclaimer`, `#/cookies` — linked from the header and footer, so they
  work on static GitHub Pages hosting with no server rewrites.
- **Crawlable static copies** — `frontend/public/about.html` etc., with
  their own titles/descriptions, plus `robots.txt` and `sitemap.xml`
  (currently pointing at
  `https://alikhanmuse-sys.github.io/examdesk-etea-nts/`; update the base
  in `frontend/scripts/generate-static-pages.mjs` when a custom domain is
  connected, then regenerate).

After editing page content, regenerate the static copies:

```bash
cd frontend
npm run generate:pages
```

### AdSense readiness

The About/Contact/Privacy/Terms/Disclaimer/Cookies pages, sitemap and
robots file are in place, but pages alone do not guarantee AdSense
approval. Before applying, connect a custom domain you own, make sure the
site is fully live and navigable, and after approval add `ads.txt` at the
site root with your real publisher ID (never a placeholder). If ads are
enabled, update the Privacy/Cookies pages first and add consent handling
where required — both pages already disclose future Google advertising
cookies and opt-out routes.

## Run locally

### 1. Backend (Python API, port 8000)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs (interactive): http://localhost:8000/docs

### 2. Frontend (React, port 5173)

```bash
cd frontend
npm install
npm run dev
# then open http://localhost:5173
```

In dev, Vite proxies `/api` to `http://localhost:8000`, so no extra config is
needed. For a deployed API, copy `frontend/.env.example` to `frontend/.env`
and set `VITE_API_BASE_URL` before building.

### Or with Docker

```bash
docker compose up --build
# frontend: http://localhost:5173   backend: http://localhost:8000
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Service health check |
| GET | `/api/catalog` | Blueprints, past papers, topics, question + per-section counts |
| GET | `/api/papers` | Past-paper list with source labels |
| GET | `/api/questions?exam_id=etea\|nts` | Question bank **without** the answer key |
| POST | `/api/attempts` | Start an attempt (protected questions hide answers; practice accepts `sections` + `question_count`) |
| GET | `/api/attempts/{id}` | Resume an attempt (answers, deadline, strikes) |
| POST | `/api/attempts/{id}/answers` | Save one answer (idempotent; rejected after deadline/submit) |
| POST | `/api/attempts/{id}/integrity` | Record an integrity event; returns strike count |
| POST | `/api/attempts/{id}/submit` | Submit and score on the server; returns result + full review |

Practice attempts can be shaped from the Practice setup screen (subject
choices + question-count slider) or directly through the API:

```bash
curl -X POST http://localhost:8000/api/attempts \
  -H 'Content-Type: application/json' \
  -d '{"exam_id":"etea","mode":"practice","sections":["Physics"],"question_count":3}'
```

`sections` filters to the chosen subject(s) in blueprint order and
`question_count` limits how many questions are served (clamped to what is
available). Unknown sections are rejected with 422. Protected attempts
ignore `sections`, `question_count` and `topic` — a protected paper always
serves the full 20-question demo paper with the answer key hidden.

## Tests

```bash
cd backend
pip install pytest httpx
python -m pytest tests/ -q

cd ../frontend
npm test
npm run build
```

## Deployment

GitHub Pages serves static files only — it cannot run Python. Deploy the two
halves separately:

1. **Frontend → GitHub Pages.** Build with the API URL baked in, then publish
   `frontend/dist/` (Vite `base: './'` makes project-path hosting work):
   ```bash
   cd frontend
   VITE_API_BASE_URL=https://your-api.example.com npm run build
   ```
   Without `VITE_API_BASE_URL` the Pages site still works as a demo on
   bundled data with local scoring.
2. **Backend → a Python host** (Render, Railway, Fly.io or a VPS). The
   included `backend/Dockerfile` runs uvicorn on port 8000; set
   `EXAMDESK_DB` to a persistent path if the host offers a volume. CORS
   already allows `https://alikhanmuse-sys.github.io` and local dev.
3. **Or one server:** `docker compose up --build` runs both containers.

## Project layout

```
frontend/
  index.html
  src/main.jsx            React entry point
  src/App.jsx             screen state, attempt engine wiring, integrity
  src/api.js              Python API client (with timeout + fallback signal)
  src/components/
    Home.jsx              full-width website home (hero, features, FAQ, ...)
    SiteChrome.jsx        sticky header/navigation + rich footer
    ContentPage.jsx       About/Contact/Privacy/Terms/Disclaimer/Cookies
  src/content/pages.js    single source for public page content
  scripts/generate-static-pages.mjs  builds public/*.html + robots/sitemap
  public/                 static legal pages, robots.txt, sitemap.xml
    PracticeSetup.jsx     subject choices + question-count slider
    Verify.jsx            ETEA verification / NTS question-book cover
    Exam.jsx              full-width exam screen, palette, skipped tray, OMR
  src/examLogic.js        skipped-queue + submit-gating helpers (unit-tested)
  tests/examLogic.test.mjs  node --test suite for the exam flow
    Result.jsx            result card, subject split, answer review
  src/data/fallback.js    bundled demo data for static hosting
  src/styles.css          design system ("test centre terminal")
backend/
  app/main.py             FastAPI app, SQLite storage, scoring
  app/seed.json           blueprints + question bank (from the prototype)
  tests/test_api.py       API tests
  requirements.txt
docs/architecture.md      production architecture and traffic plan
docker-compose.yml
```

## What works

- Full-width website home: header/navigation, hero with profession
  portraits (engineer, doctor, teacher, student; AI-generated, WebP) and
  two main buttons — "Start mock" (opens an ETEA/NTS exam-choice dialog;
  choosing an exam goes to its verification screen) and "Practice",
  attractive equal-height cards with icons and hover effects, ETEA and
  NTS sections, past-paper room, topic repair, FAQ and footer
  ("A project of LogicStack")
- Public pages — About, Contact, Privacy Policy, Terms of Service,
  Disclaimer, Cookies Policy — as in-app hash routes and crawlable static
  HTML copies with sitemap/robots for search and AdSense review
- ETEA verification screen and NTS question-book cover (colour + book number)
- Protected mock: fullscreen, countdown, server-owned deadline, integrity
  strikes (tab switch / blur / fullscreen exit / screenshot attempt),
  copy-paste and text-selection blocking, candidate watermark, autosave +
  resume after refresh, auto-submit on expiry or 3 strikes
- Full-width exam screen: section rail, one question at a time, OMR bubble
  options, question palette (answered / skipped / marked / unseen),
  rough-work sheet, keyboard answering (A–D, arrows, S, M)
- Skipped-question flow: skipped numbers are listed in a tray on the right;
  at the end of the paper they return automatically, one by one, until every
  question is answered. **Submit stays disabled until all questions are
  answered** (protected mode; practice can submit any time, and time expiry /
  3 strikes still auto-submit)
- Screenshot and fullscreen policy: a screenshot attempt (PrintScreen,
  Ctrl/Cmd+Shift+S where the browser reports it) hides the question behind a
  shield, warns the candidate and counts as a strike; leaving fullscreen
  blocks the paper behind a "return to fullscreen" prompt while the clock
  keeps running. Honest limit: a browser cannot fully block OS-level
  screenshots — this is deterrence plus evidence, not total lockdown
- NTS OMR sheet view — fill and scan the whole answer sheet
- Practice setup screen: subject choices with available counts and a
  question-count slider (topic drills open it prefilled)
- Practice mode with instant explanations; topic drills; review clinic
  that re-serves only missed questions
- Result card: score bubble, correct/wrong/skipped, subject split,
  integrity summary, full answer review with explanations
- Temporary feedback preview on the home page (optional name, 1–5 star
  rating, feedback text): submitted feedback appears in a list on the same
  page only. It is **not** sent to the API, stored in a database, or kept
  in localStorage — refreshing the page clears it

## Coming soon (not live yet)

- **Track your progress** — mastery over time, subject trends and attempt
  history (shown on the home page with a Coming Soon badge)
- **Daily challenge** — one fresh timed set every day with streaks
  (also badged Coming Soon; no live daily set exists yet)

## Next steps (see docs/architecture.md)

1. PostgreSQL + Redis (attempts, answer events, sessions) behind the same API
2. Admin CMS: blueprint builder, spreadsheet import, answer-key review
3. Real content pipeline with source/provenance labels per paper
4. Load testing against the spike targets before launch

## Content rules

- Every question carries a source label: official sample, recalled,
  academy compilation (licensed), or original practice.
- No paper may be labelled "official past paper" without proof.
- Explanations are mandatory for practice-mode questions.
- Patterns are versioned by year — ETEA/NTS rules change per notice.
