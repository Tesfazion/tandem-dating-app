import { useState } from "react";
import { Check } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import { useToast } from "../components/ui/Toast";
import { useProfiles } from "../context/ProfilesContext";
import plans from "../data/plans.json";

// Pricing page: Free vs Plus, monthly/3-month/6-month, USD/EUR/ETB selector.
export default function Plus() {
  const { showToast } = useToast();
  const { setIsPlus, isPlus: plusActive } = useProfiles();
  const [term, setTerm] = useState("quarterly");
  const [currency, setCurrency] = useState("USD");
  // Fixed mock rates; USD base prices from plans.json
  const currencies = { USD: { symbol: "$", rate: 1 }, EUR: { symbol: "€", rate: 0.92 }, ETB: { symbol: "Br", rate: 118 } };
  const { symbol, rate } = currencies[currency];
  const price = (usd) => `${symbol}${(usd * rate).toFixed(rate > 10 ? 0 : 2)}`;
  const plusPlans = {
    monthly: { label: "Monthly", months: 1, usd: 12 },
    quarterly: { label: "3 months", months: 3, usd: 27, best: true },
    semiannual: { label: "6 months", months: 6, usd: 48 },
  };
  const selected = plusPlans[term];

  return (
    <AppShell>
      <div className="mx-auto max-w-120 px-4 pt-5">
        <h1 className="font-display text-2xl text-oxblood-700 dark:text-night-text">
          Tandem Plus
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-night-muted">
          More likes, more second chances. Same conversation-first Tandem.
        </p>

        {/* Currency selector (fixed mock rates) */}
        <div className="mt-4 flex gap-2">
          {Object.keys(currencies).map((c) => (
            <Chip
              key={c}
              selected={currency === c}
              onClick={() => setCurrency(c)}
            >
              {c}
            </Chip>
          ))}
        </div>

        {/* Term selector */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {Object.entries(plusPlans).map(([key, p]) => (
            <button
              key={key}
              onClick={() => setTerm(key)}
              className={`relative rounded-[14px] border p-3 text-center text-sm font-medium transition-colors ${
                term === key
                  ? "border-oxblood-700 bg-oxblood-700 text-white"
                  : "border-line-200 bg-white text-ink-900 dark:border-night-700 dark:bg-night-800 dark:text-night-text"
              }`}
            >
              {p.best && (
                <span className="absolute -top-2 start-1/2 -translate-x-1/2 rounded-full bg-saffron-500 px-2 text-[10px] text-ink-900">
                  Best value
                </span>
              )}
              <span className="block">{p.label}</span>
              <span className="block text-xs opacity-80">{price(p.usd)}</span>
            </button>
          ))}
        </div>

        {/* Free vs Plus comparison */}
        <div className="mt-6 grid gap-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-[20px] border p-5 ${
                plan.highlight
                  ? "border-oxblood-700 bg-white dark:bg-night-800"
                  : "border-line-200 bg-white dark:border-night-700 dark:bg-night-900"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl text-oxblood-700 dark:text-night-text">
                  {plan.name}
                </h2>
                <span className="font-display text-lg text-ink-900 dark:text-night-text">
                  {plan.id === "plus"
                    ? `${price(selected.usd)} / ${selected.months} mo`
                    : "Free"}
                </span>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-ink-500 dark:text-night-muted">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      size={16}
                      strokeWidth={1.75}
                      className="mt-0.5 shrink-0 text-saffron-500"
                    />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Button
          size="lg"
          className="mt-5 w-full"
          onClick={() => {
            setIsPlus(true);
            showToast("Welcome to Tandem Plus — undo unlocked!");
          }}
        >
          {plusActive ? "You have Plus — renew" : "Get Tandem Plus"}
        </Button>
        <p className="mt-3 text-center text-xs text-ink-500 dark:text-night-muted">
          Demo checkout — no payment details are collected.
        </p>
      </div>
    </AppShell>
  );
}

