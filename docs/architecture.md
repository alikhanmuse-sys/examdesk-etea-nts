# Production architecture

This repo now runs the exam experience as a React frontend (`frontend/`)
backed by a Python FastAPI service (`backend/`) with SQLite storage. The
server owns the attempt deadline, the answer key and scoring; the frontend
only falls back to bundled demo data when the API is unreachable (static
hosting). This document is the plan for scaling that system to production.

## Principles

1. **The paper is sacred.** During a traffic spike, analytics and leaderboards
   may lag; starting, answering and submitting a test may not.
2. **Patterns are data, not code.** ETEA and NTS change counts, timing and
   negative marking per notice. Blueprints are versioned rows with year + source.
3. **The server owns the clock and the answers.** Correct answers never reach
   the browser during a protected attempt.
4. **Protected mode is deterrence + evidence**, not a promise of total
   lockdown. A browser cannot stop a second phone; it can make cheating
   harder, visible and auditable.

## Stack (modular monolith first)

- Front end: React + Vite (in this repo, `frontend/`)
- API: Python FastAPI (in this repo, `backend/`), stateless behind a load
  balancer with horizontal scaling once storage moves off SQLite
- Database: SQLite now; PostgreSQL + connection pooling (PgBouncer) next —
  the attempts/answers/integrity_events schema maps across directly
- Redis: sessions, rate limits, leaderboards, job queue
- Object storage + CDN: question images, diagrams, paper assets
- Queue workers: scoring verification, notifications, analytics

## Traffic design

Exam traffic spikes at predictable moments: mock start time, submit minute,
result checking. Countermeasures:

1. **Pre-generated manifests.** When a mock is scheduled, each student's
   shuffled question manifest is built in advance. Starting a test is one
   small read.
2. **Answer events, not answer documents.** Each selection posts a tiny
   idempotent event `(attempt_id, question_id, option, seq)`. Retries are
   safe; duplicates are ignored by unique constraint. Under pressure, events
   queue while the client already shows "saved".
3. **Server deadline.** Stored on the attempt; heartbeats are infrequent.
   No per-second polling.
4. **Hard CDN caching** for public content (paper lists, topic pages,
   explanations). Only attempt state is dynamic.
5. **Light submit.** Scoring is arithmetic over stored answers; analytics
   are deferred to the queue.
6. **Edge protection.** Rate limiting, bot checks on auth, one active
   session per account, question-bank scraping detection.

### Load-test gates before launch (targets to verify, not promises)

- 10,000 concurrent protected attempts
- Answer-save p95 < 300 ms at peak
- Test-start p95 < 1 s with pre-generated manifest
- Zero lost answers across refresh / disconnect / reconnect drills

## Data model (core tables)

- `exams`, `tracks` (ETEA Engineering, NAT-IE, …)
- `blueprints` (versioned: sections, counts, minutes, negative marking,
  pass mark, strike policy, answer-change rule, year, source URL)
- `papers` (year, source label, provenance, blueprint reference)
- `questions` (stem, options, answer, explanation, subject, topic,
  difficulty, language, assets, version, review state)
- `attempts` (user, paper/blueprint, manifest, deadline, status)
- `answer_events` (append-only, idempotent)
- `integrity_events` (type, timestamp, attempt)
- `users`, `sessions`

## Protected mode (production)

- Fullscreen required; exit / tab-hidden / blur recorded as strikes, and
  the paper stays blocked behind a return-to-fullscreen prompt until the
  candidate re-enters (clock keeps running)
- Screenshot attempts (PrintScreen / capture shortcuts the browser reports)
  shield the question, warn, and count as a strike; OS-level capture cannot
  be fully blocked by a browser, so this remains deterrence + evidence
- Submit is gated: a protected paper can only be submitted manually once
  every question is answered; skipped questions return one by one at the
  end of the paper (auto-submit on expiry/strikes is unaffected)
- Configurable strike policy per blueprint (warn → warn → auto-submit)
- One active session per account; second login invalidates the first
- Candidate watermark rendered over the question area
- Questions served from the manifest without answers; options shuffled
  per student where the blueprint allows
- Autosave per answer event; resume restores exact state, clock honest
- Admin audit trail per attempt for disputes

## Content pipeline

- Spreadsheet/CSV bulk import with preview-and-fix
- Question editor with maths (LaTeX) and diagram upload
- Duplicate detection (same stem, reordered options)
- Review states: draft → checked → published; second-person answer-key check
- Provenance label required before publish
