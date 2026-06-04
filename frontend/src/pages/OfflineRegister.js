import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { Check, ChevronRight, ChevronLeft, CalendarIcon, Sunrise, Sun, Sunset, Laptop, GraduationCap, Building2, PartyPopper, MessageSquareText, Star, Users, ShieldCheck, Loader2, CreditCard, Lock } from "lucide-react";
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
import { LOCATIONS, OFFLINE_TARIFFS, PAYMENT_METHODS, formatSoum, getSeatAvailability, SEATS_PER_SHIFT } from "@/data/demo";
import { cn } from "@/lib/utils";

export default function OfflineRegister() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [form, setForm] = useState({
    firstName: "", lastName: "", phone: "", email: "",
    location: "", date: null, shift: "", format: "", tariff: "", payment: "",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const pre = searchParams.get("tariff");
    if (pre && OFFLINE_TARIFFS.some((x) => x.id === pre)) {
      setForm((f) => ({ ...f, tariff: pre }));
    }
  }, [searchParams]);

  const tariffName = (tr) => `${tr.sessions} ${t("offline.times")}`;

  const steps = [t("offline.step1"), t("offline.step2"), t("offline.step3"), t("offline.stepPay"), t("offline.step4")];
  const LAST = steps.length - 1; // success step index (4)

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
  const selectedPayment = PAYMENT_METHODS.find((p) => p.id === form.payment);

  // Seat availability per shift for the chosen branch + date.
  const shiftAvail = useMemo(() => {
    const map = {};
    ["morning", "afternoon", "evening"].forEach((id) => {
      map[id] = getSeatAvailability(form.location, form.date, id);
    });
    return map;
  }, [form.location, form.date]);

  // If the chosen branch/date makes the picked shift full, drop the selection.
  useEffect(() => {
    if (form.shift) {
      const a = getSeatAvailability(form.location, form.date, form.shift);
      if (a && a.status === "full") set("shift", "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.location, form.date]);

  const selectedAvail = form.shift ? shiftAvail[form.shift] : null;

  const canNext = () => {
    if (step === 0) return form.firstName && form.lastName && form.phone;
    if (step === 1) {
      if (!(form.location && form.date && form.shift && form.format)) return false;
      return !selectedAvail || selectedAvail.status !== "full";
    }
    if (step === 2) return Boolean(form.tariff);
    return true;
  };

  const next = () => setStep((s) => Math.min(s + 1, LAST));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  // Simulated payment flow (no real gateway yet).
  const handlePay = () => {
    if (!form.payment) return;
    if (form.payment === "cash") {
      setPaid(false);
      setStep(LAST);
      return;
    }
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      setPaid(true);
      setStep(LAST);
    }, 1900);
  };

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
                      i < step ? "bg-ev-emerald text-white" : i === step ? "bg-ev-gold text-white" : "bg-white/10 text-white/50")}>
                      {i < step ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={cn("text-sm hidden md:block", i === step ? "text-white font-semibold" : "text-white/50")}>{s}</span>
                  </div>
                  {i < steps.length - 1 && <div className="flex-1 h-px bg-white/10" />}
                </React.Fragment>
              ))}
            </div>
            <Progress value={(step / LAST) * 100} className="h-1.5 mb-8 bg-white/10" />

            <div className="rounded-[24px] border border-white/10 bg-ev-navy800/70 p-6 sm:p-8">
              {/* STEP 1 — PERSONAL */}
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
                  <Field label={t("offline.email")} full>
                    <Input data-testid="offline-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className="bg-ev-navy900 border-white/15 text-white" />
                  </Field>
                </div>
              )}

              {/* STEP 2 — SESSION + SEAT AVAILABILITY */}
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
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-white/80">{t("offline.shift")}</Label>
                      {form.location && form.date ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-white/55"><Users className="h-3.5 w-3.5 text-ev-gold" /> {SEATS_PER_SHIFT} {t("seats.left")} / {t("offline.shift").toLowerCase()}</span>
                      ) : (
                        <span className="text-xs text-white/40">{t("seats.pickFirst")}</span>
                      )}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {shifts.map((s) => {
                        const a = shiftAvail[s.id];
                        const full = a && a.status === "full";
                        return (
                          <button key={s.id} type="button" data-testid={`offline-shift-${s.id}`} disabled={full}
                            onClick={() => !full && set("shift", s.id)}
                            className={cn("relative rounded-2xl border p-4 text-left transition-colors",
                              full ? "border-white/10 bg-ev-navy900/40 opacity-60 cursor-not-allowed"
                                : form.shift === s.id ? "border-ev-gold bg-ev-gold/10" : "border-white/12 bg-ev-navy900 hover:border-white/30")}>
                            <div className="flex items-start justify-between">
                              <s.icon className={cn("h-5 w-5", form.shift === s.id ? "text-ev-gold" : "text-white/60")} />
                              {a && <SeatBadge avail={a} t={t} />}
                            </div>
                            <div className="mt-2 text-sm font-semibold text-white">{s.label}</div>
                            <div className="text-xs text-white/50">{s.time}</div>
                            {a && !full && (
                              <div className="mt-2.5">
                                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                                  <div className={cn("h-full rounded-full", a.status === "limited" ? "bg-amber-400" : "bg-ev-emerald")} style={{ width: `${(a.available / a.total) * 100}%` }} />
                                </div>
                                <div className="mt-1 text-[11px] text-white/50">{a.available} {t("seats.of")} {a.total} {t("seats.left")}</div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {selectedAvail && selectedAvail.status === "full" && (
                      <p className="mt-2 text-xs text-ev-rose">{t("seats.fullNote")}</p>
                    )}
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

              {/* STEP 3 — TARIFFS */}
              {step === 2 && (
                <div>
                  <h3 className="font-display text-xl text-white">{t("offline.tariff")}</h3>
                  <p className="mt-1 text-sm text-white/55">{t("offline.tariffNote")}</p>
                  <div className="mt-5 grid sm:grid-cols-2 gap-4">
                    {OFFLINE_TARIFFS.map((tr) => (
                      <button key={tr.id} type="button" data-testid={`offline-tariff-${tr.id}`} onClick={() => set("tariff", tr.id)}
                        className={cn("relative rounded-2xl border p-5 text-left transition-colors", form.tariff === tr.id ? "border-ev-gold bg-ev-gold/10" : "border-white/12 bg-ev-navy900 hover:border-white/30")}>
                        {tr.popular && <span className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full bg-ev-gold px-2.5 py-0.5 text-[10px] font-bold text-white"><Star className="h-2.5 w-2.5 fill-white" />{t("common.popular")}</span>}
                        <div className="flex items-center justify-between">
                          <span className="font-display text-base text-white">{tariffName(tr)}</span>
                          {form.tariff === tr.id && <Check className="h-5 w-5 text-ev-gold" />}
                        </div>
                        <div className="mt-2 font-display text-2xl text-ev-gold">{formatSoum(tr.price)} <span className="text-xs text-white/50 font-sans">{t("common.soum")}</span></div>
                        <div className="mt-1 text-xs text-white/55">{tr.sessions} × {formatSoum(tr.per)} {t("common.soum")} / {t("common.perSession")}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4 — PAYMENT */}
              {step === 3 && (
                <div className="relative">
                  <h3 className="font-display text-xl text-white">{t("pay.heading")}</h3>
                  <p className="mt-1 text-sm text-white/55">{t("pay.sub")}</p>

                  <div className="mt-5 grid sm:grid-cols-2 gap-4">
                    {PAYMENT_METHODS.map((p) => (
                      <button key={p.id} type="button" data-testid={`offline-payment-${p.id}`} onClick={() => set("payment", p.id)}
                        className={cn("relative flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors", form.payment === p.id ? "border-ev-gold bg-ev-gold/10" : "border-white/12 bg-ev-navy900 hover:border-white/30")}>
                        <span className="grid place-items-center h-12 w-12 rounded-xl font-display text-lg text-white shadow-lg shrink-0" style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color}cc)` }}>{p.short}</span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white">{p.name}</div>
                          <div className="text-xs text-white/50 truncate">{t(`pay.${p.descKey}`)}</div>
                        </div>
                        {form.payment === p.id && <Check className="ml-auto h-5 w-5 text-ev-gold shrink-0" />}
                      </button>
                    ))}
                  </div>

                  {/* Amount + secure note */}
                  <div className="mt-6 rounded-2xl border border-white/10 bg-ev-navy900 p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/60">{t("pay.amount")}</span>
                      <span className="font-display text-2xl text-ev-gold">{formatSoum(selectedTariff?.price || 0)} <span className="text-sm text-white/50 font-sans">{t("common.soum")}</span></span>
                    </div>
                    {form.payment === "cash" && <p className="mt-3 text-xs text-ev-emerald">{t("pay.cashNote")}</p>}
                    <div className="mt-4 flex items-center gap-2 text-[11px] text-white/45"><Lock className="h-3.5 w-3.5 text-ev-emerald" /> {t("pay.secured")}</div>
                  </div>

                  <Button
                    data-testid="offline-pay-button"
                    onClick={handlePay}
                    disabled={!form.payment || paying}
                    className="mt-6 w-full h-12 bg-ev-gold text-white hover:bg-ev-gold600 font-semibold text-base disabled:opacity-40"
                  >
                    {paying ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> {t("pay.processing")}</>
                    ) : form.payment === "cash" ? (
                      <><CreditCard className="mr-2 h-5 w-5" /> {t("pay.cashBtn")}</>
                    ) : (
                      <><CreditCard className="mr-2 h-5 w-5" /> {t("pay.payBtn")} {formatSoum(selectedTariff?.price || 0)} {t("common.soum")}</>
                    )}
                  </Button>
                  {!form.payment && <p className="mt-2 text-center text-xs text-white/40">{t("pay.choose")}</p>}

                  {/* Processing overlay */}
                  {paying && (
                    <div className="absolute inset-0 -m-6 sm:-m-8 grid place-items-center rounded-[24px] bg-ev-navy900/85 backdrop-blur-sm">
                      <div className="text-center">
                        <div className="mx-auto grid place-items-center h-16 w-16 rounded-2xl shadow-lg" style={{ background: `linear-gradient(135deg, ${selectedPayment?.color || "#E8202A"}, ${selectedPayment?.color || "#E8202A"}cc)` }}>
                          <Loader2 className="h-8 w-8 text-white animate-spin" />
                        </div>
                        <p className="mt-4 text-sm font-semibold text-white">{selectedPayment?.name}{t("pay.redirect")}</p>
                        <p className="mt-1 text-xs text-white/55">{t("pay.processing")}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 5 — SUCCESS */}
              {step === LAST && (
                <div className="text-center py-6">
                  <div className="mx-auto grid place-items-center h-20 w-20 rounded-full bg-ev-emerald/15 text-ev-emerald ev-float">
                    <Check className="h-10 w-10" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl text-white">{t("offline.successTitle")}</h3>
                  <p className="mt-2 text-white/65 max-w-md mx-auto">{t("offline.successSub")}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-ev-navy900 px-4 py-2 text-sm text-white/70">
                      <MessageSquareText className="h-4 w-4 text-ev-gold" /> {t("offline.smsNote")}
                    </span>
                    {paid && (
                      <span className="inline-flex items-center gap-2 rounded-full border border-ev-emerald/30 bg-ev-emerald/10 px-4 py-2 text-sm text-ev-emerald">
                        <ShieldCheck className="h-4 w-4" /> {t("offline.sPaid")} · {selectedPayment?.name}
                      </span>
                    )}
                  </div>
                  <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                    <Button data-testid="offline-go-dashboard" onClick={() => navigate("/auth")} className="bg-ev-gold text-white hover:bg-ev-gold600 font-semibold">{t("offline.goDashboard")}</Button>
                  </div>
                </div>
              )}

              {/* NAV BUTTONS (hidden on payment & success steps) */}
              {step < 3 && (
                <div className="mt-8 flex items-center justify-between">
                  <Button data-testid="wizard-prev-button" variant="ghost" onClick={prev} disabled={step === 0} className="text-white/70 hover:text-white hover:bg-white/5 disabled:opacity-30">
                    <ChevronLeft className="mr-1 h-4 w-4" /> {t("common.back")}
                  </Button>
                  <Button data-testid="wizard-next-button" onClick={next} disabled={!canNext()} className="bg-ev-gold text-white hover:bg-ev-gold600 font-semibold disabled:opacity-40">
                    {t("common.continue")} <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              )}
              {/* Payment step: only a back button (forward handled by Pay) */}
              {step === 3 && !paying && (
                <div className="mt-6">
                  <Button data-testid="wizard-prev-button" variant="ghost" onClick={prev} className="text-white/70 hover:text-white hover:bg-white/5">
                    <ChevronLeft className="mr-1 h-4 w-4" /> {t("common.back")}
                  </Button>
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
                {form.date && <Row label={t("offline.date")} value={format(form.date, "dd MMM yyyy")} />}
                {selectedAvail && <Row label={t("offline.sSeats")} value={`${selectedAvail.available} / ${selectedAvail.total}`} />}
                <Row label={t("offline.sTariff")} value={selectedTariff ? tariffName(selectedTariff) : null} />
                <Row label={t("offline.sSessions")} value={selectedTariff ? String(selectedTariff.sessions) : null} />
                {selectedPayment && <Row label={t("offline.sPayment")} value={selectedPayment.name} />}
              </div>
              {!selectedTariff && !form.format && (
                <p className="mt-4 text-xs text-white/45">{t("offline.sEmpty")}</p>
              )}
              <div className="mt-6 pt-5 border-t border-white/10 flex items-end justify-between">
                <span className="text-sm text-white/60">{t("offline.sTotal")}</span>
                <span className="font-display text-3xl text-ev-gold" data-testid="offline-total">{formatSoum(selectedTariff?.price || 0)} <span className="text-sm text-white/50 font-sans">{t("common.soum")}</span></span>
              </div>
              {paid && (
                <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-ev-emerald/10 border border-ev-emerald/25 py-2 text-sm text-ev-emerald">
                  <ShieldCheck className="h-4 w-4" /> {t("offline.sPaid")}
                </div>
              )}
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

const SeatBadge = ({ avail, t }) => {
  const cfg = {
    available: { cls: "text-ev-emerald bg-ev-emerald/12", dot: "bg-ev-emerald", label: t("seats.available") },
    limited: { cls: "text-amber-300 bg-amber-400/12", dot: "bg-amber-300", label: t("seats.limited") },
    full: { cls: "text-ev-rose bg-ev-rose/12", dot: "bg-ev-rose", label: t("seats.full") },
  }[avail.status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold", cfg.cls)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} /> {cfg.label}
    </span>
  );
};
