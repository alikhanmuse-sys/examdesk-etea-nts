"""API tests. Run from backend/:  python -m pytest tests/ -q
(needs: pip install pytest httpx)"""

import os
import tempfile

os.environ["EXAMDESK_DB"] = os.path.join(tempfile.mkdtemp(), "test.db")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_catalog_counts():
    r = client.get("/api/catalog")
    assert r.status_code == 200
    body = r.json()
    assert body["question_counts"] == {"etea": 20, "nts": 20}
    assert set(body["blueprints"]) == {"etea", "nts"}
    assert len(body["past_papers"]) == 4


def test_papers_and_questions_have_no_answer_key():
    assert len(client.get("/api/papers").json()["past_papers"]) == 4
    qs = client.get("/api/questions", params={"exam_id": "etea"}).json()["questions"]
    assert len(qs) == 20
    assert all("answer" not in q and "explain" not in q for q in qs)


def test_protected_attempt_hides_answers_and_scores_on_server():
    r = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "protected", "candidate_name": "Test",
    })
    assert r.status_code == 201
    attempt = r.json()
    assert len(attempt["questions"]) == 20
    assert attempt["deadline"] is not None
    assert all("answer" not in q for q in attempt["questions"])

    first = attempt["questions"][0]
    # Answer every question with option 0; server computes the score.
    for q in attempt["questions"]:
        save = client.post(f"/api/attempts/{attempt['attempt_id']}/answers",
                           json={"question_id": q["id"], "option": 0})
        assert save.status_code == 200
    # Idempotent re-save of the same answer.
    again = client.post(f"/api/attempts/{attempt['attempt_id']}/answers",
                        json={"question_id": first["id"], "option": 0})
    assert again.json()["saved_answers"] == 20

    result = client.post(f"/api/attempts/{attempt['attempt_id']}/submit").json()
    assert result["total"] == 20
    assert result["correct"] + result["wrong"] + result["skipped"] == 20
    assert result["attempted"] == 20
    assert all("answer" in item and "explain" in item for item in result["review"])
    assert sum(s["total"] for s in result["sections"]) == 20

    # Answers after submit are rejected; resubmit is idempotent.
    late = client.post(f"/api/attempts/{attempt['attempt_id']}/answers",
                       json={"question_id": first["id"], "option": 1})
    assert late.status_code == 409
    assert client.post(f"/api/attempts/{attempt['attempt_id']}/submit").json()["correct"] == result["correct"]


def test_nts_attempt_has_book_and_practice_includes_explanations():
    nts = client.post("/api/attempts", json={"exam_id": "nts", "mode": "protected"}).json()
    assert nts["book_colour"] in {"white", "yellow", "green", "pink"}
    assert nts["book_number"] and len(nts["book_number"]) == 6

    practice = client.post("/api/attempts", json={
        "exam_id": "nts", "mode": "practice", "topic": "English",
    }).json()
    assert practice["deadline"] is None
    assert practice["questions"]
    assert all(q["section"] == "English" for q in practice["questions"])
    assert all("answer" in q and "explain" in q for q in practice["questions"])


def test_integrity_strikes_dedupe_and_resume():
    attempt = client.post("/api/attempts", json={"exam_id": "etea", "mode": "protected"}).json()
    aid = attempt["attempt_id"]
    first = client.post(f"/api/attempts/{aid}/integrity", json={"type": "tab-hidden"}).json()
    assert first["strikes"] == 1 and first["counted"] is True
    # Same departure firing again inside 2.5s must not double-count.
    second = client.post(f"/api/attempts/{aid}/integrity", json={"type": "window-blur"}).json()
    assert second["strikes"] == 1 and second["counted"] is False
    # Non-strike events are logged but never counted.
    copy = client.post(f"/api/attempts/{aid}/integrity", json={"type": "copy-blocked"}).json()
    assert copy["strikes"] == 1

    resumed = client.get(f"/api/attempts/{aid}").json()
    assert resumed["attempt_id"] == aid
    assert resumed["strikes"] == 1
    assert len(resumed["questions"]) == 20


def test_catalog_section_counts():
    body = client.get("/api/catalog").json()
    assert body["section_counts"]["etea"] == {
        "Physics": 8, "Mathematics": 7, "English": 3, "Chemistry": 2,
    }
    assert body["section_counts"]["nts"] == {
        "English": 5, "Analytical Reasoning": 5,
        "Quantitative Reasoning": 5, "Subject": 5,
    }


def test_practice_setup_subject_and_count_filter():
    # Single subject, limited count.
    r = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "practice",
        "sections": ["Physics"], "question_count": 3,
    })
    assert r.status_code == 201
    attempt = r.json()
    assert attempt["question_count"] == 3
    assert len(attempt["questions"]) == 3
    assert attempt["sections"] == ["Physics"]
    assert attempt["topic"] == "Physics"
    assert all(q["section"] == "Physics" for q in attempt["questions"])
    assert all("answer" in q and "explain" in q for q in attempt["questions"])

    # All subjects (no sections) with a count keeps blueprint pattern order:
    # ETEA demo order is Physics first, so the first 10 are 8 Physics + 2 Maths.
    all_subjects = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "practice", "question_count": 10,
    }).json()
    assert len(all_subjects["questions"]) == 10
    assert [q["section"] for q in all_subjects["questions"]] == (
        ["Physics"] * 8 + ["Mathematics"] * 2
    )

    # Multiple sections come back in blueprint order, not request order,
    # and a count above availability is clamped to what exists.
    multi = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "practice",
        "sections": ["Chemistry", "English"], "question_count": 99,
    }).json()
    assert len(multi["questions"]) == 5  # 3 English + 2 Chemistry
    assert [q["section"] for q in multi["questions"]] == (
        ["English"] * 3 + ["Chemistry"] * 2
    )


def test_practice_setup_validation():
    unknown = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "practice", "sections": ["Biology"],
    })
    assert unknown.status_code == 422
    assert "Biology" in unknown.json()["detail"]

    bad_count = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "practice", "question_count": 0,
    })
    assert bad_count.status_code == 422


def test_protected_mode_ignores_practice_filters():
    attempt = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "protected",
        "sections": ["Physics"], "question_count": 3, "topic": "Physics",
    }).json()
    assert len(attempt["questions"]) == 20
    assert attempt["question_count"] == 20
    assert set(attempt["sections"]) == {
        "Physics", "Mathematics", "English", "Chemistry",
    }
    assert attempt["deadline"] is not None
    assert all("answer" not in q for q in attempt["questions"])


def test_screenshot_attempt_counts_as_strike():
    attempt = client.post("/api/attempts", json={
        "exam_id": "etea", "mode": "protected", "candidate_name": "Test",
    }).json()
    aid = attempt["attempt_id"]
    shot = client.post(f"/api/attempts/{aid}/integrity",
                       json={"type": "screenshot-attempt"}).json()
    assert shot["counted"] is True
    assert shot["strikes"] == 1
    # A second event inside the dedupe window is recorded but not counted.
    again = client.post(f"/api/attempts/{aid}/integrity",
                        json={"type": "screenshot-attempt"}).json()
    assert again["counted"] is False
    assert again["strikes"] == 1
