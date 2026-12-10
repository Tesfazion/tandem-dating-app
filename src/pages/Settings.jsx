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

// Settings: account, discovery, notifications, privacy, language, theme, danger zone.
export default function Settings() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const { blockedIds, setBlockedIds } = useProfiles();
  const [notif, setNotif] = useState({
    matches: true,
    messages: true,
    tips: false,
  });
  const [privacy, setPrivacy] = useState({
    hideProfile: false,
    hideAge: false,
  });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
  const unblock = (id) => {
    setBlockedIds((b) => b.filter((x) => x !== id));
    showToast("Unblocked");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pb-10 pt-5">
        <h1 className="font-display text-2xl text-plum-700 dark:text-night-text">
          {t("settings.title")}
        </h1>

        <Section title={t("settings.account")}>
          <Row
            label={t("settings.editProfile")}
            onClick={() => nav("/app/edit-profile")}
          />
          <Row label={t("settings.plus")} onClick={() => nav("/app/plus")} />
        </Section>

        <Section title={t("settings.discovery")}>
          <div className="space-y-2">
            <Toggle
              checked={privacy.hideProfile}
              onChange={(v) => setPrivacy((p) => ({ ...p, hideProfile: v }))}
              label={t("settings.hideProfile")}
              description="You won't appear in Discover until you turn this back on."
            />
            <Toggle
              checked={privacy.hideAge}
              onChange={(v) => setPrivacy((p) => ({ ...p, hideAge: v }))}
              label={t("settings.hideAge")}
            />
          </div>
        </Section>

        <Section title={t("settings.notifications")}>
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
          </div>
        </Section>

        <Section title={t("settings.appearance")}>
          <div className="flex items-center justify-between py-1">
            <span className="flex items-center gap-2 text-sm font-medium text-ink-900 dark:text-night-text">
              <Moon size={17} strokeWidth={1.75} /> {t("settings.darkMode")}
            </span>
            <Toggle checked={theme === "dark"} onChange={toggle} label="" />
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
                    className="text-xs text-persimmon-700 dark:text-persimmon-500"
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
                onClick={() => {
                  setConfirmDelete(false);
                  showToast(
                    "Account deletion is a demo — nothing was deleted",
                    "error",
                  );
                }}
              >
                Delete
              </Button>
            </>
          }
        >
          <p>
            This removes your profile, matches, and conversations. In this demo
            nothing is actually deleted.
          </p>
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
      <ChevronRight size={16} strokeWidth={1.75} className="text-ink-500" />
    </button>
  );
}
