import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Plus, Sparkles } from "lucide-react";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import Input from "../components/ui/Input";
import ProgressBar from "../components/ui/ProgressBar";
import { useAuth } from "../context/AuthContext";
import constants from "../data/constants.json";
import cities from "../data/cities.json";
import promptsData from "../data/prompts.json";

// Sample Unsplash portraits offered during onboarding.
const SAMPLES = [
  "photo-1494790108377-be9c29b29330",
  "photo-1500648767791-00dcc994a43e",
  "photo-1517841905240-472988babdf9",
  "photo-1506794778202-cad84cf45f1d",
  "photo-1529626455594-4ff0802cfb7e",
  "photo-1544005313-94ddf0286df2",
].map(
  (id) => `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`,
);

const STEPS = [
  "name",
  "gender",
  "city",
  "photos",
  "prompts",
  "interests",
  "lookingFor",
  "done",
];

// Multi-step onboarding with progress bar and saved progress.
export default function Onboarding() {
  const nav = useNavigate();
  const { user, setOnboarded, updateUser } = useAuth();
  const [step, setStep] = useState(() =>
    Number(localStorage.getItem("tandem_ob_step") || 0),
  );
  const [data, setData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tandem_ob_data")) || {};
    } catch {
      return {};
    }
  });
  const set = (patch) => setData((d) => ({ ...d, ...patch }));
  const next = () => {
    localStorage.setItem("tandem_ob_step", String(step + 1));
    localStorage.setItem("tandem_ob_data", JSON.stringify(data));
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => {
    localStorage.setItem("tandem_ob_step", String(Math.max(0, step - 1)));
    setStep((s) => Math.max(0, s - 1));
  };
  const finish = () => {
    updateUser(data);
    setOnboarded();
    localStorage.removeItem("tandem_ob_step");
    localStorage.removeItem("tandem_ob_data");
    nav("/app/discover");
  };

  const age = calcAge(data.birthday);
  const canNext =
    (STEPS[step] === "name" && data.name && age >= 21) ||
    (STEPS[step] === "gender" && data.gender && data.interestedIn) ||
    (STEPS[step] === "city" && data.city) ||
    (STEPS[step] === "photos" && data.photos?.length) ||
    (STEPS[step] === "prompts" &&
      data.prompts?.filter((p) => p.a?.trim()).length >= 3) ||
    (STEPS[step] === "interests" && data.interests?.length >= 5) ||
    (STEPS[step] === "lookingFor" && data.lookingFor) ||
    STEPS[step] === "done";

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-night-950">
      <div className="mx-auto max-w-md px-5 pb-10 pt-8">
        {/* Progress header */}
        <div className="mb-6">
          <ProgressBar value={step + 1} max={STEPS.length} />
          <p className="mt-2 text-center text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
            Step {step + 1} of {STEPS.length}
          </p>
        </div>

        <Step step={STEPS[step]} data={data} set={set} age={age} />

        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <Button variant="neutral" className="flex-1" onClick={back}>
              <ChevronLeft size={16} strokeWidth={1.75} /> Back
            </Button>
          )}
          {STEPS[step] === "done" ? (
            <Button size="lg" className="flex-1" onClick={finish}>
              Start swiping
            </Button>
          ) : (
            <Button
              size="lg"
              className="flex-1"
              disabled={!canNext}
              onClick={next}
            >
              Next
            </Button>
          )}
        </div>
        {user && (
          <p className="mt-4 text-center text-xs text-ink-500">
            Signing up as {user.email}
          </p>
        )}
      </div>
    </div>
  );
}

// Individual onboarding steps.
function Step({ step, data, set, age }) {
  switch (step) {
    case "name":
      return (
        <div className="space-y-4">
          <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
            First, the basics.
          </h1>
          <Input
            label="First name"
            value={data.name || ""}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="e.g. Selam"
          />
          <Input
            label="Birthday (you must be 21+)"
            type="date"
            value={data.birthday || ""}
            onChange={(e) => set({ birthday: e.target.value })}
          />
          {data.birthday && age < 21 && (
            <p role="alert" className="text-sm text-error">
              Tandem is for adults 21 and over.
            </p>
          )}
        </div>
      );
    case "gender":
      return (
        <div className="space-y-6">
          <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
            About you.
          </h1>
          <Choice
            label="Gender"
            options={constants.genders}
            value={data.gender}
            onChange={(v) => set({ gender: v })}
          />
          <Choice
            label="Pronouns"
            options={constants.pronouns}
            value={data.pronouns}
            onChange={(v) => set({ pronouns: v })}
          />
          <Choice
            label="Show me"
            options={constants.interestedIn}
            value={data.interestedIn}
            onChange={(v) => set({ interestedIn: v })}
          />
        </div>
      );
    case "city":
      return (
        <div>
          <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
            Where do you live?
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            We only ever show your city — never an exact location.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {cities.map((c) => (
              <Chip
                key={c.name}
                selected={data.city === c.name}
                onClick={() => set({ city: c.name })}
              >
                {c.name}
              </Chip>
            ))}
          </div>
        </div>
      );
    case "photos":
      return <PhotosStep data={data} set={set} />;
    case "prompts":
      return <PromptsStep data={data} set={set} />;
    case "interests":
      return (
        <div>
          <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
            Pick 5–8 interests.
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            These become conversation starters.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {promptsData.interests.map((it) => (
              <Chip
                key={it.name}
                selected={data.interests?.includes(it.name)}
                onClick={() =>
                  set({
                    interests: data.interests?.includes(it.name)
                      ? data.interests.filter((x) => x !== it.name)
                      : [...(data.interests || []), it.name].slice(0, 8),
                  })
                }
              >
                {it.name}
              </Chip>
            ))}
          </div>
        </div>
      );
    case "lookingFor":
      return (
        <div>
          <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
            What are you looking for?
          </h1>
          <div className="mt-4 space-y-2">
            {constants.lookingFor.map((o) => (
              <button
                key={o}
                onClick={() => set({ lookingFor: o })}
                className={`w-full rounded-[14px] border p-4 text-start text-sm font-medium ${
                  data.lookingFor === o
                    ? "border-oxblood-700 bg-oxblood-100 dark:bg-night-800"
                    : "border-line-200 bg-white dark:border-night-700 dark:bg-night-900"
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      );
    case "done":
      return (
        <div className="py-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-saffron-100">
            <Sparkles
              size={26}
              strokeWidth={1.75}
              className="text-saffron-700"
            />
          </span>
          <h1 className="mt-5 font-display text-3xl text-oxblood-700 dark:text-night-text">
            You're all set, {data.name}.
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Answer your prompts honestly, add a photo you actually like, and the
            right people will find you.
          </p>
        </div>
      );
    default:
      return null;
  }
}

// Reusable single-choice list.
function Choice({ label, options, value, onChange }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink-900 dark:text-night-text">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o} selected={value === o} onClick={() => onChange(o)}>
            {o}
          </Chip>
        ))}
      </div>
    </div>
  );
}

// Photo upload with local previews + sample photos fallback.
function PhotosStep({ data, set }) {
  const photos = data.photos || [];
  const addFiles = (files) => {
    const urls = files
      .slice(0, 6 - photos.length)
      .map((f) => URL.createObjectURL(f));
    set({ photos: [...photos, ...urls] });
  };
  return (
    <div>
      <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
        Add your photos.
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        Up to 6. First one is your main photo.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {photos.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`Photo ${i + 1}`}
            className="h-28 w-full rounded-[14px] object-cover"
          />
        ))}
        {photos.length < 6 && (
          <label className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-[14px] border border-dashed border-line-200 text-ink-500 dark:border-night-700">
            <Plus size={20} strokeWidth={1.75} />
            <span className="mt-1 text-xs">Add</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => addFiles([...e.target.files])}
            />
          </label>
        )}
      </div>
      <Button
        variant="secondary"
        className="mt-4 w-full"
        onClick={() => set({ photos: [...SAMPLES] })}
      >
        Use sample photos
      </Button>
    </div>
  );
}

// Pick 3 prompts + write answers.
function PromptsStep({ data, set }) {
  const chosen = data.prompts || [];
  const pick = (q) => {
    if (chosen.some((p) => p.q === q)) return;
    if (chosen.length >= 3) return;
    set({ prompts: [...chosen, { q, a: "" }] });
  };
  return (
    <div>
      <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
        Pick 3 prompts.
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        This is where your personality lives.
      </p>

      <div className="mt-4 max-h-52 space-y-1.5 overflow-y-auto rounded-[14px] border border-line-200 p-3 dark:border-night-700">
        {promptsData.prompts.map((q) => (
          <button
            key={q}
            onClick={() => pick(q)}
            disabled={chosen.some((p) => p.q === q) || chosen.length >= 3}
            className={`block w-full rounded-[10px] px-3 py-2 text-start text-sm ${
              chosen.some((p) => p.q === q)
                ? "bg-oxblood-700 text-white"
                : "text-ink-900 hover:bg-oxblood-100 dark:text-night-text dark:hover:bg-night-800"
            } disabled:opacity-50`}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {chosen.map((p, i) => (
          <div key={p.q}>
            <p className="font-display text-base text-oxblood-700 dark:text-saffron-500">
              {p.q}
            </p>
            <textarea
              rows={2}
              maxLength={180}
              aria-label={`Answer for ${p.q}`}
              placeholder="Your answer…"
              value={p.a}
              onChange={(e) =>
                set({
                  prompts: chosen.map((x, j) =>
                    j === i ? { ...x, a: e.target.value } : x,
                  ),
                })
              }
              className="mt-1 w-full rounded-[14px] border border-line-200 p-3 text-sm dark:border-night-700 dark:bg-night-900 dark:text-night-text"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// Age from an ISO date string.
function calcAge(iso) {
  if (!iso) return 0;
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
}

