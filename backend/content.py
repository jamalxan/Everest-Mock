"""Authoritative exam content (IELTS Academic).

The correct answers live here on the server and are NEVER sent to the client.
`public_mock()` returns the same structure with every `correct` key removed and
the section timings the engine should enforce.

A flexible question shape is used so new types can be added without new tables:
    { "id", "type", "text", "options"?, "correct"?, ... }
where `type` is one of:
    mcq      — options: [str, ...], correct: index into options
    tfng     — True/False/Not Given, options fixed, correct: index (0/1/2)
    matching — match a paragraph/item to a shared heading list, correct: index
    gap      — free-text short answer, correct: [acceptable strings, ...]
               (case-insensitive, trimmed exact match against any variant)
Auto-scored types must expose a `correct` value; Writing/Speaking are graded
separately by ai_grading.py (Gemini).
"""
import copy

# Section durations the server enforces (seconds).
SECTION_DURATIONS = {
    "listening": 30 * 60,
    "reading": 60 * 60,
    "writing": 60 * 60,
    "speaking": 14 * 60,
}

SECTION_ORDER = ["listening", "reading", "writing", "speaking"]

_READING_HEADINGS = [
    "A surprising discovery that changed scientific understanding",
    "The remarkable scale of an insect-built structure",
    "Applying nature's design to human buildings",
]

MOCKS = {
    "full-8": {
        "id": "full-8",
        "title": "Full Mock #8",
        "type": "Academic",
        "exam_type": "ielts_academic",
        "sections": {
            "listening": {
                "audioLabel": "Section 1 — A phone call about community centre membership",
                # No pre-recorded file is shipped with this demo; the client
                # reads this script aloud once via the browser's speech
                # synthesis (Web Speech API), enforcing the same play-once
                # rule as a real recording would.
                "audioScript": (
                    "Staff: Good afternoon, Riverside Community Centre, how can I help you? "
                    "Caller: Hi, I would like to ask about becoming a member, please. "
                    "Staff: Of course. We are open from six a.m. until nine p.m. on weekdays. "
                    "Caller: And what about the membership fee? "
                    "Staff: The annual fee for adults is sixty dollars, but students pay less. "
                    "Caller: Good to know. Is the swimming pool open every day? "
                    "Staff: Yes, except Wednesdays, when we close it for cleaning. "
                    "Caller: And how many books can members borrow from the library? "
                    "Staff: Members can borrow up to five items at a time, for two whole weeks. "
                    "Caller: Perfect. Could I get the centre's postcode for our records? "
                    "Staff: Yes, it's S W 1, 4 R T. "
                    "Caller: Thank you so much! "
                    "Staff: You're welcome, have a nice day."
                ),
                "questions": [
                    {"id": "l1", "type": "gap", "text": "The centre is open until ______ on weekdays.",
                     "correct": ["9 pm", "9pm", "nine pm", "9", "nine"]},
                    {"id": "l2", "type": "gap", "text": "The annual membership fee for adults is $______.",
                     "correct": ["60", "sixty", "$60"]},
                    {"id": "l3", "type": "gap", "text": "The swimming pool is closed on ______.",
                     "correct": ["wednesday", "wednesdays"]},
                    {"id": "l4", "type": "gap", "text": "Members can borrow up to ______ items from the library.",
                     "correct": ["5", "five"]},
                    {"id": "l5", "type": "mcq", "text": "How long can members keep a borrowed item?",
                     "options": ["One week", "Two weeks", "Three weeks", "One month"], "correct": 1},
                    {"id": "l6", "type": "gap", "text": "The centre's postcode is ______.",
                     "correct": ["sw1 4rt", "sw14rt"]},
                ],
            },
            "reading": {
                "passageTitle": "The Architecture of Termite Mounds",
                "passage": "Termite mounds are among the most remarkable structures built by any non-human species. Despite being constructed by insects only a few millimetres long, these towers can reach heights of several metres and remain standing for decades. The internal architecture of a mound is a sophisticated ventilation system. As the colony metabolises, it generates heat and carbon dioxide, which must be removed to keep conditions stable for the millions of termites within.\n\nScientists once believed that mounds worked like chimneys, with warm air rising and escaping through a hole at the top. However, more recent research has shown that many mounds are in fact closed at the top. Instead, the structure relies on daily temperature swings between day and night. During the day, the outer walls heat up, driving air upward through the outer channels; at night the process reverses. This oscillating flow gradually flushes stale air out and draws fresh air in, without any single permanent opening.\n\nEngineers have begun to study these structures for inspiration. Buildings modelled on termite ventilation can maintain comfortable internal temperatures while using a fraction of the energy required by conventional air conditioning. The principle is elegantly simple: rather than fighting the external climate, the design works with the natural rhythm of heating and cooling.",
                "headings": _READING_HEADINGS,
                "questions": [
                    {"id": "r1", "type": "mcq", "text": "What is the main function of a termite mound's internal architecture?", "options": ["Storing food", "Ventilation and temperature control", "Protection from predators", "Water collection"], "correct": 1},
                    {"id": "r2", "type": "mcq", "text": "What did scientists originally believe about how mounds worked?", "options": ["They worked like chimneys", "They were solid throughout", "They stored cold air underground", "They had no airflow"], "correct": 0},
                    {"id": "r3", "type": "tfng", "text": "All termite mounds have an opening at the top that lets warm air escape.",
                     "options": ["True", "False", "Not Given"], "correct": 1},
                    {"id": "r4", "type": "tfng", "text": "Engineers have found no practical use for studying termite mounds.",
                     "options": ["True", "False", "Not Given"], "correct": 1},
                    {"id": "r5", "type": "gap", "text": "Airflow in many mounds is driven by daily ______ swings between day and night.",
                     "correct": ["temperature", "temperature swings"]},
                    {"id": "r6", "type": "matching", "text": "Which heading best fits Paragraph 1?", "options": _READING_HEADINGS, "correct": 1},
                    {"id": "r7", "type": "matching", "text": "Which heading best fits Paragraph 2?", "options": _READING_HEADINGS, "correct": 0},
                    {"id": "r8", "type": "matching", "text": "Which heading best fits Paragraph 3?", "options": _READING_HEADINGS, "correct": 2},
                ],
            },
            "writing": {
                "task1": "The chart below shows the number of students who took the IELTS mock exam on Vocably Mock over six months. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
                "task2": "Some people believe that practising under exam conditions is the best way to prepare for a test, while others think that relaxed, untimed study is more effective. Discuss both views and give your own opinion. Write at least 250 words.",
            },
            "speaking": {
                "parts": [
                    {"id": "s1", "label": "Part 1 — Introduction", "question": "Let's talk about your hometown. Where are you from, and what do you like most about it?"},
                    {"id": "s2", "label": "Part 2 — Cue card", "question": "Describe a goal you worked hard to achieve. You should say: what it was, how you prepared, what difficulties you faced, and how you felt when you achieved it."},
                    {"id": "s3", "label": "Part 3 — Discussion", "question": "Do you think setting ambitious goals is always a good idea? Why or why not?"},
                ],
            },
        },
    }
}


def get_mock(mock_id: str):
    return MOCKS.get(mock_id)


def answer_key(mock_id: str, section: str) -> dict:
    """{question_id: {"type": ..., "correct": ...}} for an auto-scored section, or {}."""
    mock = MOCKS.get(mock_id)
    if not mock:
        return {}
    sec = mock["sections"].get(section, {})
    key = {}
    for q in sec.get("questions", []):
        if "correct" in q:
            key[q["id"]] = {"type": q.get("type", "mcq"), "correct": q["correct"]}
    return key


def public_mock(mock_id: str):
    """Same content as get_mock() but with every `correct` answer stripped,
    plus the server-enforced section durations."""
    mock = MOCKS.get(mock_id)
    if not mock:
        return None
    pub = copy.deepcopy(mock)
    for sec in pub["sections"].values():
        for q in sec.get("questions", []):
            q.pop("correct", None)
    pub["durations"] = SECTION_DURATIONS
    pub["order"] = SECTION_ORDER
    return pub
