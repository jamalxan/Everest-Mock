import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Headphones, BookOpen, PenLine, Mic, Check, Clock, ChevronLeft, ChevronRight, Play, Square, Circle, Loader2, AlertTriangle, Lock } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useI18n } from "@/i18n/i18n";
import { examApi } from "@/lib/api";
import { localExam } from "@/lib/localExam";
import { cn } from "@/lib/utils";

const SECTION_ICONS = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic };

function fmt(s) {
  s = Math.max(0, Math.floor(s));
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${m}:${ss}`;
}

export default function TestInterface() {
  const { t } = useI18n();
  const navigate = useNavigate();

  // --- server-synced state ---
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [content, setContent] = useState(null); // { sections, order, durations }
  const [order, setOrder] = useState([]);
  const [sections, setSections] = useState({}); // server meta: started/locked/remaining/ends_at
  const [status, setStatus] = useState("in_progress");
  const [answers, setAnswers] = useState({});
  const [essays, setEssays] = useState({});
  const [audio, setAudio] = useState({});

  // --- local UI state ---
  const [secIndex, setSecIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [remaining, setRemaining] = useState(0); // display seconds for active section
  const [recording, setRecording] = useState(false);
  const [speakingPart, setSpeakingPart] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const pollRef = useRef(null);
  const tickRef = useRef(null);
  const saveTimers = useRef({});
  const engineRef = useRef(examApi); // swapped to localExam if the backend is unreachable
  const [demoMode, setDemoMode] = useState(false);

  const activeKey = order[secIndex];
  const sectionData = content && activeKey ? content.sections[activeKey] : null;
  const activeMeta = activeKey ? sections[activeKey] : null;
  const locked = Boolean(activeMeta?.locked) || status !== "in_progress";

  // Merge a fresh server state snapshot into local state.
  const applyState = useCallback((st, { mergeAnswers = false } = {}) => {
    setStatus(st.status);
    setSections(st.sections || {});
    setAudio(st.audio || {});
    if (mergeAnswers) {
      setAnswers((a) => ({ ...(st.answers || {}), ...a }));
      setEssays((e) => ({ ...(st.essays || {}), ...e }));
    }
    return st;
  }, []);

  // ----- bootstrap: start or resume the session -----
  useEffect(() => {
    let alive = true;
    (async () => {
      // Try the server-authoritative backend; fall back to the local demo
      // engine if it's unreachable (network error / 404 / not deployed).
      let res;
      try {
        res = await examApi.start("full-8");
        engineRef.current = examApi;
      } catch (e) {
        try {
          res = await localExam.start("full-8");
          engineRef.current = localExam;
          if (alive) setDemoMode(true);
        } catch (e2) {
          if (alive) { setError(e.message || "start_failed"); setLoading(false); }
          return;
        }
      }
      try {
        if (!alive) return;
        setSessionId(res.state.session_id);
        setContent(res.content);
        setOrder(res.content.order);
        setAnswers(res.state.answers || {});
        setEssays(res.state.essays || {});
        applyState(res.state);
        if (res.state.status !== "in_progress") {
          // Already finished (resumed an expired/submitted session) -> result.
          goToResult(res.state.session_id);
          return;
        }
        setLoading(false);
      } catch (e) {
        if (alive) { setError(e.message || "start_failed"); setLoading(false); }
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToResult = useCallback(async (sid) => {
    try {
      const r = await engineRef.current.submit(sid); // idempotent — returns stored result
      if (r?.result) sessionStorage.setItem("ev_last_result", JSON.stringify(r.result));
    } catch { /* noop */ }
    navigate("/result");
  }, [navigate]);

  // ----- ensure the active section's server timer is running on entry -----
  useEffect(() => {
    if (!sessionId || !activeKey || status !== "in_progress") return;
    const meta = sections[activeKey];
    if (meta && !meta.started) {
      engineRef.current.startSection(sessionId, activeKey).then((st) => {
        applyState(st);
        const r = st.sections[activeKey]?.remaining;
        if (typeof r === "number") setRemaining(r);
      }).catch(() => {});
    } else if (meta && typeof meta.remaining === "number") {
      setRemaining(meta.remaining);
    }
    setQIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, activeKey]);

  // ----- 1s display tick (display only; server stays authoritative) -----
  useEffect(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    if (status !== "in_progress" || locked) return;
    tickRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) { syncNow(); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(tickRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, locked, activeKey]);

  // ----- periodic reconcile with the server (corrects drift, picks up locks/auto-submit) -----
  const syncNow = useCallback(async () => {
    if (!sessionId) return;
    try {
      const st = await engineRef.current.state(sessionId);
      applyState(st);
      if (st.status !== "in_progress") { goToResult(sessionId); return; }
      const r = st.sections[order[secIndex]]?.remaining;
      if (typeof r === "number") setRemaining(r);
    } catch { /* keep local countdown on transient errors */ }
  }, [sessionId, order, secIndex, applyState, goToResult]);

  useEffect(() => {
    if (!sessionId || status !== "in_progress") return;
    pollRef.current = setInterval(syncNow, 10000);
    return () => clearInterval(pollRef.current);
  }, [sessionId, status, syncNow]);

  // ----- autosave: answers (immediate) -----
  const setAns = (qid, val) => {
    setAnswers((a) => ({ ...a, [qid]: val }));
    if (!sessionId) return;
    engineRef.current.saveAnswer(sessionId, qid, val).catch((e) => {
      if (e.status === 409) syncNow(); // section time over -> reconcile & lock UI
    });
  };

  // ----- autosave: essays (debounced) -----
  const setEssay = (task, text) => {
    setEssays((e) => ({ ...e, [task]: text }));
    if (!sessionId) return;
    clearTimeout(saveTimers.current[task]);
    saveTimers.current[task] = setTimeout(() => {
      engineRef.current.saveEssay(sessionId, task, text).catch((e) => { if (e.status === 409) syncNow(); });
    }, 1200);
  };

  // ----- audio play-once -----
  const audioStarted = Boolean(audio[activeKey]?.started_at);
  const playAudio = () => {
    if (!sessionId || audioStarted) return;
    engineRef.current.audioStart(sessionId, activeKey).then((res) => {
      setAudio((a) => ({ ...a, [activeKey]: { started_at: res.started_at } }));
    }).catch(() => {});
  };

  // ----- submit -----
  const handleSubmit = async () => {
    if (!sessionId || submitting) return;
    setSubmitting(true);
    try {
      const r = await engineRef.current.submit(sessionId);
      if (r?.result) sessionStorage.setItem("ev_last_result", JSON.stringify(r.result));
      navigate("/result");
    } catch (e) {
      setError(e.message || "submit_failed");
      setSubmitting(false);
    }
  };

  const questions = useMemo(() => sectionData?.questions || [], [sectionData]);
  const answeredCount = useMemo(() => questions.filter((q) => answers[q.id] !== undefined).length, [questions, answers]);
  const wordCount = (essays.task2 || "").trim() ? (essays.task2 || "").trim().split(/\s+/).length : 0;

  const sectionTabAnswered = (key) => {
    const qs = content?.sections[key]?.questions || [];
    if (!qs.length) return false;
    return qs.every((q) => answers[q.id] !== undefined);
  };

  // ---------- loading / error ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-ev-navy900 text-white grid place-items-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-ev-gold" />
          <p className="mt-3 text-sm text-white/60">{t("test.loading")}</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-ev-navy900 text-white grid place-items-center px-6">
        <div className="text-center max-w-sm">
          <AlertTriangle className="mx-auto h-9 w-9 text-ev-rose" />
          <p className="mt-3 font-display text-lg">{t("test.errorTitle")}</p>
          <p className="mt-1 text-sm text-white/55">{t("test.errorSub")}</p>
          <p className="mt-2 text-xs text-white/35 break-all">{String(error)}</p>
          <Button onClick={() => window.location.reload()} className="mt-5 bg-ev-gold text-white hover:bg-ev-gold600">{t("test.retry")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ev-navy900 text-white flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ev-navy800/95 backdrop-blur">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Logo compact />
          <div className="hidden md:flex items-center gap-1">
            {order.map((key, i) => {
              const Icon = SECTION_ICONS[key];
              const m = sections[key];
              return (
                <button key={key} data-testid={`test-section-${key}`} onClick={() => setSecIndex(i)}
                  className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                    i === secIndex ? "bg-ev-gold text-white" : "text-white/65 hover:text-white hover:bg-white/5")}>
                  {m?.locked ? <Lock className="h-3.5 w-3.5" /> : sectionTabAnswered(key) ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  {t(`bands.${key}`)}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            <span data-testid="test-timer" className={cn("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-display text-sm tabular-nums",
              locked ? "bg-white/5 text-white/50" : remaining < 60 ? "bg-ev-rose/20 text-ev-rose" : "bg-white/5 text-white")}>
              {locked ? <Lock className="h-4 w-4" /> : <Clock className="h-4 w-4" />} {fmt(remaining)}
            </span>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button data-testid="test-submit-button" disabled={submitting} className="bg-ev-emerald text-white hover:opacity-90 font-semibold disabled:opacity-50">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t("test.submit")}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-ev-navy800 border-white/10 text-white">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-white">{t("test.confirmSubmit")}</AlertDialogTitle>
                  <AlertDialogDescription className="text-white/60">{t("test.confirmSubmitDesc")}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-transparent border-white/15 text-white hover:bg-white/10 hover:text-white">{t("test.cancel")}</AlertDialogCancel>
                  <AlertDialogAction data-testid="test-confirm-submit" onClick={handleSubmit} className="bg-ev-gold text-white hover:bg-ev-gold600">{t("test.yesSubmit")}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        {/* Mobile section tabs */}
        <div className="md:hidden flex gap-1 px-3 pb-2 overflow-x-auto ev-no-scrollbar">
          {order.map((key, i) => (
            <button key={key} onClick={() => setSecIndex(i)} className={cn("shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium", i === secIndex ? "bg-ev-gold text-white" : "bg-white/5 text-white/65")}>{t(`bands.${key}`)}</button>
          ))}
        </div>
      </header>

      {/* Demo-mode banner (backend unreachable) */}
      {demoMode && (
        <div className="bg-ev-gold/10 border-b border-ev-gold/20 px-4 py-1.5 text-center text-xs text-ev-gold">
          {t("test.demoMode")}
        </div>
      )}

      {/* Section-expired banner */}
      {locked && status === "in_progress" && (
        <div className="bg-ev-rose/15 border-b border-ev-rose/20 px-4 py-2 text-center text-sm text-ev-rose">
          <Lock className="inline h-3.5 w-3.5 mr-1.5" /> {t("test.sectionLocked")}
        </div>
      )}

      {/* BODY */}
      <main className="flex-1">
        {(activeKey === "reading" || activeKey === "listening") && (
          <div className="grid lg:grid-cols-2 h-full">
            {/* LEFT: passage / audio */}
            <div className="border-r border-white/10 p-5 sm:p-8">
              {activeKey === "reading" ? (
                <ScrollArea className="h-[calc(100vh-200px)] pr-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("test.passage")} 1</span>
                  <h2 className="mt-2 font-display text-xl text-white">{sectionData.passageTitle}</h2>
                  <div className="mt-4 space-y-4 text-sm leading-relaxed text-white/80">
                    {sectionData.passage.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="text-sm text-white/60 mb-6 max-w-sm">{t("test.listeningNote")}</p>
                  <div className="w-full max-w-md rounded-2xl border border-white/10 bg-ev-navy800/70 p-6">
                    <div className="text-sm font-medium text-white">{sectionData.audioLabel}</div>
                    <div className="mt-5 flex items-center gap-4">
                      <Button data-testid="test-audio-toggle" onClick={playAudio} disabled={audioStarted || locked} size="icon"
                        className="h-12 w-12 rounded-full bg-ev-gold text-white hover:bg-ev-gold600 disabled:opacity-60">
                        {audioStarted ? <Headphones className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white" />}
                      </Button>
                      <div className="flex-1">
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className={cn("h-full rounded-full bg-ev-gold transition-[width] duration-1000", audioStarted ? "w-2/3" : "w-0")} />
                        </div>
                        <div className="mt-2 flex items-end gap-0.5 h-6">
                          {Array.from({ length: 32 }).map((_, k) => (
                            <span key={k} className={cn("flex-1 rounded-sm bg-ev-blue/60", audioStarted && "ev-twinkle")} style={{ height: `${20 + Math.abs(Math.sin(k)) * 80}%`, animationDelay: `${k * 60}ms` }} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 text-[11px] text-white/45">{audioStarted ? t("test.audioPlayedOnce") : t("test.audioOnce")}</p>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: questions */}
            <div className="p-5 sm:p-8">
              <ScrollArea className="h-[calc(100vh-200px)] pr-2">
                <div className="space-y-6">
                  {questions.map((q, i) => (
                    <div key={q.id} className={cn("rounded-2xl border p-5", qIndex === i ? "border-ev-gold/40 bg-ev-navy800/70" : "border-white/10 bg-ev-navy800/40")}>
                      <div className="flex items-start gap-3">
                        <span className="grid place-items-center h-7 w-7 shrink-0 rounded-full bg-white/5 text-xs font-bold text-white">{i + 1}</span>
                        <p className="text-sm text-white/90">{q.text}</p>
                      </div>
                      <RadioGroup value={answers[q.id]?.toString()} disabled={locked} onValueChange={(v) => { setAns(q.id, parseInt(v)); setQIndex(i); }} className="mt-4 space-y-2">
                        {q.options.map((opt, oi) => (
                          <label key={oi} data-testid={`test-option-${q.id}-${oi}`} className={cn("flex items-center gap-3 rounded-xl border px-4 py-2.5 transition-colors",
                            locked ? "border-white/10 opacity-60 cursor-not-allowed" : "cursor-pointer",
                            answers[q.id] === oi ? "border-ev-gold bg-ev-gold/10" : "border-white/10 hover:border-white/25")}>
                            <RadioGroupItem value={oi.toString()} disabled={locked} className="border-white/30 text-ev-gold" />
                            <span className="text-sm text-white/85">{opt}</span>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        )}

        {activeKey === "writing" && (
          <div className="ev-container px-4 sm:px-6 lg:px-8 py-8 max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("test.writingNote")}</span>
            <div className="mt-3 rounded-2xl border border-white/10 bg-ev-navy800/70 p-5 text-sm text-white/85 leading-relaxed">
              <span className="font-semibold text-white">Task 2.</span> {sectionData.task2}
            </div>
            <Textarea data-testid="test-writing-area" value={essays.task2 || ""} disabled={locked} onChange={(e) => setEssay("task2", e.target.value)} placeholder="Type your essay here..."
              className="mt-4 min-h-[320px] bg-ev-navy900 border-white/15 text-white text-sm leading-relaxed disabled:opacity-60" />
            <div className="mt-2 flex justify-end text-xs text-white/55"><span data-testid="test-word-count">{wordCount} {t("test.words")}</span></div>
          </div>
        )}

        {activeKey === "speaking" && (
          <div className="ev-container px-4 sm:px-6 lg:px-8 py-8 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("test.speakingNote")}</span>
            <div className="mt-4 flex gap-2">
              {sectionData.parts.map((p, i) => (
                <button key={p.id} onClick={() => setSpeakingPart(i)} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium", speakingPart === i ? "bg-ev-gold text-white" : "bg-white/5 text-white/65")}>{t("test.part")} {i + 1}</button>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/10 bg-ev-navy800/70 p-6">
              <div className="text-xs text-white/50">{sectionData.parts[speakingPart].label}</div>
              <p className="mt-2 text-base text-white/90 leading-relaxed">{sectionData.parts[speakingPart].question}</p>
              <div className="mt-8 flex flex-col items-center">
                <Button data-testid="test-record-button" onClick={() => setRecording((r) => !r)} disabled={locked} size="icon"
                  className={cn("h-20 w-20 rounded-full disabled:opacity-50", recording ? "bg-ev-rose text-white" : "bg-ev-gold text-white hover:bg-ev-gold600")}>
                  {recording ? <Square className="h-7 w-7" /> : <Mic className="h-8 w-8" />}
                </Button>
                <div className="mt-4 flex items-center gap-2 text-sm">
                  {recording ? (
                    <span className="inline-flex items-center gap-2 text-ev-rose"><Circle className="h-2.5 w-2.5 fill-ev-rose animate-pulse" /> {t("test.recording")}</span>
                  ) : (
                    <span className="text-white/60">{t("test.record")}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* BOTTOM NAV */}
      {questions.length > 0 && (
        <footer className="sticky bottom-0 border-t border-white/10 bg-ev-navy800/95 backdrop-blur">
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <Button data-testid="test-prev" variant="ghost" disabled={qIndex === 0} onClick={() => setQIndex((i) => Math.max(0, i - 1))} className="text-white/70 hover:text-white hover:bg-white/5 disabled:opacity-30">
              <ChevronLeft className="mr-1 h-4 w-4" /> {t("test.prev")}
            </Button>
            <div className="flex items-center gap-1.5 overflow-x-auto ev-no-scrollbar">
              {questions.map((q, i) => (
                <button key={q.id} data-testid={`test-nav-dot-${i}`} onClick={() => setQIndex(i)}
                  className={cn("h-8 w-8 shrink-0 rounded-lg text-xs font-bold transition-colors",
                    qIndex === i ? "ring-2 ring-ev-gold bg-ev-gold/15 text-ev-gold"
                    : answers[q.id] !== undefined ? "bg-ev-emerald/20 text-ev-emerald" : "bg-white/5 text-white/55 hover:bg-white/10")}>{i + 1}</button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:block text-xs text-white/50">{answeredCount}/{questions.length} {t("test.answered")}</span>
              <Button data-testid="test-next" disabled={qIndex >= questions.length - 1} onClick={() => setQIndex((i) => Math.min(questions.length - 1, i + 1))} className="bg-white/10 text-white hover:bg-ev-gold hover:text-white disabled:opacity-30">
                {t("test.next")} <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
