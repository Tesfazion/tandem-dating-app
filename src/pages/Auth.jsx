import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Logo from "../components/ui/Logo";
import DemoNotice from "../components/ui/DemoNotice";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import { passwordPolicyError } from "../lib/passwordPolicy";

export default function Auth() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { signUp, login, account, supabaseConfigured, requestPasswordReset } = useAuth();
  const [mode, setMode] = useState(() => account ? "login" : "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (mode === "signup") nextErrors.password = passwordPolicyError(password);
    if (mode === "signup" && !agree) nextErrors.agree = "Please confirm you're 21 or older.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const restored = await login(email, password);
        if (!restored) {
          setErrors({ email: "No saved local demo profile uses this email. Create a demo profile first." });
          return;
        }
        showToast(supabaseConfigured ? "Signed in" : "Local demo profile restored");
        nav(restored.onboarded ? "/app/discover" : "/onboarding");
        return;
      }
      const result = await signUp(email, password, ["age_declaration", "community_guidelines"]);
      if (result.confirmationRequired) {
        showToast("Check your email to confirm your account");
        setMode("login");
        return;
      }
      showToast(supabaseConfigured ? "Account created" : "Local demo profile created");
      nav("/onboarding");
    } catch (error) {
      setErrors({ email: error.message || "Sign-in failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const social = (name) => showToast(`${name} sign-in is not connected in this demo`, "error");

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-night-950">
      <DemoNotice />
      <div className="grid min-h-[calc(100vh-42px)] md:grid-cols-2">
        <div className="relative hidden md:block">
          <img src="https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?w=1200&q=80&auto=format&fit=crop" alt="Two friends laughing over coffee" className="h-full w-full object-cover" />
          <div className="photo-overlay absolute inset-0" />
          <div className="absolute bottom-10 start-10 end-10 text-white">
            <p className="font-display text-3xl leading-snug">“A sample profile for exploring the Tandem concept.”</p>
            <p className="mt-2 text-sm text-white/75">Fictional people and stories in this demo</p>
          </div>
        </div>

        <div className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <Link to="/" aria-label="Tandem home"><Logo /></Link>
            <h1 className="mt-8 font-display text-3xl text-oxblood-700 dark:text-night-text">{mode === "signup" ? (supabaseConfigured ? "Create your account" : "Create a demo profile") : (supabaseConfigured ? "Sign in" : "Return to your demo")}</h1>
            <p className="mt-2 text-sm leading-6 text-ink-500 dark:text-night-muted">{supabaseConfigured ? "Email and password are handled by the configured Supabase Auth project. Use an email you can access to confirm your account." : "Use fictional details. This prototype stores demo profile data in this browser only. Passwords are not checked or saved; do not enter a real password."}</p>

            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <Input label={supabaseConfigured ? "Email" : "Demo email"} type="email" autoComplete="email" value={email} error={errors.email} onChange={(event) => { setEmail(event.target.value); setErrors({}); }} />
              <Input label={supabaseConfigured ? "Password" : "Demo-only password field"} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} error={errors.password} onChange={(event) => { setPassword(event.target.value); setErrors({}); }} />
              {mode === "signup" && supabaseConfigured && <p className="-mt-2 text-xs leading-5 text-ink-500 dark:text-night-muted">Use 12 or more characters with uppercase and lowercase letters, a number, and a symbol. Use a unique password.</p>}

              {mode === "signup" && <div>
                <label className="flex items-start gap-2 text-sm text-ink-500 dark:text-night-muted">
                  <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} className="mt-0.5 h-4 w-4 accent-saffron-500" />
                  <span>I confirm I’m 21 or older and accept the <Link className="font-semibold underline underline-offset-2" to="/policies/guidelines">Community Guidelines preview</Link>. Policy pages are not final legal terms.</span>
                </label>
                {errors.agree && <p role="alert" className="mt-1 text-xs text-error">{errors.agree}</p>}
              </div>}

              <Button type="submit" size="lg" disabled={submitting} className="w-full">{submitting ? "Please wait…" : mode === "signup" ? (supabaseConfigured ? "Create account" : "Create demo profile") : (supabaseConfigured ? "Sign in" : "Open saved demo")}</Button>
            </form>

            {mode === "login" && supabaseConfigured && <button type="button" className="mt-3 w-full text-end text-xs font-semibold text-oxblood-700 underline underline-offset-2 dark:text-saffron-500" onClick={async () => {
              if (!/^\S+@\S+\.\S+$/.test(email)) { setErrors({ email: "Enter your account email first." }); return; }
              try { await requestPasswordReset(email); showToast("Password reset link sent. Check your email."); }
              catch (error) { showToast(error.message || "Could not send password reset link", "error"); }
            }}>Forgot password?</button>}

            <div className="my-5 flex items-center gap-3 text-xs text-ink-500"><span className="h-px flex-1 bg-line-200" /> or <span className="h-px flex-1 bg-line-200" /></div>
            <div className="space-y-2">
              <Button type="button" variant="neutral" className="w-full" onClick={() => social("Google")}>Continue with Google</Button>
              <Button type="button" variant="neutral" className="w-full" onClick={() => social("Apple")}>Continue with Apple</Button>
            </div>
            <p className="mt-6 text-center text-sm text-ink-500 dark:text-night-muted">
              {mode === "signup" ? "Already explored this demo?" : "New to this demo?"}{" "}
              <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setErrors({}); }} className="font-semibold text-saffron-700 dark:text-saffron-500">{mode === "signup" ? "Return" : "Create a profile"}</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
