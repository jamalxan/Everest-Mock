"""Gemini-based AI grading for IELTS Writing and Speaking.

Grades against the official public IELTS band descriptors (Task
Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical
Range & Accuracy for Writing; Fluency & Coherence, Lexical Resource,
Grammatical Range & Accuracy, Pronunciation for Speaking).

Requires GEMINI_API_KEY (see .env.example — free tier at
https://aistudio.google.com/apikey). When the key is missing or a call
fails, callers get an explicit {"error": ...} result instead of a silent
fake score, so the exam engine can surface real state to the user.
"""
import os
import json
import base64
import logging
from typing import Any, Dict, List, Optional

import httpx

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.0-flash")
GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
REQUEST_TIMEOUT = 45.0


def configured() -> bool:
    return bool(GEMINI_API_KEY)


def round_half(x: float) -> float:
    """Round to the nearest 0.5, IELTS-style band granularity."""
    return round(float(x) * 2) / 2


def clamp_band(x: Any) -> Optional[float]:
    try:
        return max(0.0, min(9.0, round_half(x)))
    except (TypeError, ValueError):
        return None


_CRITERION_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "band": {"type": "NUMBER"},
        "comment": {"type": "STRING"},
    },
    "required": ["band", "comment"],
}

_WRITING_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "band": {"type": "NUMBER"},
        "criteria": {
            "type": "OBJECT",
            "properties": {
                "task_achievement": _CRITERION_SCHEMA,
                "coherence_cohesion": _CRITERION_SCHEMA,
                "lexical_resource": _CRITERION_SCHEMA,
                "grammar": _CRITERION_SCHEMA,
            },
            "required": ["task_achievement", "coherence_cohesion", "lexical_resource", "grammar"],
        },
        "strengths": {"type": "ARRAY", "items": {"type": "STRING"}},
        "improvements": {"type": "ARRAY", "items": {"type": "STRING"}},
        "overall_comment": {"type": "STRING"},
    },
    "required": ["band", "criteria", "strengths", "improvements", "overall_comment"],
}

_SPEAKING_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "band": {"type": "NUMBER"},
        "criteria": {
            "type": "OBJECT",
            "properties": {
                "fluency_coherence": _CRITERION_SCHEMA,
                "lexical_resource": _CRITERION_SCHEMA,
                "grammar": _CRITERION_SCHEMA,
                "pronunciation": _CRITERION_SCHEMA,
            },
            "required": ["fluency_coherence", "lexical_resource", "grammar", "pronunciation"],
        },
        "strengths": {"type": "ARRAY", "items": {"type": "STRING"}},
        "improvements": {"type": "ARRAY", "items": {"type": "STRING"}},
        "overall_comment": {"type": "STRING"},
        "transcript": {"type": "STRING"},
    },
    "required": ["band", "criteria", "strengths", "improvements", "overall_comment", "transcript"],
}


async def _generate(parts: List[dict], schema: dict) -> Dict[str, Any]:
    if not configured():
        return {"error": "gemini_not_configured"}
    url = GEMINI_ENDPOINT.format(model=GEMINI_MODEL)
    body = {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": schema,
            "temperature": 0.2,
        },
    }
    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.post(url, params={"key": GEMINI_API_KEY}, json=body)
        resp.raise_for_status()
        data = resp.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        if "band" in parsed:
            parsed["band"] = clamp_band(parsed["band"])
        return parsed
    except Exception as e:  # noqa: BLE001 — surface any failure as a graded "error", never a 500.
        logger.warning("Gemini grading call failed: %s", e)
        return {"error": "gemini_request_failed", "detail": str(e)}


_WRITING_PROMPT = """You are a certified IELTS examiner. Grade the following IELTS Writing {task_name} \
response strictly according to the official public IELTS Writing band descriptors (Task Achievement/Response, \
Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy). Be precise, fair and consistent — \
do not inflate the score. Bands must be in the range 0-9 in 0.5 steps. Word count and task fulfilment matter. \
Give concrete, actionable feedback that references the candidate's own words where useful. Respond only via \
the given JSON schema.

TASK PROMPT:
{prompt}

CANDIDATE RESPONSE:
{text}
"""


async def grade_writing_task(task_name: str, prompt: str, text: str) -> Dict[str, Any]:
    if not text or not text.strip():
        return {"error": "not_attempted"}
    content = _WRITING_PROMPT.format(task_name=task_name, prompt=prompt, text=text)
    return await _generate([{"text": content}], _WRITING_SCHEMA)


def combine_writing_band(task1: Optional[dict], task2: Optional[dict]) -> Optional[float]:
    """Task 2 counts roughly twice as much as Task 1, per common IELTS weighting."""
    b1 = task1.get("band") if task1 else None
    b2 = task2.get("band") if task2 else None
    if b1 is None and b2 is None:
        return None
    if b1 is None:
        return clamp_band(b2)
    if b2 is None:
        return clamp_band(b1)
    return clamp_band((float(b1) + 2 * float(b2)) / 3)


_SPEAKING_PROMPT = """You are a certified IELTS examiner. Listen to the candidate's spoken responses for all \
Speaking parts (attached as audio clips) and grade holistically according to the official public IELTS Speaking \
band descriptors (Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation). Be \
precise, fair and consistent — do not inflate the score. Bands must be in the range 0-9 in 0.5 steps. Also \
produce a plain-text transcript of everything the candidate said, labelled by part. Respond only via the given \
JSON schema.

PART QUESTIONS:
{questions}
"""


async def grade_speaking(parts: List[Dict[str, Any]]) -> Dict[str, Any]:
    """parts: [{"label", "question", "audio_bytes": bytes|None, "mime_type": str|None}]"""
    audio_parts = [p for p in parts if p.get("audio_bytes")]
    if not audio_parts:
        return {"error": "not_attempted"}
    questions_block = "\n".join(f"- {p['label']}: {p['question']}" for p in parts)
    content_parts: List[dict] = [{"text": _SPEAKING_PROMPT.format(questions=questions_block)}]
    for p in audio_parts:
        content_parts.append({"text": f"\nAudio for {p['label']} ({p['question']}):"})
        content_parts.append({
            "inline_data": {
                "mime_type": p.get("mime_type") or "audio/webm",
                "data": base64.b64encode(p["audio_bytes"]).decode("ascii"),
            }
        })
    return await _generate(content_parts, _SPEAKING_SCHEMA)
