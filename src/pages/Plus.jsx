import { useState } from "react";
import { Check } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import { useToast } from "../components/ui/Toast";
import { useProfiles } from "../context/ProfilesContext";
import plans from "../data/plans.json";

const symbols = { USD: "$", EUR: "€", ETB: "Br " };

export default function Plus() {
  const { showToast } = useToast();
  const { setIsPlus, isPlus: plusActive } = useProfiles();
  const [term, setTerm] = useState("quarterly");
  const [currency, setCurrency] = useState("USD");
  const selected = plans.plus.plans.find((plan) => plan.id === term) || plans.plus.plans[0];
  const price = (amount) => `${symbols[currency]}${Number(amount).toLocaleString("en", { maximumFractionDigits: 2 })}`;

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pb-8 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">Tandem Plus</h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">More chances to connect, with the same conversation-first experience.</p>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold text-ink-500 dark:text-night-muted">Display currency</p>
          <div className="flex gap-2">{Object.keys(symbols).map((code) => <Chip key={code} selected={currency === code} onClick={() => setCurrency(code)}>{code}</Chip>)}</div>
          <p className="mt-2 text-[11px] leading-4 text-ink-500 dark:text-night-muted">Demo prices from the local plan data. No payment is processed; tax, billing, and renewal are not configured.</p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {plans.plus.plans.map((plan) => (
            <button key={plan.id} onClick={() => setTerm(plan.id)} aria-pressed={term === plan.id} className={`rounded-[14px] border p-3 text-center text-sm font-medium transition-colors ${term === plan.id ? "border-oxblood-700 bg-oxblood-700 text-white" : "border-line-200 bg-white text-ink-900 dark:border-night-700 dark:bg-night-800 dark:text-night-text"}`}>
              <span className="block">{plan.months} {plan.months === 1 ? "month" : "months"}</span>
              <span className="mt-1 block text-xs opacity-80">{price(plan.price[currency])} total</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-3">
          {[
            { id: "free", name: plans.free.name, price: "Free", features: plans.free.features },
            { id: "plus", name: plans.plus.name, price: `${price(selected.price[currency])} / ${selected.months} mo`, features: plans.plus.features },
          ].map((plan) => (
            <section key={plan.id} className={`rounded-[20px] border p-5 ${plan.id === "plus" ? "border-oxblood-700 bg-white dark:bg-night-800" : "border-line-200 bg-white dark:border-night-700 dark:bg-night-900"}`}>
              <div className="flex items-baseline justify-between gap-3"><h2 className="font-display text-xl text-oxblood-700 dark:text-night-text">{plan.name}</h2><span className="text-end font-display text-lg text-ink-900 dark:text-night-text">{plan.price}</span></div>
              <ul className="mt-3 space-y-2 text-sm text-ink-500 dark:text-night-muted">{plan.features.map((feature) => <li key={feature} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-saffron-500" aria-hidden="true" />{feature}</li>)}</ul>
            </section>
          ))}
        </div>

        <Button size="lg" className="mt-5 w-full" onClick={() => { setIsPlus(true); showToast("Demo Plus enabled. No payment was processed."); }}>
          {plusActive ? "Demo Plus is enabled" : "Preview Plus"}
        </Button>
        <p className="mt-3 text-center text-xs text-ink-500 dark:text-night-muted">Prototype only — no billing, renewal, or payment details.</p>
      </div>
    </AppShell>
  );
}
