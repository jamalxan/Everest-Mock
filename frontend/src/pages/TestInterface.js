import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Headphones, BookOpen, PenLine, Mic, Check, Clock, ChevronLeft, ChevronRight, Play, Pause, Square, Circle } from "lucide-react";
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
import { DEMO_MOCK } from "@/data/demo";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { key: "listening", icon: Headphones, time: 30 * 60 },
  { key: "reading", icon: BookOpen, time: 60 * 60 },
  { key: "writing", icon: PenLine, time: 60 * 60 },
  { key: "speaking", icon: Mic, time: 14 * 60 },
];

function fmt(s) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${m}:${ss}`;
}

export default function TestInterface() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [secIndex, setSecIndex] = useState(0);
  const section = SECTIONS[secIndex];
  const data = DEMO_MOCK.sections[section.key];

  const [answers, setAnswers] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(section.time);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [essay, setEssay] = useState("");
  const [speakingPart, setSpeakingPart] = useState(0);

  useEffect(() => { setTimeLeft(section.time); setQIndex(0); }, [secIndex, section.time]);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [secIndex]);

  const questions = useMemo(() => data.questions || [], [data]);
  const answeredCount = useMemo(() => questions.filter((q) => answers[q.id] !== undefined).length, [questions, answers]);

  const setAns = (qid, val) => setAnswers((a) => ({ ...a, [qid]: val }));
  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;

  const sectionTabAnswered = (key) => {
    const qs = DEMO_MOCK.sections[key].questions || [];
    if (!qs.length) return false;
    return qs.every((q) => answers[q.id] !== undefined);
  };

  return (
    <div className="min-h-screen bg-ev-navy900 text-white flex flex-col">
      {/* TOP BAR */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ev-navy800/95 backdrop-blur">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Logo compact />
          <div className="hidden md:flex items-center gap-1">
            {SECTIONS.map((s, i) => (
              <button key={s.key} data-testid={`test-section-${s.key}`} onClick={() => setSecIndex(i)}
                className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  i === secIndex ? "bg-ev-gold text-ev-navy900" : "text-white/65 hover:text-white hover:bg-white/5")}>
                {sectionTabAnswered(s.key) ? <Check className="h-3.5 w-3.5" /> : <s.icon className="h-3.5 w-3.5" />}
                {t(`bands.${s.key}`)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span data-testid="test-timer" className={cn("inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-display text-sm tabular-nums",
              timeLeft < 60 ? "bg-ev-rose/20 text-ev-rose" : "bg-white/5 text-white")}>
              <Clock className="h-4 w-4" /> {fmt(timeLeft)}
            </span>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button data-testid="test-submit-button" className="bg-ev-emerald text-white hover:opacity-90 font-semibold">{t("test.submit")}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-ev-navy800 border-white/10 text-white">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-white">{t("test.confirmSubmit")}</AlertDialogTitle>
                  <AlertDialogDescription className="text-white/60">{t("test.confirmSubmitDesc")}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-transparent border-white/15 text-white hover:bg-white/10 hover:text-white">{t("test.cancel")}</AlertDialogCancel>
                  <AlertDialogAction data-testid="test-confirm-submit" onClick={() => navigate("/result")} className="bg-ev-gold text-ev-navy900 hover:bg-ev-gold600">{t("test.yesSubmit")}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        {/* Mobile section tabs */}
        <div className="md:hidden flex gap-1 px-3 pb-2 overflow-x-auto ev-no-scrollbar">
          {SECTIONS.map((s, i) => (
            <button key={s.key} onClick={() => setSecIndex(i)} className={cn("shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium", i === secIndex ? "bg-ev-gold text-ev-navy900" : "bg-white/5 text-white/65")}>{t(`bands.${s.key}`)}</button>
          ))}
        </div>
      </header>

      {/* BODY */}
      <main className="flex-1">
        {(section.key === "reading" || section.key === "listening") && (
          <div className="grid lg:grid-cols-2 h-full">
            {/* LEFT: passage / audio */}
            <div className="border-r border-white/10 p-5 sm:p-8">
              {section.key === "reading" ? (
                <ScrollArea className="h-[calc(100vh-200px)] pr-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("test.passage")} 1</span>
                  <h2 className="mt-2 font-display text-xl text-white">{data.passageTitle}</h2>
                  <div className="mt-4 space-y-4 text-sm leading-relaxed text-white/80">
                    {data.passage.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="text-sm text-white/60 mb-6 max-w-sm">{t("test.listeningNote")}</p>
                  <div className="w-full max-w-md rounded-2xl border border-white/10 bg-ev-navy800/70 p-6">
                    <div className="text-sm font-medium text-white">{data.audioLabel}</div>
                    <div className="mt-5 flex items-center gap-4">
                      <Button data-testid="test-audio-toggle" onClick={() => setAudioPlaying((p) => !p)} size="icon" className="h-12 w-12 rounded-full bg-ev-gold text-ev-navy900 hover:bg-ev-gold600">
                        {audioPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-ev-navy900" />}
                      </Button>
                      <div className="flex-1">
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className={cn("h-full rounded-full bg-ev-gold transition-[width] duration-1000", audioPlaying ? "w-2/3" : "w-1/4")} />
                        </div>
                        <div className="mt-2 flex items-end gap-0.5 h-6">
                          {Array.from({ length: 32 }).map((_, k) => (
                            <span key={k} className={cn("flex-1 rounded-sm bg-ev-blue/60", audioPlaying && "ev-twinkle")} style={{ height: `${20 + Math.abs(Math.sin(k)) * 80}%`, animationDelay: `${k * 60}ms` }} />
                          ))}
                        </div>
                      </div>
                    </div>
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
                      <RadioGroup value={answers[q.id]?.toString()} onValueChange={(v) => { setAns(q.id, parseInt(v)); setQIndex(i); }} className="mt-4 space-y-2">
                        {q.options.map((opt, oi) => (
                          <label key={oi} data-testid={`test-option-${q.id}-${oi}`} className={cn("flex items-center gap-3 rounded-xl border px-4 py-2.5 cursor-pointer transition-colors",
                            answers[q.id] === oi ? "border-ev-gold bg-ev-gold/10" : "border-white/10 hover:border-white/25")}>
                            <RadioGroupItem value={oi.toString()} className="border-white/30 text-ev-gold" />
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

        {section.key === "writing" && (
          <div className="ev-container px-4 sm:px-6 lg:px-8 py-8 max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("test.writingNote")}</span>
            <div className="mt-3 rounded-2xl border border-white/10 bg-ev-navy800/70 p-5 text-sm text-white/85 leading-relaxed">
              <span className="font-semibold text-white">Task 2.</span> {data.task2}
            </div>
            <Textarea data-testid="test-writing-area" value={essay} onChange={(e) => setEssay(e.target.value)} placeholder="Type your essay here..."
              className="mt-4 min-h-[320px] bg-ev-navy900 border-white/15 text-white text-sm leading-relaxed" />
            <div className="mt-2 flex justify-end text-xs text-white/55"><span data-testid="test-word-count">{wordCount} {t("test.words")}</span></div>
          </div>
        )}

        {section.key === "speaking" && (
          <div className="ev-container px-4 sm:px-6 lg:px-8 py-8 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-ev-gold">{t("test.speakingNote")}</span>
            <div className="mt-4 flex gap-2">
              {data.parts.map((p, i) => (
                <button key={p.id} onClick={() => setSpeakingPart(i)} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium", speakingPart === i ? "bg-ev-gold text-ev-navy900" : "bg-white/5 text-white/65")}>{t("test.part")} {i + 1}</button>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/10 bg-ev-navy800/70 p-6">
              <div className="text-xs text-white/50">{data.parts[speakingPart].label}</div>
              <p className="mt-2 text-base text-white/90 leading-relaxed">{data.parts[speakingPart].question}</p>
              <div className="mt-8 flex flex-col items-center">
                <Button data-testid="test-record-button" onClick={() => setRecording((r) => !r)} size="icon"
                  className={cn("h-20 w-20 rounded-full", recording ? "bg-ev-rose text-white" : "bg-ev-gold text-ev-navy900 hover:bg-ev-gold600")}>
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
              <Button data-testid="test-next" disabled={qIndex >= questions.length - 1} onClick={() => setQIndex((i) => Math.min(questions.length - 1, i + 1))} className="bg-white/10 text-white hover:bg-ev-gold hover:text-ev-navy900 disabled:opacity-30">
                {t("test.next")} <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
