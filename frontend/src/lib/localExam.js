// Client-side fallback engine. Used only when the backend exam API is
// unreachable (e.g. running the frontend alone, or before the server is
// deployed). It mirrors the examApi method signatures and the server's
// response shapes, and persists to localStorage so refresh/resume still work.
//
// This is NOT server-authoritative — it's a demo mode. The real exam should run
// against the backend (examApi). Scoring here reuses the same IELTS tables.
import { DEMO_MOCK } from "@/data/demo";

const DURATIONS = { listening: 30 * 60, reading: 60 * 60, writing: 60 * 60, speaking: 14 * 60 };
const ORDER = ["listening", "reading", "writing", "speaking"];
const KEY = "ev_local_exam";

// ---- IELTS Academic raw -> band (mirrors backend/scoring.py) ----
const L_TABLE = [[39,40,9],[37,38,8.5],[35,36,8],[32,34,7.5],[30,31,7],[26,29,6.5],[23,25,6],[18,22,5.5],[16,17,5],[13,15,4.5],[10,12,4],[6,9,3.5],[4,5,3],[3,3,2.5],[2,2,2],[1,1,1],[0,0,0]];
const R_TABLE = [[39,40,9],[37,38,8.5],[35,36,8],[33,34,7.5],[30,32,7],[27,29,6.5],[23,26,6],[19,22,5.5],[15,18,5],[13,14,4.5],[10,12,4],[8,9,3.5],[6,7,3],[4,5,2.5],[3,3,2],[1,2,1],[0,0,0]];
const lookup = (table, raw) => { raw = Math.max(0, raw | 0); for (const [lo, hi, b] of table) if (raw >= lo && raw <= hi) return b; return table[0][2]; };
function roundOverall(avg) { const base = Math.floor(avg); const f = avg - base; if (f < 0.25) return base; if (f < 0.75) return base + 0.5; return base + 1; }
function overallBand(bands) { const v = Object.values(bands).filter((b) => b != null); if (!v.length) return null; return roundOverall(v.reduce((a, b) => a + b, 0) / v.length); }

const nowMs = () => Date.now();
const iso = (ms) => new Date(ms).toISOString();
const parseMs = (s) => (s ? new Date(s).getTime() : null);

function load() {
  try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}
function save(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* noop */ }
}

function publicContent() {
  const mock = DEMO_MOCK;
  const sections = {};
  for (const [key, sec] of Object.entries(mock.sections)) {
    const copy = JSON.parse(JSON.stringify(sec));
    if (copy.questions) copy.questions.forEach((q) => { delete q.correct; });
    sections[key] = copy;
  }
  return { id: mock.id, title: mock.title, type: mock.type, exam_type: "ielts_academic", sections, durations: DURATIONS, order: ORDER };
}

function answerKey(section) {
  const sec = DEMO_MOCK.sections[section] || {};
  const key = {};
  (sec.questions || []).forEach((q) => { if (q.correct !== undefined) key[q.id] = { type: q.type || "mcq", correct: q.correct }; });
  return key;
}

// Mirrors backend/scoring.py::check_answer — gap is a case-insensitive,
// trimmed match against any accepted variant; everything else is index equality.
function checkAnswer(type, given, correct) {
  if (type === "gap") {
    if (typeof given !== "string" || !given.trim()) return false;
    const norm = given.trim().toLowerCase();
    const variants = Array.isArray(correct) ? correct : [correct];
    return variants.some((v) => String(v).trim().toLowerCase() === norm);
  }
  return given === correct;
}

function sectionOfQuestion(qid) {
  for (const [key, sec] of Object.entries(DEMO_MOCK.sections)) {
    if ((sec.questions || []).some((q) => q.id === qid)) return key;
  }
  return null;
}

function remaining(sec) {
  const ends = parseMs(sec.ends_at);
  if (!ends) return null;
  return Math.max(0, Math.floor((ends - nowMs()) / 1000));
}

function applyExpiry(s) {
  for (const sec of Object.values(s.sections)) {
    if (sec.ends_at && !sec.locked && remaining(sec) === 0) sec.locked = true;
  }
}

function shouldAutoSubmit(s) {
  if (s.status !== "in_progress") return false;
  const secs = Object.values(s.sections);
  const started = secs.filter((x) => x.started_at);
  if (started.length && secs.every((x) => x.locked)) return true;
  const total = Object.values(DURATIONS).reduce((a, b) => a + b, 0);
  return nowMs() > parseMs(s.created_at) + (total + 30 * 60) * 1000;
}

function score(s) {
  const review = {};
  const bands = {};
  for (const section of ["listening", "reading"]) {
    const key = answerKey(section);
    let raw = 0;
    const items = [];
    for (const [qid, meta] of Object.entries(key)) {
      const given = s.answers[qid];
      const ok = checkAnswer(meta.type, given, meta.correct);
      if (ok) raw += 1;
      items.push({ id: qid, given: given ?? null, correct: meta.correct, ok });
    }
    const band = section === "listening" ? lookup(L_TABLE, raw) : lookup(R_TABLE, raw);
    bands[section] = band;
    review[section] = { raw, total: Object.keys(key).length, band, items };
  }
  bands.writing = null;
  bands.speaking = null;
  return { overall: overallBand(bands), sections: bands, review, graded_at: iso(nowMs()), grading_pending: ["writing", "speaking"], demo: true };
}

function publicState(s) {
  const sections = {};
  for (const [key, sec] of Object.entries(s.sections)) {
    sections[key] = { started: !!sec.started_at, locked: !!sec.locked, duration: sec.duration, ends_at: sec.ends_at, remaining: remaining(sec) };
  }
  return { session_id: s.id, mock_id: s.mock_id, status: s.status, server_now: iso(nowMs()), sections, audio: s.audio || {}, answers: s.answers || {}, essays: s.essays || {}, result: s.result || null };
}

function freshSession(mockId) {
  const sections = {};
  for (const [key, dur] of Object.entries(DURATIONS)) sections[key] = { started_at: null, ends_at: null, locked: false, duration: dur };
  return { id: `local_${Date.now()}`, user_id: "local", mock_id: mockId, status: "in_progress", created_at: iso(nowMs()), sections, answers: {}, essays: {}, audio: {}, result: null };
}

async function start() {
  let s = load();
  if (!s || s.status !== "in_progress") {
    // Resume a finished session's result if it exists; otherwise start fresh.
    if (s && s.status !== "in_progress") {
      return { user_id: "local", content: publicContent(), state: publicState(s), demo: true };
    }
    s = freshSession(DEMO_MOCK.id);
    save(s);
  } else {
    applyExpiry(s);
    if (shouldAutoSubmit(s)) { s.status = "submitted"; s.result = score(s); }
    save(s);
  }
  return { user_id: "local", content: publicContent(), state: publicState(s), demo: true };
}

async function state() {
  const s = load();
  if (!s) throw new Error("no_local_session");
  applyExpiry(s);
  if (shouldAutoSubmit(s) && s.status === "in_progress") { s.status = "submitted"; s.result = score(s); }
  save(s);
  return publicState(s);
}

async function startSection(_sid, section) {
  const s = load();
  const sec = s.sections[section];
  if (sec && !sec.started_at) {
    const t = nowMs();
    sec.started_at = iso(t);
    sec.ends_at = iso(t + sec.duration * 1000);
    save(s);
  }
  return publicState(s);
}

async function saveAnswer(_sid, qid, value) {
  const s = load();
  if (s.status !== "in_progress") { const e = new Error("exam_not_in_progress"); e.status = 409; throw e; }
  const section = sectionOfQuestion(qid);
  if (section && remaining(s.sections[section]) === 0) { const e = new Error("section_time_over"); e.status = 409; throw e; }
  s.answers[qid] = value;
  save(s);
  return { ok: true };
}

async function saveEssay(_sid, task, text) {
  const s = load();
  if (s.status !== "in_progress") { const e = new Error("exam_not_in_progress"); e.status = 409; throw e; }
  s.essays[task] = text;
  save(s);
  return { ok: true };
}

async function audioStart(_sid, section) {
  const s = load();
  const entry = (s.audio || {})[section];
  if (entry && entry.started_at) {
    const elapsed = Math.floor((nowMs() - parseMs(entry.started_at)) / 1000);
    return { started_at: entry.started_at, offset: Math.max(0, elapsed), replays_blocked: true };
  }
  s.audio = s.audio || {};
  s.audio[section] = { started_at: iso(nowMs()), plays: 1 };
  save(s);
  return { started_at: s.audio[section].started_at, offset: 0, replays_blocked: false };
}

async function submit() {
  const s = load();
  if (s.status !== "in_progress") return { ok: true, result: s.result };
  s.status = "submitted";
  s.result = score(s);
  save(s);
  return { ok: true, result: s.result };
}

export function clearLocalExam() {
  try { localStorage.removeItem(KEY); } catch { /* noop */ }
}

// No backend in demo mode — audio can't be sent anywhere for AI grading, but we
// still resolve so the recording UI doesn't treat this as an error.
async function uploadSpeakingAudio() {
  return { ok: true, saved: null, local: true };
}

async function regrade() {
  const s = load();
  return { ok: true, result: s?.result || null };
}

export const localExam = { start, state, startSection, saveAnswer, saveEssay, audioStart, uploadSpeakingAudio, submit, regrade, isLocal: true };
