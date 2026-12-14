import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Pencil, SlidersHorizontal } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Chip from "../components/ui/Chip";
import Button from "../components/ui/Button";
import ProgressBar from "../components/ui/ProgressBar";
import ProfileSheet from "../components/discover/ProfileSheet";
import { useAuth } from "../context/AuthContext";
import profiles from "../data/profiles.json";

// My profile, shown exactly as others see it, with a completeness meter.
export default function Profile() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [preview, setPreview] = useState(false);
  const liveMode = user?.authMode === "supabase";

  const sample = profiles[0];
  const hideAge = user?.privacyPreferences?.hideAge || false;
  const me = {
    ...(liveMode ? {} : sample),
    ...user,
    name: user?.name || (liveMode ? "Your name" : "Demo member"),
    age: hideAge ? null : (ageFromBirthday(user?.birthday) || (liveMode ? null : sample.age)),
    city: user?.city || (liveMode ? "Add your city" : sample.city),
    job: user?.job || "Add your work",
    photos: user?.photos?.length ? user.photos : (liveMode ? [] : sample.photos),
    prompts: user?.prompts ? user.prompts.filter((prompt) => prompt.a?.trim()) : (liveMode ? [] : sample.prompts),
    interests: user?.interests ?? (liveMode ? [] : sample.interests),
    verified: false,
  };
  const displayName = user?.name || "Demo member";
  const hasSamplePhotos = !liveMode && !user?.photos?.length;

  const checklist = [
    { done: !!user?.photos?.length, label: "Photos added" },
    {
      done: (user?.prompts || []).filter((prompt) => prompt.a?.trim()).length >= 3,
      label: "3 prompts answered",
    },
    { done: !!user?.name && !!user?.city && !!user?.birthday, label: "Basic info" },
    { done: !!user?.interests?.length, label: "Interests picked" },
  ];
  const pct = Math.round(
    (checklist.filter((c) => c.done).length / checklist.length) * 100,
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pb-8 pt-5">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
            Your profile
          </h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => nav("/app/edit-profile")}
          >
            <Pencil size={16} strokeWidth={1.75} /> Edit
          </Button>
        </div>

        <img
          src={me.photos[0]}
          alt="Your profile photo"
          loading="lazy"
          className="mt-4 h-72 w-full rounded-[24px] object-cover"
        />
        {hasSamplePhotos && <p className="mt-2 text-xs text-ink-500 dark:text-night-muted">Sample profile photo shown until you add your own. This prototype uses fictional profiles.</p>}

        <div className="mt-4 flex items-center gap-1.5">
          <h2 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
            {displayName}{me.age ? `, ${me.age}` : ""}
          </h2>
        </div>
        <p className="mt-1 text-xs text-ink-500 dark:text-night-muted">Demo profile · not identity verified</p>
        <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">
          {me.city} · {me.job}
        </p>

        {/* Completeness meter */}
        <div className="mt-5 rounded-[20px] border border-line-200 bg-white p-4 dark:border-night-700 dark:bg-night-900">
          <ProgressBar value={pct} label="Profile complete" />
          <ul className="mt-3 space-y-1 text-sm">
            {checklist.map((c) => (
              <li
                key={c.label}
                className={
                  c.done ? "text-success" : "text-ink-500 dark:text-night-muted"
                }
              >
                {c.done ? "✓" : "•"} {c.label}
                {!c.done && (
                  <button
                    onClick={() => nav("/app/edit-profile")}
                    className="ms-2 text-xs text-saffron-700 dark:text-saffron-500"
                  >
                    Fix now
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Prompt cards as others see them */}
        <h3 className="mt-6 text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
          Prompts
        </h3>
        <div className="mt-2 space-y-3">
          {me.prompts.map((p) => (
            <div
              key={p.q}
              className="rounded-[20px] border border-line-200 bg-white p-4 dark:border-night-700 dark:bg-night-900"
            >
              <p className="font-display text-base text-oxblood-700 dark:text-saffron-500">
                {p.q}
              </p>
              <p className="mt-1.5 text-[15px] text-ink-900 dark:text-night-text">
                {p.a}
              </p>
            </div>
          ))}
        </div>

        <h3 className="mt-6 text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
          Interests
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {me.interests.map((it) => (
            <Chip key={it}>{it}</Chip>
          ))}
        </div>

        <Button
          variant="secondary"
          className="mt-8 w-full"
          onClick={() => setPreview(true)}
        >
          <SlidersHorizontal size={16} strokeWidth={1.75} /> Preview as others
          see it
        </Button>

        {preview && (
          <ProfileSheet
            profile={me}
            onClose={() => setPreview(false)}
            actions={null}
          />
        )}
      </div>
    </AppShell>
  );
}

function ageFromBirthday(birthday) {
  if (!birthday) return null;
  const birthDate = new Date(`${birthday}T00:00:00`);
  if (Number.isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const beforeBirthday = today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 21 ? age : null;
}

