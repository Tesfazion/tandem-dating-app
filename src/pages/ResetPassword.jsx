import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Logo from "../components/ui/Logo";
import DemoNotice from "../components/ui/DemoNotice";
import { useToast } from "../components/ui/Toast";
import { supabase } from "../lib/supabase";
import { passwordPolicyError } from "../lib/passwordPolicy";

export default function ResetPassword() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!supabase) { setError("Password recovery is not configured."); return; }
    const policyError = passwordPolicyError(password);
    if (policyError) { setError(policyError); return; }
    if (password !== confirm) { setError("The passwords do not match."); return; }
    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (updateError) { setError(updateError.message); return; }
    showToast("Password updated. Sign in with your new password.");
    nav("/auth", { replace: true });
  };

  return <main className="min-h-screen bg-cream-50 dark:bg-night-950">
    <DemoNotice />
    <div className="mx-auto max-w-md px-5 py-12">
      <Link to="/" aria-label="Tandem home"><Logo /></Link>
      <h1 className="mt-10 font-display text-3xl text-oxblood-700 dark:text-night-text">Choose a new password</h1>
      <p className="mt-2 text-sm leading-6 text-ink-500 dark:text-night-muted">Use a unique password you have not used on another site, with 12 or more characters, uppercase and lowercase letters, a number, and a symbol. This app cannot check whether a password appears in breach data.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Input label="New password" type="password" autoComplete="new-password" value={password} error={error} onChange={(e) => { setPassword(e.target.value); setError(""); }} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(""); }} />
        <Button type="submit" disabled={saving} className="w-full">{saving ? "Updating…" : "Update password"}</Button>
      </form>
    </div>
  </main>;
}
