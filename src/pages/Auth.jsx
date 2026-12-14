import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Logo from "../components/ui/Logo";
import DemoNotice from "../components/ui/DemoNotice";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { getAuthValidationErrors } from "../lib/authValidation";

export default function Auth() {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { signUp, login, account, supabaseConfigured, requestPasswordReset } = useAuth();
  const [mode, setMode] = useState(() => {
    const requestedMode = searchParams.get("mode");
    if (requestedMode === "login" || requestedMode === "signup") return requestedMode;
    return account ? "login" : "signup";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const intro = supabaseConfigured
    ? mode === "login"
      ? "Sign in with the email and password for your Tandem account."
      : "Create an account with an email you can access to confirm it."
    : "Use fictional details. This prototype stores demo profile data in this browser only. Passwords are not checked or saved; do not enter a real password.";
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = getAuthValidationErrors({ email, password, mode, agree });
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();
    try {
      if (mode === "login") {
        const restored = await login(normalizedEmail, password);
        if (!restored) {
          setErrors({ form: "No saved local demo profile uses this email. Create a demo profile first." });
          return;
        }
        showToast(supabaseConfigured ? "Signed in" : "Local demo profile restored");
        nav(restored.onboarded ? "/app/discover" : "/onboarding");
        return;
      }
      const result = await signUp(normalizedEmail, password, ["age_declaration", "community_guidelines"]);
      if (result.confirmationRequired) {
        showToast("Check your email to confirm your account");
        setMode("login");
        return;
      }
      showToast(supabaseConfigured ? "Account created" : "Local demo profile created");
      nav("/onboarding");
    } catch (error) {
      setErrors({ form: error.message || "Sign-in failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-night-950">
      <DemoNotice />
      <div className="grid min-h-[calc(100svh-42px)] md:grid-cols-2">
        <div className="relative h-32 overflow-hidden sm:h-56 md:h-auto md:min-h-[calc(100svh-42px)]">
          <img src="https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?w=1200&q=80&auto=format&fit=crop" alt="Two friends laughing over coffee" className="h-full w-full object-cover object-[center_42%] md:object-center" />
          <div className="photo-overlay absolute inset-0" />
          <div className="absolute inset-x-5 bottom-4 text-white sm:inset-x-8 sm:bottom-7 md:inset-x-10 md:bottom-10">
            <p className="font-display text-xl leading-snug sm:text-3xl">“A sample profile for exploring the Tandem concept.”</p>
            <p className="mt-1.5 text-xs text-white/75 sm:mt-2 sm:text-sm">Fictional people and stories in this demo</p>
          </div>
        </div>

        <div className="flex items-center justify-center px-6 py-8 sm:py-12">
          <div className="w-full max-w-sm">
            <Link to="/" aria-label="Tandem home"><Logo /></Link>
            <h1 className="mt-5 font-display text-3xl text-oxblood-700 dark:text-night-text sm:mt-8">{mode === "signup" ? (supabaseConfigured ? "Create your account" : "Create a demo profile") : (supabaseConfigured ? "Sign in" : "Return to your demo")}</h1>
            <p className="mt-2 text-sm leading-6 text-ink-500 dark:text-night-muted">{intro}</p>

            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <Input label={supabaseConfigured ? "Email" : "Demo email"} type="email" autoComplete="email" value={email} error={errors.email} onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined, form: undefined })); }} />
              <Input label={supabaseConfigured ? "Password" : "Demo-only password field"} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} error={errors.password} onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined, form: undefined })); }} />
              {mode === "signup" && supabaseConfigured && <p className="-mt-2 text-xs leading-5 text-ink-500 dark:text-night-muted">Use 12 or more characters with uppercase and lowercase letters, a number, and a symbol. Use a unique password.</p>}

              {mode === "signup" && <div>
                <label className="flex items-start gap-2 text-sm text-ink-500 dark:text-night-muted">
                  <input type="checkbox" checked={agree} onChange={(event) => { setAgree(event.target.checked); setErrors((current) => ({ ...current, agree: undefined })); }} className="mt-0.5 h-4 w-4 accent-saffron-500" />
                  <span>I confirm I’m 21 or older and accept the <Link className="font-semibold underline underline-offset-2" to="/policies/guidelines">Community Guidelines preview</Link>. Policy pages are not final legal terms.</span>
                </label>
                {errors.agree && <p role="alert" className="mt-1 text-xs text-error">{errors.agree}</p>}
              </div>}

              {errors.form && <p role="alert" className="text-sm text-error">{errors.form}</p>}
              <Button type="submit" size="lg" disabled={submitting} className="w-full">{submitting ? "Please wait…" : mode === "signup" ? (supabaseConfigured ? "Create account" : "Create demo profile") : (supabaseConfigured ? "Sign in" : "Open saved demo")}</Button>
            </form>

            {mode === "login" && supabaseConfigured && <button type="button" className="mt-3 w-full text-end text-xs font-semibold text-oxblood-700 underline underline-offset-2 dark:text-saffron-500" onClick={async () => {
              const normalizedEmail = email.trim().toLowerCase();
              if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) { setErrors({ email: "Enter your account email first." }); return; }
              try { await requestPasswordReset(normalizedEmail); showToast("Password reset link sent. Check your email."); }
              catch (error) { showToast(error.message || "Could not send password reset link", "error"); }
            }}>Forgot password?</button>}

            <p className="mt-6 text-center text-sm text-ink-500 dark:text-night-muted">
              {mode === "signup" ? "Already have an account?" : "New to this demo?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setErrors({}); }} className="font-semibold text-saffron-700 dark:text-saffron-500">{mode === "signup" ? "Sign in" : "Create a profile"}</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
