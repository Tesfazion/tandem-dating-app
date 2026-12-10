import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Logo from "../components/ui/Logo";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";

// Split auth screen: photo left / form right on desktop, single column on mobile.
export default function Auth() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { login } = useAuth();
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address.";
    if (password.length < 6) errs.password = "Password needs at least 6 characters.";
    if (mode === "signup" && !agree) errs.agree = "Please confirm you're 21 or older.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    login(email);
    showToast(mode === "signup" ? "Welcome to Tandem" : "Welcome back");
    nav("/onboarding");
  };

  const social = (name) => showToast(`${name} sign-in is a demo — use email instead`, "error");

  return (
    <div className="grid min-h-screen bg-cream-50 dark:bg-night-950 md:grid-cols-2">
      {/* Photo panel (desktop only) */}
      <div className="relative hidden md:block">
        <img
          src="https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?w=1200&q=80&auto=format&fit=crop"
          alt="Two friends laughing over coffee"
          className="h-full w-full object-cover"
        />
        <div className="photo-overlay absolute inset-0" />
        <div className="absolute bottom-10 start-10 end-10 text-white">
          <p className="font-display text-3xl leading-snug">
            "We talked about books for two weeks before we met. Still talking."
          </p>
          <p className="mt-2 text-sm text-white/75">Sara & Daniel — matched on Tandem</p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" aria-label="Tandem home">
            <Logo />
          </Link>

          <h1 className="mt-8 font-display text-3xl text-plum-700 dark:text-night-text">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">
            Any email and a password (6+ characters) work here — it's a demo.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              error={errors.email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              error={errors.password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {mode === "signup" && (
              <div>
                <label className="flex items-start gap-2 text-sm text-ink-500 dark:text-night-muted">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-persimmon-500"
                  />
                  I confirm I'm 21 or older and accept the community guidelines.
                </label>
                {errors.agree && <p role="alert" className="mt-1 text-xs text-error">{errors.agree}</p>}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full">
              {mode === "signup" ? "Create account" : "Log in"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-ink-500">
            <span className="h-px flex-1 bg-line-200" /> or <span className="h-px flex-1 bg-line-200" />
          </div>

          <div className="space-y-2">
            <Button variant="neutral" className="w-full" onClick={() => social("Google")}>
              Continue with Google
            </Button>
            <Button variant="neutral" className="w-full" onClick={() => social("Apple")}>
              Continue with Apple
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-ink-500 dark:text-night-muted">
            {mode === "signup" ? "Already have an account?" : "New to Tandem?"}{" "}
            <button
              onClick={() => setMode(mode === "signup" ? "login" : "signup")}
              className="font-semibold text-persimmon-700 dark:text-persimmon-500"
            >
              {mode === "signup" ? "Log in" : "Create one"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
