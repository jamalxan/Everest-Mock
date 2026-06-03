import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Check, ChevronRight, ChevronLeft, CalendarIcon, Sunrise, Sun, Sunset, Laptop, GraduationCap, Building2, PartyPopper, MessageSquareText, Star } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MountainScene } from "@/components/MountainScene";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/i18n/i18n";
import { LOCATIONS, LEVELS, OFFLINE_TARIFFS, formatSoum } from "@/data/demo";
import { cn } from "@/lib/utils";

export default function OfflineRegister() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    firstName: "", lastName: "", phone: "", email: "", level: "",
    location: "", date: null, shift: "", format: "", tariff: "",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const steps = [t("offline.step1"), t("offline.step2"), t("offline.step3"), t("offline.step4")];
  const shifts = [
    { id: "morning", label: t("offline.morning"), time: "9:00 – 12:00", icon: Sunrise },
    { id: "afternoon", label: t("offline.afternoon"), time: "14:30 – 17:30", icon: Sun },
    { id: "evening", label: t("offline.evening"), time: "18:30 – 21:30", icon: Sunset },
  ];
  const formats = [
    { id: "cd", label: t("offline.cd"), desc: t("offline.cdDesc"), icon: Laptop },
    { id: "cefr", label: t("offline.cefr"), desc: t("offline.cefrDesc"), icon: GraduationCap },
  ];

  const selectedTariff = useMemo(() => OFFLINE_TARIFFS.find((x) => x.id === form.tariff), [form.tariff]);
  const selectedShift = shifts.find((s) => s.id === form.shift);
  const selectedFormat = formats.find((f) => f.id === form.format);

  const canNext = () => {
    if (step === 0) return form.firstName && form.lastName && form.phone;
    if (step === 1) return form.location && form.date && form.shift && form.format;
    if (step === 2) return form.tariff;
    return true;
  };

  const next = () => setStep((s) => Math.min(s + 1, 3));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="min-h-screen bg-ev-navy900 text-white">
      <Navbar />
      <MountainScene variant="page" className="pt-16">
        <div className="ev-container px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-xs text-white/50">{t("nav.home")} <ChevronRight className="inline h-3 w-3" /> {t("offline.breadcrumb")}</div>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl"><Building2 className="inline h-7 w-7 text-ev-gold mr-2" />{t("offline.heroTitle")}</h1>
          <p className="mt-2 text-white/65 max-w-xl">{t("offline.heroSub")}</p>
        </div>
      </MountainScene>

      <div className="ev-container px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* FORM */}
          <div className="lg:col-span-8">
            {/* Stepper */}
            <div className="flex items-center gap-2 mb-6">
              {steps.map((s, i) => (
                <React.Fragment key={s}>
                  <div className="flex items-center gap-2">
                    <span className={cn("grid place-items-center h-8 w-8 rounded-full text-sm font-bold transition-colors",
                      i < step ? "bg-ev-emerald text-white" : i === step ? "bg-ev-gold text-ev-navy900" : "bg-white/10 text-white/50")}>
                      {i < step ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={cn("text-sm hidden sm:block", i === step ? "text-white font-semibold" : "text-white/50")}>{s}</span>
                  </div>
                  {i < steps.length - 1 && <div className="flex-1 h-px bg-white/10" />}
                </React.Fragment>
              ))}
            </div>
            <Progress value={(step / 3) * 100} className="h-1.5 mb-8 bg-white/10" />

            <div className="rounded-[24px] border border-white/10 bg-ev-navy800/70 p-6 sm:p-8">
              {/* STEP 1 */}
              {step === 0 && (
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={t("offline.firstName")}>
                    <Input data-testid="offline-firstname" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} className="bg-ev-navy900 border-white/15 text-white" />
                  </Field>
                  <Field label={t("offline.lastName")}>
                    <Input data-testid="offline-lastname" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} className="bg-ev-navy900 border-white/15 text-white" />
                  </Field>
                  <Field label={t("offline.phone")}>
                    <Input data-testid="offline-phone" placeholder="+998 90 123 45 67" value={form.phone} onChange={(e) => set("phone", e.target.value)} className="bg-ev-navy900 border-white/15 text-white" />
                  </Field>
                  <Field label={t("offline.email")}>
                    <Input data-testid="offline-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="bg-ev-navy900 border-white/15 text-white" />
                  </Field>
                  <Field label={t("offline.level")} full>
                    <Select value={form.level} onValueChange={(v) => set("level", v)}>
                      <SelectTrigger data-testid="offline-level" className="bg-ev-navy900 border-white/15 text-white"><SelectValue placeholder={t("offline.levelPh")} /></SelectTrigger>
                      <SelectContent>{LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                    </Select>
                  </Field>
                </div>
              )}

              {/* STEP 2 */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={t("offline.location")}>
                      <Select value={form.location} onValueChange={(v) => set("location", v)}>
                        <SelectTrigger data-testid="offline-location" className="bg-ev-navy900 border-white/15 text-white"><SelectValue placeholder={t("offline.locationPh")} /></SelectTrigger>
                        <SelectContent>{LOCATIONS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                      </Select>
                    </Field>
                    <Field label={t("offline.date")}>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button data-testid="offline-date" variant="outline" className={cn("w-full justify-start bg-ev-navy900 border-white/15 text-white hover:bg-ev-navy700 hover:text-white", !form.date && "text-white/50")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />{form.date ? format(form.date, "dd MMM yyyy") : t("offline.datePh")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={form.date} onSelect={(d) => set("date", d)} disabled={(d) => d < new Date(new Date().setHours(0,0,0,0))} initialFocus />
                        </PopoverContent>
                      </Popover>
                    </Field>
                  </div>

                  <div>
                    <Label className="text-white/80 mb-3 block">{t("offline.shift")}</Label>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {shifts.map((s) => (
                        <button key={s.id} type="button" data-testid={`offline-shift-${s.id}`} onClick={() => set("shift", s.id)}
                          className={cn("rounded-2xl border p-4 text-left transition-colors", form.shift === s.id ? "border-ev-gold bg-ev-gold/10" : "border-white/12 bg-ev-navy900 hover:border-white/30")}>
                          <s.icon className={cn("h-5 w-5", form.shift === s.id ? "text-ev-gold" : "text-white/60")} />
                          <div className="mt-2 text-sm font-semibold text-white">{s.label}</div>
                          <div className="text-xs text-white/50">{s.time}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-white/80 mb-3 block">{t("offline.format")}</Label>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {formats.map((f) => (
                        <button key={f.id} type="button" data-testid={`offline-format-${f.id}`} onClick={() => set("format", f.id)}
                          className={cn("rounded-2xl border p-4 text-left transition-colors flex items-start gap-3", form.format === f.id ? "border-ev-gold bg-ev-gold/10" : "border-white/12 bg-ev-navy900 hover:border-white/30")}>
                          <f.icon className={cn("h-5 w-5 mt-0.5", form.format === f.id ? "text-ev-gold" : "text-white/60")} />
                          <div><div className="text-sm font-semibold text-white">{f.label}</div><div className="text-xs text-white/50">{f.desc}</div></div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 - TARIFFS */}
              {step === 2 && (
                <div>
                  <h3 className="font-display text-xl text-white">{t("offline.tariff")}</h3>
                  <p className="mt-1 text-sm text-white/55">{t("offline.tariffNote")}</p>
                  <div className="mt-5 grid sm:grid-cols-2 gap-4">
                    {OFFLINE_TARIFFS.map((tr) => (
                      <button key={tr.id} type="button" data-testid={`offline-tariff-${tr.id}`} onClick={() => set("tariff", tr.id)}
                        className={cn("relative rounded-2xl border p-5 text-left transition-colors", form.tariff === tr.id ? "border-ev-gold bg-ev-gold/10" : "border-white/12 bg-ev-navy900 hover:border-white/30")}>
                        {tr.popular && <span className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full bg-ev-gold px-2.5 py-0.5 text-[10px] font-bold text-ev-navy900"><Star className="h-2.5 w-2.5 fill-ev-navy900" />{t("common.popular")}</span>}
                        <div className="flex items-center justify-between">
                          <span className="font-display text-base text-white">{tr.key}</span>
                          {form.tariff === tr.id && <Check className="h-5 w-5 text-ev-gold" />}
                        </div>
                        <div className="mt-2 font-display text-2xl text-ev-gold">{formatSoum(tr.price)} <span className="text-xs text-white/50 font-sans">{t("common.soum")}</span></div>
                        <div className="mt-1 text-xs text-white/55">{tr.sessions} × {formatSoum(tr.per)} {t("common.soum")} / {t("common.perSession")}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4 - CONFIRM */}
              {step === 3 && (
                <div className="text-center py-6">
                  <div className="mx-auto grid place-items-center h-20 w-20 rounded-full bg-ev-emerald/15 text-ev-emerald ev-float">
                    <Check className="h-10 w-10" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl text-white">{t("offline.successTitle")}</h3>
                  <p className="mt-2 text-white/65 max-w-md mx-auto">{t("offline.successSub")}</p>
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/12 bg-ev-navy900 px-4 py-2 text-sm text-white/70">
                    <MessageSquareText className="h-4 w-4 text-ev-gold" /> {t("offline.smsNote")}
                  </div>
                  <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <Button data-testid="offline-go-dashboard" onClick={() => navigate("/auth")} className="bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold">{t("offline.goDashboard")}</Button>
                  </div>
                </div>
              )}

              {/* NAV BUTTONS */}
              {step < 3 && (
                <div className="mt-8 flex items-center justify-between">
                  <Button data-testid="wizard-prev-button" variant="ghost" onClick={prev} disabled={step === 0} className="text-white/70 hover:text-white hover:bg-white/5 disabled:opacity-30">
                    <ChevronLeft className="mr-1 h-4 w-4" /> {t("common.back")}
                  </Button>
                  {step < 2 ? (
                    <Button data-testid="wizard-next-button" onClick={next} disabled={!canNext()} className="bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold disabled:opacity-40">
                      {t("common.continue")} <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button data-testid="offline-confirm-button" onClick={next} disabled={!canNext()} className="bg-ev-emerald text-white hover:opacity-90 font-semibold disabled:opacity-40">
                      <PartyPopper className="mr-1.5 h-4 w-4" /> {t("offline.confirmBtn")}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ORDER SUMMARY */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 rounded-[24px] border border-white/10 bg-ev-navy800/80 p-6">
              <h3 className="font-display text-lg text-white">{t("offline.summary")}</h3>
              <div className="mt-5 space-y-3 text-sm">
                <Row label={t("offline.sFormat")} value={selectedFormat?.label} />
                <Row label={t("offline.sShift")} value={selectedShift ? `${selectedShift.label} (${selectedShift.time})` : null} />
                <Row label={t("offline.location")} value={form.location} />
                <Row label={t("offline.sTariff")} value={selectedTariff?.key} />
                <Row label={t("offline.sSessions")} value={selectedTariff ? String(selectedTariff.sessions) : null} />
              </div>
              {!selectedTariff && !form.format && (
                <p className="mt-4 text-xs text-white/45">{t("offline.sEmpty")}</p>
              )}
              <div className="mt-6 pt-5 border-t border-white/10 flex items-end justify-between">
                <span className="text-sm text-white/60">{t("offline.sTotal")}</span>
                <span className="font-display text-3xl text-ev-gold" data-testid="offline-total">{formatSoum(selectedTariff?.price || 0)} <span className="text-sm text-white/50 font-sans">{t("common.soum")}</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

const Field = ({ label, children, full }) => (
  <div className={full ? "sm:col-span-2" : ""}>
    <Label className="text-white/80 mb-2 block">{label}</Label>
    {children}
  </div>
);

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-white/55">{label}</span>
    <span className={cn("font-medium text-right", value ? "text-white" : "text-white/30")}>{value || "—"}</span>
  </div>
);
