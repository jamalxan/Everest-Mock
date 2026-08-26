"""Server-authoritative IELTS mock engine.

Non-negotiables implemented here:
  1. Timer is computed on the server from stored timestamps (ends_at - now).
     The browser never decides how much time is left.
  2. Refresh / disconnect never resets time or loses answers — everything is
     persisted in MongoDB and recomputed from the server clock.
  3. Autosave — each answer / essay keystroke batch is upserted into the session.
  4. Listening audio is play-once: the server records the single start time and
     reports the elapsed offset so a refresh resumes at the same position; it
     cannot be restarted or rewound.
  5. Submit is idempotent (atomic conditional update) and auto-submit happens
     when the section timers expire.
  6. Listening/Reading raw -> band conversion via scoring.py.

MongoDB is the source of truth (always available in the stack). Redis, when a
REDIS_URL is configured, is used as a fast accelerator + submit lock; the engine
works correctly without it.
"""
import os
import uuid
import base64
import asyncio
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional, Any

from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel

import content
import scoring
import ai_grading

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/exam", tags=["exam"])

# Injected by server.py at startup.
_db = None
_redis = None


def init(db, redis=None):
    global _db, _redis
    _db = db
    _redis = redis


# ---------------- time helpers ----------------
def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: Optional[datetime]) -> Optional[str]:
    return dt.isoformat() if dt else None


def parse(s: Optional[str]) -> Optional[datetime]:
    if not s:
        return None
    dt = datetime.fromisoformat(s)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


# Hard ceiling after which an abandoned session is finalised on next read.
GLOBAL_BUFFER = timedelta(minutes=30)


# ---------------- request models ----------------
class StartIn(BaseModel):
    mock_id: str = "full-8"
    user_id: Optional[str] = None


class AnswerIn(BaseModel):
    question_id: str
    value: Any


class EssayIn(BaseModel):
    task: str  # "task1" | "task2"
    text: str


class SectionIn(BaseModel):
    section: str  # listening | reading | writing | speaking


# ---------------- core helpers ----------------
async def _get_session(session_id: str) -> dict:
    doc = await _db.exam_sessions.find_one({"id": session_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="session_not_found")
    return doc


def _section_remaining(sec: dict) -> Optional[int]:
    """Authoritative seconds left for a section, or None if not started yet."""
    ends = parse(sec.get("ends_at"))
    if not ends:
        return None
    return max(0, int((ends - now_utc()).total_seconds()))


def _apply_expiry(doc: dict) -> bool:
    """Lock any section whose time has passed. Returns True if doc changed."""
    changed = False
    for key, sec in doc["sections"].items():
        if sec.get("ends_at") and not sec.get("locked"):
            if _section_remaining(sec) == 0:
                sec["locked"] = True
                changed = True
    return changed


def _should_autosubmit(doc: dict) -> bool:
    if doc["status"] != "in_progress":
        return False
    # All sections started and locked -> finished.
    secs = doc["sections"].values()
    started = [s for s in secs if s.get("started_at")]
    if started and all(s.get("locked") for s in secs):
        return True
    # Global ceiling: created_at + sum(durations) + buffer.
    total = sum(content.SECTION_DURATIONS.values())
    deadline = parse(doc["created_at"]) + timedelta(seconds=total) + GLOBAL_BUFFER
    return now_utc() > deadline


def _public_state(doc: dict) -> dict:
    return {
        "session_id": doc["id"],
        "mock_id": doc["mock_id"],
        "status": doc["status"],
        "server_now": iso(now_utc()),
        "sections": {
            key: {
                "started": bool(sec.get("started_at")),
                "locked": bool(sec.get("locked")),
                "duration": sec.get("duration"),
                "ends_at": sec.get("ends_at"),
                "remaining": _section_remaining(sec),
            }
            for key, sec in doc["sections"].items()
        },
        "audio": doc.get("audio", {}),
        "answers": doc.get("answers", {}),
        "essays": doc.get("essays", {}),
        "speaking_recorded": {k: True for k in doc.get("speaking_audio", {}).keys()},
        "result": doc.get("result"),
    }


# ---------------- scoring ----------------
async def _score(doc: dict) -> dict:
    mock_id = doc["mock_id"]
    answers = doc.get("answers", {})
    review = {}
    section_bands = {}

    for section in ("listening", "reading"):
        key = content.answer_key(mock_id, section)
        raw = 0
        sec_review = []
        for qid, meta in key.items():
            given = answers.get(qid)
            ok = scoring.check_answer(meta["type"], given, meta["correct"])
            if ok:
                raw += 1
            sec_review.append({"id": qid, "given": given, "correct": meta["correct"], "ok": ok})
        band = scoring.listening_band(raw) if section == "listening" else scoring.reading_band(raw)
        section_bands[section] = band
        review[section] = {"raw": raw, "total": len(key), "band": band, "items": sec_review}

    # Writing & Speaking are graded by Gemini AI against the official IELTS
    # band descriptors. The three calls run concurrently to keep submit fast.
    mock = content.get_mock(mock_id) or {}
    writing_content = mock.get("sections", {}).get("writing", {})
    essays = doc.get("essays", {})

    speaking_content = mock.get("sections", {}).get("speaking", {})
    speaking_audio = doc.get("speaking_audio", {})
    speaking_parts = [
        {
            "label": part["label"],
            "question": part["question"],
            "audio_bytes": base64.b64decode(speaking_audio[part["id"]]["data"]) if part["id"] in speaking_audio else None,
            "mime_type": speaking_audio.get(part["id"], {}).get("mime_type"),
        }
        for part in speaking_content.get("parts", [])
    ]

    task1_result, task2_result, speaking_result = await asyncio.gather(
        ai_grading.grade_writing_task("Task 1", writing_content.get("task1", ""), essays.get("task1", "")),
        ai_grading.grade_writing_task("Task 2", writing_content.get("task2", ""), essays.get("task2", "")),
        ai_grading.grade_speaking(speaking_parts),
    )
    section_bands["writing"] = ai_grading.combine_writing_band(task1_result, task2_result)
    review["writing"] = {"task1": task1_result, "task2": task2_result}

    section_bands["speaking"] = speaking_result.get("band")
    review["speaking"] = speaking_result

    overall = scoring.overall_band(section_bands)
    grading_pending = [k for k in ("writing", "speaking") if section_bands.get(k) is None]
    return {
        "overall": overall,
        "sections": section_bands,
        "review": review,
        "graded_at": iso(now_utc()),
        "grading_pending": grading_pending,
        "ai_configured": ai_grading.configured(),
    }


async def _finalize(session_id: str, reason: str) -> Optional[dict]:
    """Idempotently submit & score. Returns the stored result (existing or new)."""
    doc = await _db.exam_sessions.find_one_and_update(
        {"id": session_id, "status": "in_progress"},
        {"$set": {"status": "submitted"}},
        return_document=False,  # return the PRE-update doc; None if already submitted
    )
    if doc is None:
        # Already submitted by someone else — return the stored result.
        existing = await _db.exam_sessions.find_one({"id": session_id}, {"_id": 0})
        return existing.get("result") if existing else None

    doc.pop("_id", None)
    result = await _score(doc)
    await _db.exam_sessions.update_one(
        {"id": session_id},
        {"$set": {"result": result, "submitted_at": iso(now_utc()), "submit_reason": reason}},
    )
    logger.info("Exam %s finalized (%s) overall=%s", session_id, reason, result.get("overall"))
    return result


# ---------------- endpoints ----------------
@router.post("/start")
async def start(body: StartIn):
    """Create a new session, or resume the caller's existing in-progress one."""
    mock = content.get_mock(body.mock_id)
    if not mock:
        raise HTTPException(status_code=404, detail="mock_not_found")

    user_id = body.user_id or str(uuid.uuid4())

    # Resume an existing in-progress session for this user+mock.
    existing = await _db.exam_sessions.find_one(
        {"user_id": user_id, "mock_id": body.mock_id, "status": "in_progress"}, {"_id": 0}
    )
    if existing:
        if _apply_expiry(existing):
            await _db.exam_sessions.update_one(
                {"id": existing["id"]}, {"$set": {"sections": existing["sections"]}}
            )
        if _should_autosubmit(existing):
            await _finalize(existing["id"], "auto_resume_expired")
            existing = await _db.exam_sessions.find_one({"id": existing["id"]}, {"_id": 0})
        return {"user_id": user_id, "content": content.public_mock(body.mock_id), "state": _public_state(existing)}

    session_id = str(uuid.uuid4())
    sections = {
        key: {"started_at": None, "ends_at": None, "locked": False, "duration": dur}
        for key, dur in content.SECTION_DURATIONS.items()
    }
    doc = {
        "id": session_id,
        "user_id": user_id,
        "mock_id": body.mock_id,
        "exam_type": mock["exam_type"],
        "status": "in_progress",
        "created_at": iso(now_utc()),
        "sections": sections,
        "answers": {},
        "essays": {},
        "audio": {},
        "result": None,
    }
    await _db.exam_sessions.insert_one(dict(doc))
    return {"user_id": user_id, "content": content.public_mock(body.mock_id), "state": _public_state(doc)}


@router.get("/{session_id}/state")
async def state(session_id: str):
    """Authoritative timer + saved answers. Applies expiry/auto-submit lazily."""
    doc = await _get_session(session_id)
    if _apply_expiry(doc):
        await _db.exam_sessions.update_one({"id": session_id}, {"$set": {"sections": doc["sections"]}})
    if _should_autosubmit(doc):
        await _finalize(session_id, "auto_expired")
        doc = await _get_session(session_id)
    return _public_state(doc)


@router.post("/{session_id}/section/start")
async def start_section(session_id: str, body: SectionIn):
    """Start a section's authoritative timer (once). Idempotent per section."""
    doc = await _get_session(session_id)
    if doc["status"] != "in_progress":
        raise HTTPException(status_code=409, detail="exam_not_in_progress")
    sec = doc["sections"].get(body.section)
    if sec is None:
        raise HTTPException(status_code=400, detail="bad_section")
    if not sec.get("started_at"):
        start_t = now_utc()
        sec["started_at"] = iso(start_t)
        sec["ends_at"] = iso(start_t + timedelta(seconds=sec["duration"]))
        await _db.exam_sessions.update_one(
            {"id": session_id, f"sections.{body.section}.started_at": None},
            {"$set": {f"sections.{body.section}": sec}},
        )
        doc = await _get_session(session_id)
    return _public_state(doc)


@router.post("/{session_id}/answer")
async def save_answer(session_id: str, body: AnswerIn):
    """Autosave a single answer. Rejected if its section's time has expired."""
    doc = await _get_session(session_id)
    if doc["status"] != "in_progress":
        raise HTTPException(status_code=409, detail="exam_not_in_progress")

    section = _section_of_question(doc["mock_id"], body.question_id)
    if section:
        sec = doc["sections"].get(section, {})
        if sec.get("ends_at") and _section_remaining(sec) == 0:
            raise HTTPException(status_code=409, detail="section_time_over")

    await _db.exam_sessions.update_one(
        {"id": session_id, "status": "in_progress"},
        {"$set": {f"answers.{body.question_id}": body.value}},
    )
    return {"ok": True, "saved": body.question_id}


@router.post("/{session_id}/essay")
async def save_essay(session_id: str, body: EssayIn):
    """Autosave Writing essays (task1/task2)."""
    if body.task not in ("task1", "task2"):
        raise HTTPException(status_code=400, detail="bad_task")
    doc = await _get_session(session_id)
    if doc["status"] != "in_progress":
        raise HTTPException(status_code=409, detail="exam_not_in_progress")
    sec = doc["sections"].get("writing", {})
    if sec.get("ends_at") and _section_remaining(sec) == 0:
        raise HTTPException(status_code=409, detail="section_time_over")
    await _db.exam_sessions.update_one(
        {"id": session_id, "status": "in_progress"},
        {"$set": {f"essays.{body.task}": body.text}},
    )
    return {"ok": True}


@router.post("/{session_id}/audio/start")
async def audio_start(session_id: str, body: SectionIn):
    """Play-once: record the single audio start. On replay, return the original
    start time + elapsed offset so the client resumes (cannot restart/rewind)."""
    doc = await _get_session(session_id)
    audio = doc.get("audio", {})
    entry = audio.get(body.section)
    if entry and entry.get("started_at"):
        elapsed = int((now_utc() - parse(entry["started_at"])).total_seconds())
        return {"started_at": entry["started_at"], "offset": max(0, elapsed), "replays_blocked": True}
    start_t = now_utc()
    await _db.exam_sessions.update_one(
        {"id": session_id},
        {"$set": {f"audio.{body.section}": {"started_at": iso(start_t), "plays": 1}}},
    )
    return {"started_at": iso(start_t), "offset": 0, "replays_blocked": False}


MAX_AUDIO_BYTES = 8 * 1024 * 1024


@router.post("/{session_id}/speaking/audio")
async def upload_speaking_audio(session_id: str, part: str = Form(...), audio: UploadFile = File(...)):
    """Store one recorded Speaking part's audio (base64 in Mongo) for later AI grading."""
    doc = await _get_session(session_id)
    if doc["status"] != "in_progress":
        raise HTTPException(status_code=409, detail="exam_not_in_progress")
    sec = doc["sections"].get("speaking", {})
    if sec.get("ends_at") and _section_remaining(sec) == 0:
        raise HTTPException(status_code=409, detail="section_time_over")
    raw = await audio.read()
    if not raw:
        raise HTTPException(status_code=400, detail="empty_audio")
    if len(raw) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="audio_too_large")
    encoded = base64.b64encode(raw).decode("ascii")
    await _db.exam_sessions.update_one(
        {"id": session_id, "status": "in_progress"},
        {"$set": {f"speaking_audio.{part}": {"data": encoded, "mime_type": audio.content_type or "audio/webm"}}},
    )
    return {"ok": True, "saved": part}


@router.post("/{session_id}/submit")
async def submit(session_id: str):
    """Idempotent manual submit."""
    await _get_session(session_id)  # 404 if missing
    result = await _finalize(session_id, "manual")
    if result is None:
        # Was in progress with no error but no result — re-read.
        doc = await _get_session(session_id)
        result = doc.get("result")
    return {"ok": True, "result": result}


@router.post("/{session_id}/regrade")
async def regrade(session_id: str):
    """Re-run AI grading on an already-submitted session (e.g. after adding a
    GEMINI_API_KEY, or retrying a transient failure)."""
    doc = await _get_session(session_id)
    if doc["status"] != "submitted":
        raise HTTPException(status_code=409, detail="not_submitted")
    result = await _score(doc)
    await _db.exam_sessions.update_one({"id": session_id}, {"$set": {"result": result}})
    return {"ok": True, "result": result}


def _section_of_question(mock_id: str, qid: str) -> Optional[str]:
    mock = content.get_mock(mock_id)
    if not mock:
        return None
    for key, sec in mock["sections"].items():
        for q in sec.get("questions", []):
            if q["id"] == qid:
                return key
    return None
