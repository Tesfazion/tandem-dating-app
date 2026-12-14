import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ShieldCheck,
  Moon,
  Languages,
  Ban,
  Trash2,
} from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Toggle from "../components/ui/Toggle";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Chip from "../components/ui/Chip";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { useProfiles } from "../context/ProfilesContext";
import profiles from "../data/profiles.json";
import { supabase, supabaseConfigured } from "../lib/supabase";

// Settings: account, discovery, notifications, privacy, language, theme, danger zone.
export default function Settings() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { logout, user, updateUser } = useAuth();
  const { theme, toggle } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const { blockedIds, setBlockedIds } = useProfiles();
  const notif = user?.notificationPreferences || {
    matches: true,
    messages: true,
    tips: false,
  };
  const privacy = user?.privacyPreferences || {
    hideProfile: false,
    hideAge: false,
  };
  const setNotif = async (update) => {
    try { await updateUser({ notificationPreferences: typeof update === "function" ? update(notif) : update }); }
    catch (error) { showToast(error.message || "Could not save notification preferences", "error"); }
  };
  const setPrivacy = async (update) => {
    try { await updateUser({ privacyPreferences: typeof update === "function" ? update(privacy) : update }); }
    catch (error) { showToast(error.message || "Could not save privacy preferences", "error"); }
  };
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exporting, setExporting] = useState(false);

  const exportAccountData = async () => {
    if (!supabase || user?.authMode !== "supabase") {
      showToast("Data export is available after signing in to a connected account", "error");
      return;
    }
    setExporting(true);
    const { data, error } = await supabase.functions.invoke("data-export", { body: {} });
    setExporting(false);
    if (error) {
      showToast(error.message || "Could not export account data", "error");
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tandem-account-export.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Your account data export is ready");
  };

  const deleteAccount = async () => {
    if (!supabase || user?.authMode !== "supabase") {
      showToast("Account deletion is unavailable for local demo profiles", "error");
      return;
    }
    const { error } = await supabase.functions.invoke("delete-account", { body: {} });
    if (error) {
      showToast(error.message || "Could not delete account", "error");
      return;
    }
    setConfirmDelete(false);
    await logout().catch(() => {});
    nav("/");
  };

  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
  const unblock = async (id) => {
    try {
      await setBlockedIds((b) => b.filter((x) => x !== id));
      showToast("Unblocked");
    } catch (error) {
      showToast(error.message || "Could not unblock this member. Try again.", "error");
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pb-10 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          {t("settings.title")}
        </h1>

        <Section title={t("settings.account")}>
          <Row
            label={t("settings.editProfile")}
            onClick={() => nav("/app/edit-profile")}
          />
          <Row label={t("settings.plus")} onClick={() => nav("/app/plus")} />
          <button type="button" disabled={exporting || !supabaseConfigured} onClick={exportAccountData} className="mt-2 w-full rounded-xl border border-line-200 px-4 py-3 text-start text-sm font-medium text-oxblood-700 hover:bg-cream-50 disabled:opacity-50 dark:border-night-700 dark:text-night-text dark:hover:bg-night-800">{exporting ? "Preparing export…" : "Download my account data"}</button>
        </Section>

        <Section title={t("settings.discovery")}>
          <div className="space-y-2">
            <Toggle
              checked={privacy.hideProfile}
              onChange={(v) => setPrivacy((p) => ({ ...p, hideProfile: v }))}
              label={t("settings.hideProfile")}
              description={user?.authMode === "supabase" ? "Pause or resume discovery for your live profile. Resuming requires a complete profile and an approved photo." : "Preference saved in this local demo; it does not change a live profile."}
            />
            <Toggle
              checked={privacy.hideAge}
              onChange={(v) => setPrivacy((p) => ({ ...p, hideAge: v }))}
              label={t("settings.hideAge")}
              description={user?.authMode === "supabase" ? "Age is hidden from member discovery. This preference is saved to your account." : "Hides your age in the local profile preview."}
            />
          </div>
        </Section>

        <Section title={t("settings.notifications")}>
          <p className="mb-3 text-xs leading-5 text-ink-500 dark:text-night-muted">{user?.authMode === "supabase" ? "Match and message toggles control your in-app feed. Email, push, and tips delivery are not configured. Quiet hours are saved for future delivery channels; in-app updates appear immediately." : "Preferences are saved in this browser. The local demo does not send notifications."}</p>
          <div className="space-y-2">
            <Toggle
              checked={notif.matches}
              onChange={(v) => setNotif((n) => ({ ...n, matches: v }))}
              label={t("settings.notifMatches")}
            />
            <Toggle
              checked={notif.messages}
              onChange={(v) => setNotif((n) => ({ ...n, messages: v }))}
              label={t("settings.notifMessages")}
            />
            <Toggle
              checked={notif.tips}
              onChange={(v) => setNotif((n) => ({ ...n, tips: v }))}
              label={t("settings.notifTips")}
            />
            <QuietHoursEditor
              key={`${notif.quietHoursStart || ""}-${notif.quietHoursEnd || ""}-${notif.quietHoursTimezone || ""}`}
              start={notif.quietHoursStart || ""}
              end={notif.quietHoursEnd || ""}
              timezone={notif.quietHoursTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"}
              onSave={(quietHoursStart, quietHoursEnd, quietHoursTimezone) => setNotif({ ...notif, quietHoursStart, quietHoursEnd, quietHoursTimezone })}
            />
          </div>
        </Section>

        <Section title={t("settings.appearance")}>
          <div className="flex items-center justify-between py-1">
            <span className="flex items-center gap-2 text-sm font-medium text-ink-900 dark:text-night-text">
              <Moon size={17} strokeWidth={1.75} /> {t("settings.darkMode")}
            </span>
            <Toggle checked={theme === "dark"} onChange={toggle} label="" ariaLabel={t("settings.darkMode")} />
          </div>
          <div className="mt-3">
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-ink-900 dark:text-night-text">
              <Languages size={17} strokeWidth={1.75} />{" "}
              {t("settings.language")}
            </p>
            <div className="flex gap-2">
              <Chip selected={lang === "en"} onClick={() => setLang("en")}>
                English
              </Chip>
              <Chip selected={lang === "ar"} onClick={() => setLang("ar")}>
                العربية
              </Chip>
            </div>
          </div>
        </Section>

        <Section title={t("settings.safety")}>
          <Row
            label={t("settings.safetyCenter")}
            icon={<ShieldCheck size={17} strokeWidth={1.75} />}
            onClick={() => nav("/safety")}
          />
          <div className="mt-2">
            <p className="mb-1 flex items-center gap-2 text-sm font-medium text-ink-900 dark:text-night-text">
              <Ban size={17} strokeWidth={1.75} /> {t("settings.blocked")} (
              {blockedIds.length})
            </p>
            {blockedIds.length === 0 ? (
              <p className="text-sm text-ink-500 dark:text-night-muted">
                No one blocked.
              </p>
            ) : (
              blockedIds.map((id) => (
                <div
                  key={id}
                  className="flex items-center justify-between py-1.5 text-sm"
                >
                  <span className="text-ink-900 dark:text-night-text">
                    {byId[id]?.name || id}
                  </span>
                  <button
                    onClick={() => unblock(id)}
                    className="text-xs text-saffron-700 dark:text-saffron-500"
                  >
                    Unblock
                  </button>
                </div>
              ))
            )}
          </div>
        </Section>

        <div className="mt-8 space-y-3">
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => {
              logout();
              nav("/auth");
            }}
          >
            {t("settings.logout")}
          </Button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-medium text-error"
          >
            <Trash2 size={16} strokeWidth={1.75} /> {t("settings.delete")}
          </button>
        </div>

        <Modal
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          title="Delete account?"
          footer={
            <>
              <Button variant="neutral" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={deleteAccount}
              >
                Permanently delete
              </Button>
            </>
          }
        >
          <p>{user?.authMode === "supabase" ? "This permanently deletes your Tandem account, profile, matches, messages, reports you submitted, and stored photos. This cannot be undone." : "Account deletion is not connected for local demo profiles. Nothing will be deleted."}</p>
        </Modal>
      </div>
    </AppShell>
  );
}

function Section({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
        {title}
      </h2>
      <div className="rounded-[20px] border border-line-200 bg-white p-4 dark:border-night-700 dark:bg-night-900">
        {children}
      </div>
    </section>
  );
}

function Row({ label, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 py-2 text-start text-sm font-medium text-ink-900 dark:text-night-text"
    >
      {icon}
      <span className="flex-1">{label}</span>
      <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500 rtl:rotate-180" />
    </button>
  );
}

function QuietHoursEditor({ start, end, timezone, onSave }) {
  const [draftStart, setDraftStart] = useState(start);
  const [draftEnd, setDraftEnd] = useState(end);
  const isPairValid = Boolean(draftStart) === Boolean(draftEnd);
  return (
    <div className="mt-4 border-t border-line-200 pt-4 dark:border-night-700">
      <p className="text-sm font-medium text-ink-900 dark:text-night-text">Quiet hours</p>
      <p className="mt-1 text-xs leading-5 text-ink-500 dark:text-night-muted">Saved using {timezone}. Quiet hours will apply to delivery services when configured; in-app updates appear immediately.</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="text-xs text-ink-500 dark:text-night-muted">Start<input type="time" value={draftStart} onChange={(event) => setDraftStart(event.target.value)} className="mt-1 block h-10 w-full rounded-xl border border-line-200 bg-white px-3 text-sm text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500 dark:border-night-700 dark:bg-night-800 dark:text-night-text" /></label>
        <label className="text-xs text-ink-500 dark:text-night-muted">End<input type="time" value={draftEnd} onChange={(event) => setDraftEnd(event.target.value)} className="mt-1 block h-10 w-full rounded-xl border border-line-200 bg-white px-3 text-sm text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500 dark:border-night-700 dark:bg-night-800 dark:text-night-text" /></label>
      </div>
      {!isPairValid && <p className="mt-2 text-xs text-error" role="alert">Set both times or leave both blank to turn quiet hours off.</p>}
      <div className="mt-3 flex justify-end">
        <Button size="sm" variant="neutral" disabled={!isPairValid} onClick={() => onSave(draftStart, draftEnd, timezone)}>Save quiet hours</Button>
      </div>
    </div>
  );
}

