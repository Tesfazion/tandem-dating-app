import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, PencilLine } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Chip from "../components/ui/Chip";
import { useToast } from "../components/ui/Toast";
import { useAuth } from "../context/AuthContext";
import promptsData from "../data/prompts.json";
import constants from "../data/constants.json";

// Edit profile: basic info, prompt swap + answers, interests (5–8), looking for.
export default function EditProfile() {
  const { showToast } = useToast();
  const { user, updateUser } = useAuth();
  const nav = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [job, setJob] = useState(user?.job || "");
  const [city, setCity] = useState(user?.city || "Addis Ababa");
  const [lookingFor, setLookingFor] = useState(user?.lookingFor || "Long-term partner");
  const [prompts, setPrompts] = useState(
    user?.prompts || [
      { q: promptsData.prompts[0], a: "" },
      { q: promptsData.prompts[1], a: "" },
      { q: promptsData.prompts[2], a: "" },
    ],
  );
  const [interests, setInterests] = useState(user?.interests || []);

  useEffect(() => {
    if (!user?.id) return;
    setName(user.name || "");
    setJob(user.job || "");
    setCity(user.city || "Addis Ababa");
    setLookingFor(user.lookingFor || "Long-term partner");
    if (user.prompts) setPrompts(user.prompts);
    if (user.interests) setInterests(user.interests);
  }, [user?.id, user?.name, user?.job, user?.city, user?.lookingFor, user?.prompts, user?.interests]);

  const toggleInterest = (name) =>
    setInterests((s) =>
      s.includes(name)
        ? s.filter((x) => x !== name)
        : s.length < 8
          ? [...s, name]
          : s,
    );

  const save = async () => {
    if (!name.trim() || !city.trim()) {
      showToast("Add a display name and city before saving", "error");
      return;
    }
    if (prompts.filter((prompt) => prompt.a?.trim()).length < 3) {
      showToast("Answer all three prompts before saving", "error");
      return;
    }
    if (interests.length < 5) {
      showToast("Choose at least five interests before saving", "error");
      return;
    }
    try {
      await updateUser({ name: name.trim(), job: job.trim(), city: city.trim(), prompts, interests, lookingFor });
      showToast("Profile updated");
      nav("/app/profile");
    } catch (error) {
      showToast(error.message || "Could not save your profile. Please retry.", "error");
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pb-10 pt-5">
        <button
          onClick={() => nav(-1)}
          aria-label="Back"
          className="rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800"
        >
          <ChevronLeft className="rtl:rotate-180" size={20} strokeWidth={1.75} />
        </button>

        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          Edit profile
        </h1>

        {/* Basic info */}
        <section className="mt-4 space-y-3">
          <Input
            label="Display name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Job"
            value={job}
            onChange={(e) => setJob(e.target.value)}
          />
          <Input
            label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </section>

        {/* Prompts */}
        <h2 className="mt-7 text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
          Prompts — pick a question, write your answer
        </h2>
        <div className="mt-3 space-y-4">
          {prompts.map((p, i) => (
            <div
              key={i}
              className="rounded-[20px] border border-line-200 bg-white p-4 dark:border-night-700 dark:bg-night-900"
            >
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink-900 dark:text-night-text">
                <PencilLine size={15} strokeWidth={1.75} /> Question {i + 1}
              </label>
              <select
                aria-label={`Prompt question ${i + 1}`}
                value={p.q}
                onChange={(e) =>
                  setPrompts((s) =>
                    s.map((x, j) =>
                      j === i ? { ...x, q: e.target.value } : x,
                    ),
                  )
                }
                className="h-11 w-full rounded-[14px] border border-line-200 bg-white px-3 text-sm dark:border-night-700 dark:bg-night-800 dark:text-night-text"
              >
                {promptsData.prompts.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
              <textarea
                aria-label={`Answer for prompt ${i + 1}`}
                rows={2}
                maxLength={180}
                placeholder="Your answer — specific beats generic"
                value={p.a}
                onChange={(e) =>
                  setPrompts((s) =>
                    s.map((x, j) =>
                      j === i ? { ...x, a: e.target.value } : x,
                    ),
                  )
                }
                className="mt-2 w-full rounded-[14px] border border-line-200 p-3 text-sm dark:border-night-700 dark:bg-night-800 dark:text-night-text"
              />
            </div>
          ))}
        </div>

        {/* Interests */}
        <h2 className="mt-7 text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
          Interests ({interests.length}/8 — pick 5 to 8)
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {promptsData.interests.map((it) => (
            <Chip
              key={it.name}
              selected={interests.includes(it.name)}
              onClick={() => toggleInterest(it.name)}
            >
              {it.name}
            </Chip>
          ))}
        </div>

        {/* Looking for */}
        <h2 className="mt-7 text-xs uppercase tracking-[0.12em] text-ink-500 dark:text-night-muted">
          Looking for
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {constants.lookingFor.map((o) => (
            <Chip
              key={o}
              selected={lookingFor === o}
              onClick={() => setLookingFor(o)}
            >
              {o}
            </Chip>
          ))}
        </div>

        <Button size="lg" className="mt-8 w-full" onClick={save}>
          Save changes
        </Button>
      </div>
    </AppShell>
  );
}

