// Thin client for the server-authoritative exam engine.
// Base URL comes from REACT_APP_BACKEND_URL (deployment) and falls back to
// same-origin in dev. All exam routes live under /api/exam.

const BASE = (process.env.REACT_APP_BACKEND_URL || "").replace(/\/$/, "");

async function req(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let detail;
    try { detail = (await res.json()).detail; } catch { /* noop */ }
    const err = new Error(detail || `HTTP ${res.status}`);
    err.status = res.status;
    err.detail = detail;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

// Stable per-device user id so sessions can be resumed after a refresh.
export function getUserId() {
  let id = null;
  try { id = localStorage.getItem("ev_user_id"); } catch { /* noop */ }
  if (!id) {
    id = (crypto.randomUUID && crypto.randomUUID()) || `u_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    try { localStorage.setItem("ev_user_id", id); } catch { /* noop */ }
  }
  return id;
}

async function uploadAudio(sessionId, part, blob) {
  const form = new FormData();
  form.append("part", part);
  form.append("audio", blob, `${part}.webm`);
  const res = await fetch(`${BASE}/api/exam/${sessionId}/speaking/audio`, { method: "POST", body: form });
  if (!res.ok) {
    let detail;
    try { detail = (await res.json()).detail; } catch { /* noop */ }
    const err = new Error(detail || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const examApi = {
  start: (mockId = "full-8") =>
    req("/api/exam/start", { method: "POST", body: { mock_id: mockId, user_id: getUserId() } }),
  state: (sessionId) => req(`/api/exam/${sessionId}/state`),
  startSection: (sessionId, section) =>
    req(`/api/exam/${sessionId}/section/start`, { method: "POST", body: { section } }),
  saveAnswer: (sessionId, questionId, value) =>
    req(`/api/exam/${sessionId}/answer`, { method: "POST", body: { question_id: questionId, value } }),
  saveEssay: (sessionId, task, text) =>
    req(`/api/exam/${sessionId}/essay`, { method: "POST", body: { task, text } }),
  audioStart: (sessionId, section) =>
    req(`/api/exam/${sessionId}/audio/start`, { method: "POST", body: { section } }),
  uploadSpeakingAudio: uploadAudio,
  submit: (sessionId) => req(`/api/exam/${sessionId}/submit`, { method: "POST" }),
  regrade: (sessionId) => req(`/api/exam/${sessionId}/regrade`, { method: "POST" }),
};
