import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Plus, Sparkles, X } from "lucide-react";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import Input from "../components/ui/Input";
import ProgressBar from "../components/ui/ProgressBar";
import { useAuth } from "../context/AuthContext";
import constants from "../data/constants.json";
import cities from "../data/cities.json";
import promptsData from "../data/prompts.json";
import DemoNotice from "../components/ui/DemoNotice";
import { useToast } from "../components/ui/Toast";
import { calculateAge } from "../utils/date";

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
  const { user } = useAuth();
  if (user?.authMode !== "supabase") {
    return <main className="grid min-h-screen place-items-center bg-cream-50 px-6 text-center dark:bg-night-950"><div><h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">Account service unavailable</h1><p className="mt-3 max-w-md text-sm leading-6 text-ink-500 dark:text-night-muted">Connect your Tandem account before creating a profile.</p></div></main>;
  }
  return <OnboardingFlow />;
}

function OnboardingFlow() {
  const nav = useNavigate();
  const { showToast } = useToast();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({});
  const [saving, setSaving] = useState(false);
  const safeData = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  const currentStep = Math.min(Math.max(Number(step) || 0, 0), STEPS.length - 1);
  const set = (patch) => setData((d) => ({ ...d, ...patch }));
  const next = () => {
    setStep(Math.min(currentStep + 1, STEPS.length - 1));
  };
  const back = () => {
    setStep(Math.max(0, currentStep - 1));
  };
  const finish = async () => {
    if (saving) return;
    if (!(safeData.photos || []).some((photo) => typeof photo === "string" && photo.startsWith("data:image/"))) {
      showToast("Upload a real profile photo to finish creating your live profile.", "error");
      return;
    }
    setSaving(true);
    try {
      await updateUser({ ...safeData, onboarded: true });
      setStep(0);
      setData({});
      nav("/app/discover");
    } catch (error) {
      showToast(error.message || "Could not save your profile. Please retry.", "error");
    } finally {
      setSaving(false);
    }
  };

  const age = calculateAge(data.birthday);
  const canNext =
    (STEPS[currentStep] === "name" && safeData.name?.trim() && age >= 21) ||
    (STEPS[currentStep] === "gender" && safeData.gender && safeData.interestedIn) ||
    (STEPS[currentStep] === "city" && safeData.city) ||
    (STEPS[currentStep] === "photos" && safeData.photos?.length) ||
    (STEPS[currentStep] === "prompts" &&
      safeData.prompts?.filter((p) => p.a?.trim()).length >= 3) ||
    (STEPS[currentStep] === "interests" && safeData.interests?.length >= 5) ||
    (STEPS[currentStep] === "lookingFor" && safeData.lookingFor) ||
    STEPS[currentStep] === "done";

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-night-950">
      <DemoNotice />
      <div className="mx-auto max-w-md px-5 pb-10 pt-8">
        {/* Progress header */}
        <div className="mb-6">
          <ProgressBar value={step + 1} max={STEPS.length} />
          <p className="mt-2 text-center text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
            Step {currentStep + 1} of {STEPS.length}
          </p>
        </div>

        <Step step={STEPS[currentStep]} data={safeData} set={set} age={age} />
        {!canNext && <p role="status" className="mt-4 rounded-xl bg-white px-4 py-3 text-xs leading-5 text-ink-500 dark:bg-night-900 dark:text-night-muted">{stepRequirement(STEPS[currentStep])}</p>}

        <div className="mt-8 flex gap-3">
          {currentStep > 0 && (
            <Button variant="neutral" className="flex-1" onClick={back}>
              <ChevronLeft className="rtl:rotate-180" size={16} strokeWidth={1.75} /> Back
            </Button>
          )}
          {STEPS[currentStep] === "done" ? (
            <Button size="lg" className="flex-1" disabled={saving} onClick={finish}>
              {saving ? "Saving profile…" : "Continue to discovery"}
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

function stepRequirement(step) {
  const requirements = {
    name: "Add a first name and birthday showing you are at least 21 to continue.",
    gender: "Choose your gender and who you would like to see. Pronouns are optional.",
    city: "Choose the city you currently live in.",
    photos: "Add at least one of your own photos to continue.",
    prompts: "Answer all three prompts to continue.",
    interests: "Choose at least five interests to continue.",
    lookingFor: "Choose what you are looking for to continue.",
  };
  return requirements[step] || "Complete this step to continue.";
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
            Your profile only shows your city. Connected location sharing will be separate, opt-in, and limited to an active match chat.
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

// Photo upload with local previews before private-storage upload.
function PhotosStep({ data, set }) {
  const photos = data.photos || [];
  const [photoError, setPhotoError] = useState("");
  const addFiles = async (files) => {
    setPhotoError("");
    const selected = files.slice(0, 6 - photos.length);
    if (selected.some((file) => !file.type.startsWith("image/") || file.size > 12 * 1024 * 1024)) {
      setPhotoError("Choose image files under 12 MB each.");
      return;
    }
    try {
      const optimized = await Promise.all(selected.map(resizePhoto));
      set({ photos: [...photos, ...optimized] });
    } catch {
      setPhotoError("That image could not be prepared. Try a different photo.");
    }
  };
  return (
    <div>
      <h1 className="font-display text-3xl text-oxblood-700 dark:text-night-text">
        Add your photos.
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        Up to 6. First one is your main photo. Photos stay in memory until you finish, then upload to private storage for review. Refreshing this page clears this draft.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {photos.map((src, i) => (
          <div key={`${src.slice(0, 24)}-${i}`} className="relative">
            <img src={src} alt={`Profile photo ${i + 1}`} className="h-28 w-full rounded-[14px] object-cover" />
            <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ photos: photos.filter((_, index) => index !== i) })} className="absolute end-1 top-1 grid h-11 w-11 place-items-center rounded-full bg-black/70 text-white"><X size={15} /></button>
          </div>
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
              onChange={(e) => { void addFiles([...e.target.files]); e.target.value = ""; }}
            />
          </label>
        )}
      </div>
      {photoError && <p role="alert" className="mt-2 text-sm text-error">{photoError}</p>}
    </div>
  );
}

function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Canvas unavailable"));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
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
