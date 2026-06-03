import React, { useEffect, useMemo, useState } from "react";
import { Headphones, BookOpen, PenLine, Mic, Plus, Trash2, Check, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MountainScene } from "@/components/MountainScene";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import { useI18n } from "@/i18n/i18n";
import { DEMO_MOCK } from "@/data/demo";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const SECTIONS = [
  { key: "listening", icon: Headphones },
  { key: "reading", icon: BookOpen },
  { key: "writing", icon: PenLine },
  { key: "speaking", icon: Mic },
];

const STORE_KEY = "ev_admin_questions";

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}

function seedFromDemo() {
  const seed = {};
  SECTIONS.forEach(({ key }) => {
    const qs = DEMO_MOCK.sections[key].questions || [];
    seed[key] = qs.map((q) => ({ id: q.id, text: q.text, options: q.options || [], correct: q.correct ?? 0, demo: true }));
  });
  return seed;
}

export default function Admin() {
  const { t } = useI18n();
  const [section, setSection] = useState("reading");
  const [store, setStore] = useState({});
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ text: "", options: ["", ""], correct: 0 });

  useEffect(() => {
    const saved = loadStore();
    if (Object.keys(saved).length) setStore(saved);
    else setStore(seedFromDemo());
  }, []);

  const persist = (next) => {
    setStore(next);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* noop */ }
  };

  const list = store[section] || [];

  const addOption = () => setDraft((d) => ({ ...d, options: [...d.options, ""] }));
  const setOption = (i, v) => setDraft((d) => ({ ...d, options: d.options.map((o, k) => (k === i ? v : o)) }));
  const removeOption = (i) => setDraft((d) => ({ ...d, options: d.options.filter((_, k) => k !== i), correct: d.correct >= d.options.length - 1 ? 0 : d.correct }));

  const canSave = draft.text.trim() && (section === "writing" || section === "speaking" || draft.options.filter((o) => o.trim()).length >= 2);

  const save = () => {
    const q = {
      id: `q-${Date.now()}`,
      text: draft.text.trim(),
      options: draft.options.filter((o) => o.trim()),
      correct: draft.correct,
      demo: false,
    };
    const next = { ...store, [section]: [...(store[section] || []), q] };
    persist(next);
    setDraft({ text: "", options: ["", ""], correct: 0 });
    setOpen(false);
    toast.success(t("admin.save") + " ✓");
  };

  const remove = (id) => {
    const next = { ...store, [section]: (store[section] || []).filter((q) => q.id !== id) };
    persist(next);
  };

  const needsOptions = section === "listening" || section === "reading";

  return (
    <div className="min-h-screen bg-ev-navy900 text-white">
      <Navbar />
      <MountainScene variant="page" className="pt-16">
        <div className="ev-container px-4 sm:px-6 lg:px-8 py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85"><ShieldCheck className="h-3.5 w-3.5 text-ev-gold" /> Admin</span>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl">{t("admin.title")}</h1>
          <p className="mt-2 text-white/65">{t("admin.sub")}</p>
        </div>
      </MountainScene>

      <div className="ev-container px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <Tabs value={section} onValueChange={(v) => setSection(v)}>
            <TabsList className="bg-ev-navy800 border border-white/10 flex-wrap h-auto">
              {SECTIONS.map((s) => (
                <TabsTrigger key={s.key} data-testid={`admin-section-${s.key}`} value={s.key} className="data-[state=active]:bg-ev-gold data-[state=active]:text-ev-navy900">
                  <s.icon className="h-3.5 w-3.5 mr-1.5" /> {t(`bands.${s.key}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="admin-add-question-button" className="bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold"><Plus className="mr-1.5 h-4 w-4" /> {t("admin.addQuestion")}</Button>
            </DialogTrigger>
            <DialogContent className="bg-ev-navy800 border-white/10 text-white max-w-lg max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white">{t("admin.addQuestion")} — {t(`bands.${section}`)}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label className="text-white/80 mb-2 block">{t("admin.questionText")}</Label>
                  <Textarea data-testid="admin-question-text" value={draft.text} onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value }))} placeholder={t("admin.questionPh")} className="bg-ev-navy900 border-white/15 text-white" />
                </div>
                {needsOptions && (
                  <div>
                    <Label className="text-white/80 mb-2 block">{t("admin.options")}</Label>
                    <div className="space-y-2">
                      {draft.options.map((o, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <button type="button" data-testid={`admin-correct-${i}`} onClick={() => setDraft((d) => ({ ...d, correct: i }))}
                            className={cn("grid place-items-center h-8 w-8 shrink-0 rounded-lg border transition-colors", draft.correct === i ? "border-ev-emerald bg-ev-emerald/20 text-ev-emerald" : "border-white/15 text-white/40")} title={t("admin.correct")}>
                            <Check className="h-4 w-4" />
                          </button>
                          <Input data-testid={`admin-option-${i}`} value={o} onChange={(e) => setOption(i, e.target.value)} className="bg-ev-navy900 border-white/15 text-white" />
                          {draft.options.length > 2 && <Button type="button" size="icon" variant="ghost" onClick={() => removeOption(i)} className="text-white/50 hover:text-ev-rose hover:bg-white/5"><Trash2 className="h-4 w-4" /></Button>}
                        </div>
                      ))}
                    </div>
                    <Button type="button" variant="ghost" onClick={addOption} className="mt-2 text-ev-gold hover:bg-white/5 hover:text-ev-gold"><Plus className="mr-1 h-4 w-4" /> {t("admin.addOption")}</Button>
                  </div>
                )}
              </div>
              <DialogFooter className="mt-4">
                <DialogClose asChild><Button variant="outline" className="border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white">{t("admin.cancel")}</Button></DialogClose>
                <Button data-testid="admin-save-question" onClick={save} disabled={!canSave} className="bg-ev-emerald text-white hover:opacity-90 disabled:opacity-40">{t("admin.save")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg text-white">{t("admin.existing")}</h2>
          <span className="text-sm text-white/55">{list.length} {t("admin.questionsCount")}</span>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-ev-navy800/40 p-12 text-center text-white/50">{t("admin.noQuestions")}</div>
        ) : (
          <div className="space-y-3">
            {list.map((q, i) => (
              <div key={q.id} data-testid={`admin-question-${q.id}`} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-ev-navy800/70 p-4">
                <span className="grid place-items-center h-8 w-8 shrink-0 rounded-lg bg-white/5 text-xs font-bold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white/90">{q.text}</p>
                  {q.options && q.options.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {q.options.map((o, oi) => (
                        <span key={oi} className={cn("inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs", q.correct === oi ? "bg-ev-emerald/15 text-ev-emerald" : "bg-white/5 text-white/65")}>
                          {q.correct === oi && <Check className="h-3 w-3" />}{o}
                        </span>
                      ))}
                    </div>
                  )}
                  {q.demo && <span className="mt-2 inline-block text-[10px] uppercase tracking-wider text-white/35">demo</span>}
                </div>
                <Button data-testid={`admin-delete-${q.id}`} size="icon" variant="ghost" onClick={() => remove(q.id)} className="text-white/50 hover:text-ev-rose hover:bg-white/5 shrink-0"><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
