"""IELTS Academic raw-score -> band-score conversion.

These tables are the widely published approximate conversions for the
Academic Listening and Academic Reading papers (40 questions each). They are
intentionally kept as explicit ranges so they are easy to audit and swap out
for a different exam (Multilevel/CEFR) later.

Overall band = average of the four section bands, rounded with the official
IELTS half-band rule (.25 rounds up to .5, .75 rounds up to the next whole).
"""
import math
from typing import Any, Optional

# (min_raw, max_raw, band) — Academic Listening, out of 40
LISTENING_TABLE = [
    (39, 40, 9.0),
    (37, 38, 8.5),
    (35, 36, 8.0),
    (32, 34, 7.5),
    (30, 31, 7.0),
    (26, 29, 6.5),
    (23, 25, 6.0),
    (18, 22, 5.5),
    (16, 17, 5.0),
    (13, 15, 4.5),
    (10, 12, 4.0),
    (6, 9, 3.5),
    (4, 5, 3.0),
    (3, 3, 2.5),
    (2, 2, 2.0),
    (1, 1, 1.0),
    (0, 0, 0.0),
]

# (min_raw, max_raw, band) — Academic Reading, out of 40
READING_TABLE = [
    (39, 40, 9.0),
    (37, 38, 8.5),
    (35, 36, 8.0),
    (33, 34, 7.5),
    (30, 32, 7.0),
    (27, 29, 6.5),
    (23, 26, 6.0),
    (19, 22, 5.5),
    (15, 18, 5.0),
    (13, 14, 4.5),
    (10, 12, 4.0),
    (8, 9, 3.5),
    (6, 7, 3.0),
    (4, 5, 2.5),
    (3, 3, 2.0),
    (1, 2, 1.0),
    (0, 0, 0.0),
]


def _lookup(table, raw: int) -> float:
    raw = max(0, int(raw))
    for lo, hi, band in table:
        if lo <= raw <= hi:
            return band
    # raw above table max -> top band
    return table[0][2]


def listening_band(raw_correct: int) -> float:
    """Academic Listening raw (0..40) -> band."""
    return _lookup(LISTENING_TABLE, raw_correct)


def reading_band(raw_correct: int) -> float:
    """Academic Reading raw (0..40) -> band."""
    return _lookup(READING_TABLE, raw_correct)


def round_overall(avg: float) -> float:
    """Official IELTS rounding of an averaged band.

    .25 rounds up to .5, .75 rounds up to the next whole band.
    """
    base = math.floor(avg)
    frac = avg - base
    if frac < 0.25:
        return float(base)
    elif frac < 0.75:
        return base + 0.5
    else:
        return float(base + 1)


def check_answer(qtype: str, given: Any, correct: Any) -> bool:
    """Type-aware answer comparison. mcq/tfng/matching are index equality;
    gap is a case-insensitive, trimmed match against any accepted variant."""
    if qtype == "gap":
        if not isinstance(given, str) or not given.strip():
            return False
        norm = given.strip().lower()
        variants = correct if isinstance(correct, list) else [correct]
        return any(norm == str(v).strip().lower() for v in variants)
    return given == correct


def overall_band(section_bands: dict) -> Optional[float]:
    """Average the available section bands and apply IELTS rounding.

    section_bands: e.g. {"listening": 8.5, "reading": 7.0, "writing": 7.0, "speaking": 7.0}
    Sections whose band is None (e.g. Writing/Speaking still pending AI/manual
    grading) are excluded so a partial overall can still be shown.
    """
    vals = [b for b in section_bands.values() if b is not None]
    if not vals:
        return None
    return round_overall(sum(vals) / len(vals))
