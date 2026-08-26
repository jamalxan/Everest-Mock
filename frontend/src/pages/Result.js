import React, { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Headphones, BookOpen, PenLine, Mic, ArrowLeft, RefreshCw, Check, X, AlertTriangle, Trophy, Clock, Loader2, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MountainScene } from "@/components/MountainScene";
import { Reveal } from "@/components/Reveal";
import { BandMeter } from "@/components/BandMeter";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/i18n";
import { examApi } from "@/lib/api";
import { DEMO_RESULT } from "@/data/demo";
import { cn } from "@/lib/utils";

const ICONS = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic };

function loadJSON(key) {
  try { const raw = sessionStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
}

function useCountUp(target, duration = 1400) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setVal(target); return; }
    let raf; const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased * 10) / 10);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => raf && cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

const SECTION_ORDER = ["listening", "reading", "writing", "speaking"];

const WRITING_CRITERIA = [
  ["task_achievement", "taskAchievement"],
  ["coherence_cohesion", "coherence"],
  ["lexical_resource", "lexical"],
  ["grammar", "grammar"],
];
const SPEAKING_CRITERIA = [
  ["fluency_coherence", "fluency"],
  ["lexical_resource", "lexical"],
  ["grammar", "grammar"],
  ["pronunciation", "pronunciation"],
];

function CriteriaBar({ label, band, comment }) {
  return (
    <div className="py-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/70">{label}</span>
        <span className="font-display text-ev-gold">{typeof band === "number" ? band.toFixed(1) : "—"}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full rounded-full bg-ev-gold" style={{ width: `${Math.min(100, ((band || 0) / 9) * 100)}%` }} />
      </div>
      {comment && <p className="mt-1.5 text-xs text-white/55 leading-relaxed">{comment}</p>}
    </div>
  );
}

// One AI-graded task/attempt (Writing Task 1/2, or the whole Speaking test).
function AiGradedCard({ title, graded, criteriaMap, t, essayOrTranscriptLabel, essayOrTranscript, onRegrade, canRegrade, regrading }) {
  if (!graded || graded.error === "not_attempted") {
    return (
      <div className="rounded-2xl border border-white/10 bg-ev-navy800/50 p-5">
        <div className="text-sm font-semibold text-white mb-1">{title}</div>
        <p className="text-xs text-white/45">Not attempted.</p>
      </div>
    );
  }
  if (graded.error === "gemini_not_configured") {
    return (
      <div className="rounded-2xl border border-white/10 bg-ev-navy800/50 p-5">
        <div className="text-sm font-semibold text-white mb-1">{title}</div>
        <p className="text-xs text-white/50">GEMINI_API_KEY sozlanmagan — backend/.env fayliga qo'shing va bu bo'lim avtomatik baholanadi.</p>
      </div>
    );
  }
  if (graded.error) {
    return (
      <div className="rounded-2xl border border-ev-rose/20 bg-ev-rose/5 p-5">
        <div className="text-sm font-semibold text-white mb-1">{title}</div>
        <p className="text-xs text-ev-rose">{t("result.gradingError")}</p>
        {canRegrade && (
          <Button size="sm" disabled={regrading} onClick={onRegrade} className="mt-3 bg-ev-gold text-white hover:bg-ev-gold600 h-8 text-xs">
            {regrading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : t("result.regrade")}
          </Button>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-ev-navy800/70 p-5">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-semibold text-white">{title}</div>
        <div className="font-display text-lg text-ev-gold">{typeof graded.band === "number" ? graded.band.toFixed(1) : "—"}</div>
      </div>
      {graded.overall_comment && <p className="text-xs text-white/65 leading-relaxed mb-3">{graded.overall_comment}</p>}
      <div className="divide-y divide-white/5">
        {criteriaMap.map(([key, labelKey]) => (
          <CriteriaBar key={key} label={t(`result.${labelKey}`)} band={graded.criteria?.[key]?.band} comment={graded.criteria?.[key]?.comment} />
        ))}
      </div>
      {(graded.strengths?.length || graded.improvements?.length) ? (
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          {graded.strengths?.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ev-emerald mb-1.5"><Check className="h-3 w-3" /> {t("result.strengths")}</div>
              <ul className="space-y-1">
                {graded.strengths.map((x, k) => <li key={k} className="text-xs text-white/75 flex gap-1.5"><span className="mt-1 h-1 w-1 rounded-full bg-ev-emerald shrink-0" />{x}</li>)}
              </ul>
            </div>
          )}
          {graded.improvements?.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ev-gold mb-1.5"><AlertTriangle className="h-3 w-3" /> {t("result.improvements")}</div>
              <ul className="space-y-1">
                {graded.improvements.map((x, k) => <li key={k} className="text-xs text-white/75 flex gap-1.5"><span className="mt-1 h-1 w-1 rounded-full bg-ev-gold shrink-0" />{x}</li>)}
              </ul>
            </div>
          )}
        </div>
      ) : null}
      {essayOrTranscript && (
        <details className="mt-3">
          <summary className="text-xs text-white/45 cursor-pointer hover:text-white/70">{essayOrTranscriptLabel}</summary>
          <p className="mt-2 text-xs text-white/60 leading-relaxed whitespace-pre-wrap">{essayOrTranscript}</p>
        </details>
      )}
    </div>
  );
}

function findQuestion(content, sectionKey, qid) {
  const qs = content?.sections?.[sectionKey]?.questions || [];
  return qs.find((q) => q.id === qid);
}
function displayValue(q, val) {
  if (val === null || val === undefined || val === "") return null;
  if (q?.type === "gap") return String(val);
  if (Array.isArray(q?.options) && typeof val === "number") return q.options[val];
  return String(val);
}

export default function Result() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [sr, setSr] = useState(loadJSON("voc_last_result"));
  const [content] = useState(loadJSON("voc_last_content"));
  const [essays] = useState(loadJSON("voc_last_essays") || {});
  const [sessionId] = useState(() => { try { return sessionStorage.getItem("voc_last_session_id") || null; } catch { return null; } });
  const [isDemo] = useState(() => { try { return sessionStorage.getItem("voc_last_demo") === "1"; } catch { return false; } });
  const [regrading, setRegrading] = useState(false);

  const handleRegrade = useCallback(async () => {
    if (!sessionId || isDemo || regrading) return;
    setRegrading(true);
    try {
      const r = await examApi.regrade(sessionId);
      if (r?.result) {
        setSr(r.result);
        try { sessionStorage.setItem("voc_last_result", JSON.stringify(r.result)); } catch { /* noop */ }
      }
    } catch { /* noop */ } finally { setRegrading(false); }
  }, [sessionId, isDemo, regrading]);

  // Overall: server value (may be null while Writing/Speaking are pending) or demo.
  const overallTarget = sr ? (sr.overall ?? 0) : DEMO_RESULT.overall;
  const overall = useCountUp(overallTarget);
  const pending = sr?.grading_pending || [];
  const aiConfigured = sr?.ai_configured;

  // Build the section breakdown list.
  const sections = sr
    ? SECTION_ORDER.map((key) => ({ key, band: sr.sections?.[key] ?? null }))
    : DEMO_RESULT.sections;

  const canRegrade = Boolean(sessionId) && !isDemo;

  return (
    <div className="min-h-screen bg-ev-navy900 text-white">
      <Navbar />
      <MountainScene variant="hero" className="pt-16">
        <div className="ev-container px-4 sm:px-6 lg:px-8 py-14 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85">
            <Trophy className="h-3.5 w-3.5 text-ev-gold" /> {DEMO_RESULT.mockTitle} · {t("result.academic")}
          </span>
          <div className="mt-6 mx-auto">
            <div className="text-sm text-white/60">{t("result.overall")}</div>
            <div className="font-display text-7xl sm:text-8xl ev-text-gradient leading-none mt-1" data-testid="result-overall-band">
              {sr && sr.overall == null ? "—" : overall.toFixed(1)}
            </div>
          </div>
          <p className="mt-4 text-white/70 max-w-md mx-auto">{t("result.congrats")}</p>
          {pending.length > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-ev-gold/30 bg-ev-gold/10 px-4 py-2 text-xs text-ev-gold">
              <Clock className="h-3.5 w-3.5" /> {aiConfigured === false ? "AI baholash uchun GEMINI_API_KEY hali sozlanmagan." : t("result.pendingNote")}
            </div>
          )}
        </div>
      </MountainScene>

      <div className="ev-container px-4 sm:px-6 lg:px-8 py-12">
        {/* BREAKDOWN */}
        <h2 className="font-display text-2xl text-white mb-6">{t("result.breakdown")}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sections.map((s, i) => {
            const Icon = ICONS[s.key];
            const isPending = s.band == null;
            return (
              <Reveal key={s.key} delay={i * 90}>
                <div className="rounded-2xl border border-white/10 bg-ev-navy800/70 p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="grid place-items-center h-10 w-10 rounded-xl bg-ev-gold/15 text-ev-gold"><Icon className="h-5 w-5" /></span>
                    <span className="text-sm font-medium text-white">{t(`bands.${s.key}`)}</span>
                  </div>
                  {isPending ? (
                    <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-3 text-sm text-white/50">
                      <Clock className="h-4 w-4 text-ev-gold" /> {t("result.pending")}
                    </div>
                  ) : (
                    <BandMeter testId={`result-meter-${s.key}`} label={t("dash.overall")} band={s.band} accent="#E8202A" />
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* SERVER: ANSWER ANALYSIS (Listening + Reading) */}
        {sr?.review && (
          <>
            <h2 className="font-display text-2xl text-white mt-12 mb-6">{t("result.analysis")}</h2>
            <div className="grid lg:grid-cols-2 gap-5">
              {["listening", "reading"].filter((k) => sr.review[k]).map((key, i) => {
                const rv = sr.review[key];
                const Icon = ICONS[key];
                return (
                  <Reveal key={key} delay={i * 80}>
                    <div className="h-full rounded-2xl border border-white/10 bg-ev-navy800/70 p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="grid place-items-center h-10 w-10 rounded-xl bg-white/5 text-ev-gold"><Icon className="h-5 w-5" /></span>
                          <span className="font-display text-lg text-white">{t(`bands.${key}`)}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-white/50">{t("result.rawScore")}: {rv.raw}/{rv.total}</div>
                          <div className="font-display text-xl text-ev-gold">{rv.band.toFixed(1)}</div>
                        </div>
                      </div>
                      <div className="mt-5 space-y-1.5">
                        {rv.items.map((it, k) => {
                          const q = findQuestion(content, key, it.id);
                          const given = displayValue(q, it.given);
                          const correct = displayValue(q, it.correct);
                          return (
                            <div key={it.id} className={cn("flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm", it.ok ? "bg-ev-emerald/10" : "bg-ev-rose/10")}>
                              <span className="flex items-center gap-2 text-white/85">
                                {it.ok ? <Check className="h-4 w-4 text-ev-emerald shrink-0" /> : <X className="h-4 w-4 text-ev-rose shrink-0" />}
                                {t("test.question")} {k + 1}
                              </span>
                              <span className="flex items-center gap-3 text-xs text-right">
                                <span className={it.ok ? "text-white/60" : "text-ev-rose"}>{t("result.yourAns")}: <b>{given ?? t("result.noAnswer")}</b></span>
                                {!it.ok && correct != null && <span className="text-ev-emerald">{t("result.correctAns")}: <b>{correct}</b></span>}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </>
        )}

        {/* SERVER: AI FEEDBACK (Writing + Speaking, Gemini) */}
        {sr?.review && (sr.review.writing || sr.review.speaking) && (
          <>
            <h2 className="font-display text-2xl text-white mt-12 mb-6 flex items-center gap-2"><Sparkles className="h-5 w-5 text-ev-gold" /> {t("result.aiFeedback")}</h2>
            <div className="grid lg:grid-cols-2 gap-5">
              {sr.review.writing && (
                <div className="space-y-4">
                  <AiGradedCard title="Writing — Task 1" graded={sr.review.writing.task1} criteriaMap={WRITING_CRITERIA} t={t}
                    essayOrTranscriptLabel={t("result.essayText")} essayOrTranscript={essays.task1}
                    onRegrade={handleRegrade} canRegrade={canRegrade} regrading={regrading} />
                  <AiGradedCard title="Writing — Task 2" graded={sr.review.writing.task2} criteriaMap={WRITING_CRITERIA} t={t}
                    essayOrTranscriptLabel={t("result.essayText")} essayOrTranscript={essays.task2}
                    onRegrade={handleRegrade} canRegrade={canRegrade} regrading={regrading} />
                </div>
              )}
              {sr.review.speaking && (
                <AiGradedCard title={t("bands.speaking")} graded={sr.review.speaking} criteriaMap={SPEAKING_CRITERIA} t={t}
                  essayOrTranscriptLabel={t("result.transcript")} essayOrTranscript={sr.review.speaking.transcript}
                  onRegrade={handleRegrade} canRegrade={canRegrade} regrading={regrading} />
              )}
            </div>
          </>
        )}

        {/* DEMO FALLBACK: rich feedback (when there is no server result) */}
        {!sr && (
          <>
            <h2 className="font-display text-2xl text-white mt-12 mb-6">{t("result.feedback")}</h2>
            <div className="grid lg:grid-cols-2 gap-5">
              {DEMO_RESULT.sections.map((s, i) => {
                const Icon = ICONS[s.key];
                const fb = DEMO_RESULT.feedback[s.key][lang] || DEMO_RESULT.feedback[s.key].en;
                return (
                  <Reveal key={s.key} delay={i * 80}>
                    <div className="h-full rounded-2xl border border-white/10 bg-ev-navy800/70 p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="grid place-items-center h-10 w-10 rounded-xl bg-white/5 text-ev-gold"><Icon className="h-5 w-5" /></span>
                          <span className="font-display text-lg text-white">{t(`bands.${s.key}`)}</span>
                        </div>
                        <span className="font-display text-xl text-ev-gold">{s.band.toFixed(1)}</span>
                      </div>
                      <div className="mt-5 space-y-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ev-emerald mb-2"><Check className="h-3.5 w-3.5" /> {t("result.strengths")}</div>
                          <ul className="space-y-1.5">
                            {fb.s.map((x, k) => <li key={k} className="flex items-start gap-2 text-sm text-white/80"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-ev-emerald shrink-0" />{x}</li>)}
                          </ul>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ev-gold mb-2"><AlertTriangle className="h-3.5 w-3.5" /> {t("result.improvements")}</div>
                          <ul className="space-y-1.5">
                            {fb.i.map((x, k) => <li key={k} className="flex items-start gap-2 text-sm text-white/80"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-ev-gold shrink-0" />{x}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Button data-testid="result-back-dashboard" variant="outline" onClick={() => navigate("/dashboard")} className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white font-semibold"><ArrowLeft className="mr-1.5 h-4 w-4" /> {t("result.backDashboard")}</Button>
          <Button data-testid="result-retry" onClick={() => navigate("/test")} className="bg-ev-gold text-white hover:bg-ev-gold600 font-semibold"><RefreshCw className="mr-1.5 h-4 w-4" /> {t("result.retry")}</Button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
