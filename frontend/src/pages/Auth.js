import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mountain, Send, ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MountainScene } from "@/components/MountainScene";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useI18n } from "@/i18n/i18n";
import { toast } from "sonner";

export default function Auth() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [stage, setStage] = useState("form"); // form | otp
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setInterval(() => setResendIn((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [resendIn]);

  const submitForm = (e) => {
    e.preventDefault();
    setStage("otp");
    setResendIn(30);
    toast.success("OTP — 1 2 3 4 5 6", { description: t("auth.otpSub") + " " + (identifier || "…") });
  };

  const verify = () => {
    if (otp.length === 6) {
      toast.success("✓");
      navigate("/dashboard");
    }
  };

  const adv = [t("auth.adv1"), t("auth.adv2"), t("auth.adv3")];

  return (
    <div className="min-h-screen bg-ev-navy900 text-white grid lg:grid-cols-2">
      {/* LEFT brand scene */}
      <div className="relative hidden lg:block">
        <MountainScene variant="hero" className="h-full">
          <div className="flex h-full flex-col justify-between p-10">
            <Logo />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85"><Mountain className="h-3.5 w-3.5 text-ev-gold" /> Climb to your peak</span>
              <h2 className="mt-5 font-display text-4xl leading-tight max-w-md">{t("auth.leftTitle")}</h2>
              <p className="mt-3 text-white/65 max-w-sm">{t("auth.leftSub")}</p>
              <ul className="mt-7 space-y-3">
                {adv.map((a) => (
                  <li key={a} className="flex items-center gap-2.5 text-sm text-white/80">
                    <span className="grid place-items-center h-5 w-5 rounded-full bg-ev-emerald/20 text-ev-emerald"><Check className="h-3 w-3" /></span>{a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-xs text-white/40">© {new Date().getFullYear()} EVEREST MOCK</div>
          </div>
        </MountainScene>
      </div>

      {/* RIGHT form */}
      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-6">
          <Button data-testid="auth-back-home" variant="ghost" onClick={() => navigate("/")} className="text-white/70 hover:text-white hover:bg-white/5"><ArrowLeft className="mr-1.5 h-4 w-4" /> {t("auth.backHome")}</Button>
          <LanguageToggle />
        </div>

        <div className="flex-1 grid place-items-center px-6 pb-10">
          <div className="w-full max-w-md">
            <div className="lg:hidden mb-8 flex justify-center"><Logo /></div>

            {stage === "form" ? (
              <>
                <h1 className="font-display text-2xl text-white text-center">{mode === "login" ? t("auth.loginTab") : t("auth.registerTab")}</h1>
                <Tabs value={mode} onValueChange={setMode} className="mt-6">
                  <TabsList className="grid grid-cols-2 w-full bg-ev-navy800 border border-white/10">
                    <TabsTrigger data-testid="auth-tab-login" value="login" className="data-[state=active]:bg-ev-gold data-[state=active]:text-ev-navy900">{t("auth.loginTab")}</TabsTrigger>
                    <TabsTrigger data-testid="auth-tab-register" value="register" className="data-[state=active]:bg-ev-gold data-[state=active]:text-ev-navy900">{t("auth.registerTab")}</TabsTrigger>
                  </TabsList>
                </Tabs>

                <form onSubmit={submitForm} className="mt-6 space-y-4">
                  {mode === "register" && (
                    <div>
                      <Label className="text-white/80 mb-2 block">{t("auth.name")}</Label>
                      <Input data-testid="auth-name" className="bg-ev-navy800 border-white/15 text-white" />
                    </div>
                  )}
                  <div>
                    <Label className="text-white/80 mb-2 block">{t("auth.emailOrPhone")}</Label>
                    <Input data-testid="auth-identifier" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="+998 90 … / email" className="bg-ev-navy800 border-white/15 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-white/80">{t("auth.password")}</Label>
                      {mode === "login" && <button type="button" className="text-xs text-ev-blue hover:underline">{t("auth.forgot")}</button>}
                    </div>
                    <Input data-testid="auth-password" type="password" required className="bg-ev-navy800 border-white/15 text-white" />
                  </div>
                  {mode === "register" && (
                    <div>
                      <Label className="text-white/80 mb-2 block">{t("auth.confirmPassword")}</Label>
                      <Input data-testid="auth-confirm" type="password" className="bg-ev-navy800 border-white/15 text-white" />
                    </div>
                  )}
                  <Button data-testid="auth-submit" type="submit" className="w-full h-11 bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold">
                    {mode === "login" ? t("auth.loginBtn") : t("auth.registerBtn")}
                  </Button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs text-white/40">
                  <div className="flex-1 h-px bg-white/10" /> {t("auth.or")} <div className="flex-1 h-px bg-white/10" />
                </div>
                <Button data-testid="auth-telegram" onClick={submitForm} variant="outline" className="w-full h-11 border-white/15 bg-ev-navy800 text-white hover:bg-ev-navy700 hover:text-white">
                  <Send className="mr-2 h-4 w-4 text-ev-blue" /> {t("auth.telegram")}
                </Button>
              </>
            ) : (
              <div className="text-center">
                <div className="mx-auto grid place-items-center h-14 w-14 rounded-2xl bg-ev-gold/15 text-ev-gold"><ShieldCheck className="h-7 w-7" /></div>
                <h1 className="mt-5 font-display text-2xl text-white">{t("auth.otpTitle")}</h1>
                <p className="mt-2 text-sm text-white/60">{identifier || "+998 …"} {t("auth.otpSub")}</p>
                <div className="mt-7 flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp} data-testid="auth-otp">
                    <InputOTPGroup>
                      {[0,1,2,3,4,5].map((i) => <InputOTPSlot key={i} index={i} className="h-12 w-11 text-lg bg-ev-navy800 border-white/15 text-white" />)}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button data-testid="otp-submit-button" onClick={verify} disabled={otp.length !== 6} className="mt-7 w-full h-11 bg-ev-gold text-ev-navy900 hover:bg-ev-gold600 font-semibold disabled:opacity-40">{t("auth.otpVerify")}</Button>
                <button type="button" disabled={resendIn > 0} onClick={() => setResendIn(30)} className="mt-4 text-xs text-white/55 hover:text-white disabled:opacity-50">
                  {resendIn > 0 ? `${t("auth.otpResendIn")} ${resendIn}s` : t("auth.otpResend")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
