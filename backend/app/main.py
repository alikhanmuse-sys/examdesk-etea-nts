"""ExamDesk API — Python (FastAPI) backend.

The server owns the attempt clock, the answer key and scoring whenever the
frontend can reach it. Storage is SQLite for now (stdlib sqlite3); the schema
(attempts / answers / integrity_events) maps directly onto PostgreSQL later.
"""

from __future__ import annotations

import json
import os
import random
import sqlite3
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
SEED = json.loads((BASE_DIR / "seed.json").read_text(encoding="utf-8"))
BLUEPRINTS: dict = SEED["blueprints"]
QUESTIONS: dict = SEED["questions"]
PAST_PAPERS: list = SEED["past_papers"]
TOPICS: list = SEED["topics"]

DB_PATH = Path(os.environ.get("EXAMDESK_DB", BASE_DIR.parent / "examdesk.db"))
MAX_STRIKES = 3
STRIKE_TYPES = {"tab-hidden", "window-blur", "fullscreen-exit", "screenshot-attempt"}
BOOK_COLOURS = ["white", "yellow", "green", "pink"]

app = FastAPI(title="ExamDesk API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://alikhanmuse-sys.github.io",
    ],
    allow_origin_regex=r"https://.*\.github\.io",
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------- storage

@contextmanager
def db() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS attempts (
                id TEXT PRIMARY KEY,
                exam_id TEXT NOT NULL,
                mode TEXT NOT NULL,
                topic TEXT,
                candidate_name TEXT NOT NULL,
                roll TEXT NOT NULL,
                book_colour TEXT,
                book_number TEXT,
                question_ids TEXT NOT NULL,
                started_at REAL NOT NULL,
                deadline REAL,
                submitted_at REAL,
                strikes INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS answers (
                attempt_id TEXT NOT NULL REFERENCES attempts(id),
                question_id TEXT NOT NULL,
                option_index INTEGER NOT NULL,
                updated_at REAL NOT NULL,
                PRIMARY KEY (attempt_id, question_id)
            );
            CREATE TABLE IF NOT EXISTS integrity_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                attempt_id TEXT NOT NULL REFERENCES attempts(id),
                type TEXT NOT NULL,
                counted INTEGER NOT NULL DEFAULT 0,
                created_at REAL NOT NULL
            );
            """
        )


init_db()


# ---------------------------------------------------------------- helpers

def question_by_id(exam_id: str, qid: str) -> Optional[dict]:
    for q in QUESTIONS.get(exam_id, []):
        if q["id"] == qid:
            return q
    return None


def public_question(q: dict, mode: str) -> dict:
    """Protected papers never carry the answer key to the browser."""
    out = {k: q[k] for k in ("id", "section", "topic", "stem", "options", "source")}
    if mode == "practice":
        out["answer"] = q["answer"]
        out["explain"] = q["explain"]
    return out


def blueprint_sections(exam_id: str) -> list[str]:
    return [row["section"] for row in BLUEPRINTS[exam_id]["fullPattern"]]


def select_questions(exam_id: str, mode: str, topic: Optional[str],
                     question_ids: Optional[list[str]],
                     sections: Optional[list[str]] = None,
                     question_count: Optional[int] = None) -> list[dict]:
    pool = QUESTIONS[exam_id]
    if mode == "protected":
        # A protected paper is always the full demo paper: practice filters
        # (topic / sections / question_count / question_ids) are ignored.
        shuffled: list[dict] = []
        for section in blueprint_sections(exam_id):
            group = [q for q in pool if q["section"] == section]
            random.shuffle(group)
            shuffled.extend(group)
        return shuffled

    # Practice mode: explicit ids first (review clinic), then subject filter,
    # then the question-count limit. Order stays in blueprint pattern order.
    if question_ids:
        chosen = [question_by_id(exam_id, qid) for qid in question_ids]
        pool = [q for q in chosen if q]
        if not pool:
            raise HTTPException(422, "No valid question_ids for this exam")

    requested = list(sections) if sections else ([topic] if topic else [])
    if requested:
        known = blueprint_sections(exam_id)
        unknown = [name for name in requested if name not in known]
        if unknown:
            raise HTTPException(
                422,
                f"Unknown section(s) for {exam_id}: {', '.join(unknown)}. "
                f"Valid sections: {', '.join(known)}",
            )
        wanted = [name for name in known if name in requested]
        pool = [q for name in wanted for q in pool if q["section"] == name]
        if not pool:
            raise HTTPException(422, "No questions available for the chosen section(s)")

    if question_count is not None:
        pool = pool[:question_count]
    return list(pool)


def get_attempt_or_404(conn: sqlite3.Connection, attempt_id: str) -> sqlite3.Row:
    row = conn.execute("SELECT * FROM attempts WHERE id = ?", (attempt_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Attempt not found")
    return row


def attempt_payload(conn: sqlite3.Connection, row: sqlite3.Row) -> dict:
    qids = json.loads(row["question_ids"])
    questions = [question_by_id(row["exam_id"], qid) for qid in qids]
    answers = {
        r["question_id"]: r["option_index"]
        for r in conn.execute(
            "SELECT question_id, option_index FROM answers WHERE attempt_id = ?",
            (row["id"],),
        )
    }
    return {
        "attempt_id": row["id"],
        "exam_id": row["exam_id"],
        "mode": row["mode"],
        "topic": row["topic"],
        "sections": list(dict.fromkeys(q["section"] for q in questions if q)),
        "question_count": len(qids),
        "candidate": {"name": row["candidate_name"], "roll": row["roll"]},
        "book_colour": row["book_colour"],
        "book_number": row["book_number"],
        "started_at": row["started_at"],
        "deadline": row["deadline"],
        "submitted": row["submitted_at"] is not None,
        "strikes": row["strikes"],
        "questions": [public_question(q, row["mode"]) for q in questions if q],
        "answers": answers,
    }


def score_attempt(conn: sqlite3.Connection, row: sqlite3.Row) -> dict:
    qids = json.loads(row["question_ids"])
    questions = [question_by_id(row["exam_id"], qid) for qid in qids]
    questions = [q for q in questions if q]
    answers = {
        r["question_id"]: r["option_index"]
        for r in conn.execute(
            "SELECT question_id, option_index FROM answers WHERE attempt_id = ?",
            (row["id"],),
        )
    }
    correct = wrong = skipped = 0
    review = []
    sections: dict[str, dict] = {}
    for q in questions:
        chosen = answers.get(q["id"])
        if chosen is None:
            skipped += 1
            verdict = "skipped"
        elif chosen == q["answer"]:
            correct += 1
            verdict = "correct"
        else:
            wrong += 1
            verdict = "wrong"
        bucket = sections.setdefault(q["section"], {"section": q["section"], "correct": 0, "total": 0})
        bucket["total"] += 1
        if verdict == "correct":
            bucket["correct"] += 1
        review.append({**q, "chosen": chosen, "verdict": verdict})
    events = conn.execute(
        "SELECT COUNT(*) AS n FROM integrity_events WHERE attempt_id = ?", (row["id"],)
    ).fetchone()["n"]
    total = len(questions)
    return {
        "attempt_id": row["id"],
        "exam_id": row["exam_id"],
        "mode": row["mode"],
        "candidate": {"name": row["candidate_name"], "roll": row["roll"]},
        "total": total,
        "correct": correct,
        "wrong": wrong,
        "skipped": skipped,
        "attempted": len(answers),
        "percent": round(correct * 100 / total) if total else 0,
        "sections": list(sections.values()),
        "strikes": row["strikes"],
        "integrity_events": events,
        "review": review,
    }


# ---------------------------------------------------------------- schemas

class AttemptCreate(BaseModel):
    exam_id: str
    mode: str = Field(pattern="^(protected|practice)$")
    topic: Optional[str] = None
    sections: Optional[list[str]] = None
    question_count: Optional[int] = Field(default=None, ge=1, le=500)
    candidate_name: str = "Candidate"
    roll: Optional[str] = None
    book_colour: Optional[str] = None
    book_number: Optional[str] = None
    question_ids: Optional[list[str]] = None


class AnswerSave(BaseModel):
    question_id: str
    option: int = Field(ge=0, le=3)


class IntegrityEvent(BaseModel):
    type: str


# ---------------------------------------------------------------- routes

@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "examdesk-api"}


@app.get("/api/catalog")
def catalog() -> dict:
    return {
        "blueprints": BLUEPRINTS,
        "past_papers": PAST_PAPERS,
        "topics": TOPICS,
        "question_counts": {exam: len(qs) for exam, qs in QUESTIONS.items()},
        "section_counts": {
            exam: {
                section: sum(1 for q in qs if q["section"] == section)
                for section in blueprint_sections(exam)
            }
            for exam, qs in QUESTIONS.items()
        },
    }


@app.get("/api/papers")
def papers() -> dict:
    return {"past_papers": PAST_PAPERS}


@app.get("/api/questions")
def questions(exam_id: str) -> dict:
    """Question bank without the answer key (safe for any client)."""
    if exam_id not in QUESTIONS:
        raise HTTPException(404, "Unknown exam_id")
    return {
        "exam_id": exam_id,
        "questions": [public_question(q, "protected") for q in QUESTIONS[exam_id]],
    }


@app.post("/api/attempts", status_code=201)
def create_attempt(body: AttemptCreate) -> dict:
    if body.exam_id not in BLUEPRINTS:
        raise HTTPException(404, "Unknown exam_id")
    bp = BLUEPRINTS[body.exam_id]
    chosen = select_questions(
        body.exam_id, body.mode, body.topic, body.question_ids,
        sections=body.sections, question_count=body.question_count,
    )
    effective_topic = body.topic
    if effective_topic is None and body.sections and len(body.sections) == 1:
        effective_topic = body.sections[0]
    now = time.time()
    is_nts = bp["personality"] == "omr"
    attempt_id = uuid.uuid4().hex
    with db() as conn:
        conn.execute(
            """INSERT INTO attempts (id, exam_id, mode, topic, candidate_name, roll,
                   book_colour, book_number, question_ids, started_at, deadline)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                attempt_id,
                body.exam_id,
                body.mode,
                effective_topic,
                body.candidate_name.strip() or "Candidate",
                body.roll or f"{bp['exam']}-{random.randint(10000, 99999)}",
                (body.book_colour or random.choice(BOOK_COLOURS)) if is_nts else None,
                (body.book_number or str(random.randint(100000, 999999))) if is_nts else None,
                json.dumps([q["id"] for q in chosen]),
                now,
                now + bp["demoMinutes"] * 60 if body.mode == "protected" else None,
            ),
        )
        row = get_attempt_or_404(conn, attempt_id)
        return attempt_payload(conn, row)


@app.get("/api/attempts/{attempt_id}")
def get_attempt(attempt_id: str) -> dict:
    with db() as conn:
        return attempt_payload(conn, get_attempt_or_404(conn, attempt_id))


@app.post("/api/attempts/{attempt_id}/answers")
def save_answer(attempt_id: str, body: AnswerSave) -> dict:
    with db() as conn:
        row = get_attempt_or_404(conn, attempt_id)
        if row["submitted_at"] is not None:
            raise HTTPException(409, "Attempt already submitted")
        if row["deadline"] is not None and time.time() > row["deadline"]:
            conn.execute(
                "UPDATE attempts SET submitted_at = ? WHERE id = ?",
                (time.time(), attempt_id),
            )
            raise HTTPException(410, "Deadline passed; attempt auto-submitted")
        if body.question_id not in json.loads(row["question_ids"]):
            raise HTTPException(422, "Question is not part of this attempt")
        conn.execute(
            """INSERT INTO answers (attempt_id, question_id, option_index, updated_at)
               VALUES (?, ?, ?, ?)
               ON CONFLICT(attempt_id, question_id)
               DO UPDATE SET option_index = excluded.option_index,
                             updated_at = excluded.updated_at""",
            (attempt_id, body.question_id, body.option, time.time()),
        )
        saved = conn.execute(
            "SELECT COUNT(*) AS n FROM answers WHERE attempt_id = ?", (attempt_id,)
        ).fetchone()["n"]
        return {"attempt_id": attempt_id, "question_id": body.question_id,
                "option": body.option, "saved_answers": saved}


@app.post("/api/attempts/{attempt_id}/integrity")
def record_integrity(attempt_id: str, body: IntegrityEvent) -> dict:
    with db() as conn:
        row = get_attempt_or_404(conn, attempt_id)
        if row["submitted_at"] is not None:
            return {"attempt_id": attempt_id, "strikes": row["strikes"],
                    "auto_submit": False, "counted": False}
        counted = 0
        if body.type in STRIKE_TYPES:
            last = conn.execute(
                """SELECT MAX(created_at) AS t FROM integrity_events
                   WHERE attempt_id = ? AND counted = 1""",
                (attempt_id,),
            ).fetchone()["t"]
            # One departure fires blur + visibility + fullscreen together; count once.
            if last is None or time.time() - last >= 2.5:
                counted = 1
        conn.execute(
            "INSERT INTO integrity_events (attempt_id, type, counted, created_at) VALUES (?, ?, ?, ?)",
            (attempt_id, body.type, counted, time.time()),
        )
        strikes = row["strikes"] + counted
        if counted:
            conn.execute("UPDATE attempts SET strikes = ? WHERE id = ?", (strikes, attempt_id))
        return {"attempt_id": attempt_id, "strikes": strikes,
                "auto_submit": strikes >= MAX_STRIKES, "counted": bool(counted)}


@app.post("/api/attempts/{attempt_id}/submit")
def submit_attempt(attempt_id: str) -> dict:
    with db() as conn:
        row = get_attempt_or_404(conn, attempt_id)
        if row["submitted_at"] is None:
            conn.execute(
                "UPDATE attempts SET submitted_at = ? WHERE id = ?",
                (time.time(), attempt_id),
            )
            row = get_attempt_or_404(conn, attempt_id)
        return score_attempt(conn, row)
