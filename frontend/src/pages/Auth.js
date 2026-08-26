import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mountain, ArrowLeft, Check, ShieldCheck } from "lucide-react";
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

  const oauth = (provider) => {
    toast.success(`${provider} ✓`);
    navigate("/dashboard");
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
            <div className="text-xs text-white/40">© {new Date().getFullYear()} VOCABLY MOCK</div>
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
                    <TabsTrigger data-testid="auth-tab-login" value="login" className="data-[state=active]:bg-ev-gold data-[state=active]:text-white">{t("auth.loginTab")}</TabsTrigger>
                    <TabsTrigger data-testid="auth-tab-register" value="register" className="data-[state=active]:bg-ev-gold data-[state=active]:text-white">{t("auth.registerTab")}</TabsTrigger>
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
                  <Button data-testid="auth-submit" type="submit" className="w-full h-11 bg-ev-gold text-white hover:bg-ev-gold600 font-semibold">
                    {mode === "login" ? t("auth.loginBtn") : t("auth.registerBtn")}
                  </Button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs text-white/40">
                  <div className="flex-1 h-px bg-white/10" /> {t("auth.or")} <div className="flex-1 h-px bg-white/10" />
                </div>
                <div className="space-y-3">
                  <Button data-testid="auth-google" onClick={() => oauth("Google")} variant="outline" className="w-full h-11 border-white/15 bg-white text-ev-navy900 hover:bg-white/90 hover:text-ev-navy900 font-semibold">
                    <GoogleIcon className="mr-2 h-4 w-4" /> {t("auth.google")}
                  </Button>
                  <Button data-testid="auth-apple" onClick={() => oauth("Apple")} variant="outline" className="w-full h-11 border-white/15 bg-black text-white hover:bg-black/85 hover:text-white font-semibold">
                    <AppleIcon className="mr-2 h-4 w-4" /> {t("auth.apple")}
                  </Button>
                </div>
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
                <Button data-testid="otp-submit-button" onClick={verify} disabled={otp.length !== 6} className="mt-7 w-full h-11 bg-ev-gold text-white hover:bg-ev-gold600 font-semibold disabled:opacity-40">{t("auth.otpVerify")}</Button>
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

function GoogleIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

function AppleIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.04c-.03-2.46 2.01-3.64 2.1-3.7-1.14-1.67-2.92-1.9-3.55-1.93-1.51-.15-2.95.89-3.72.89-.77 0-1.95-.87-3.21-.85-1.65.02-3.17.96-4.02 2.44-1.71 2.97-.44 7.36 1.23 9.77.81 1.18 1.78 2.5 3.05 2.45 1.22-.05 1.69-.79 3.17-.79 1.48 0 1.9.79 3.2.76 1.32-.02 2.16-1.2 2.97-2.39.93-1.37 1.31-2.7 1.34-2.77-.03-.01-2.56-.98-2.59-3.9zM14.6 4.81c.68-.82 1.13-1.96 1.01-3.1-.97.04-2.15.65-2.85 1.47-.63.72-1.18 1.88-1.03 2.99 1.08.08 2.19-.55 2.87-1.36z" />
    </svg>
  );
}

