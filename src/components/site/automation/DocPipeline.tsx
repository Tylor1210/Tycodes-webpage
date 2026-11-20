import { useEffect, useState } from "react";

/*
 * Lane 02 visual: a document moves through five steps, then a calculator for the cost of typing it in by hand.
 * GOTCHA: the first render must match the server render, so state starts fixed and the timer only runs in an effect.
 * It does not autoplay under prefers-reduced-motion. Clicking a step stops autoplay.
 */
const STEPS = [
  { name: "Intake", body: "Email, upload or portal" },
  { name: "Extract", body: "AI pulls every field" },
  { name: "Validate", body: "Totals, dates and IDs checked by code" },
  { name: "Route", body: "Unsure? A person approves it" },
  { name: "Sync", body: "Clean record in your books or ERP" },
];

export default function DocPipeline() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hours, setHours] = useState(20);
  const [rate, setRate] = useState(32);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), 1800);
    return () => window.clearInterval(id);
  }, [auto]);

  const yearly = hours * rate * 52;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <ol className="grid gap-2.5 sm:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              aria-current={i === active ? "step" : undefined}
              onClick={() => {
                setAuto(false);
                setActive(i);
              }}
              className={`h-full w-full rounded-md border p-3 text-left transition-colors motion-reduce:transition-none ${
                i === active ? "border-brand-700 bg-brand-50" : "border-slate-200 bg-white hover:border-slate-400"
              }`}
            >
              <span className="font-mono text-xs text-brand-700">0{i + 1}</span>
              <span className="mt-1 block text-sm font-semibold">{s.name}</span>
              <span className="mt-1 block text-xs leading-snug text-slate-600">{s.body}</span>
            </button>
          </li>
        ))}
      </ol>

      <div aria-hidden className="relative mt-3 hidden h-10 rounded-md border border-dashed border-slate-300 bg-slate-50 sm:block">
        <div
          className="absolute inset-y-1 w-1/5 px-1 transition-[left] duration-700 motion-reduce:transition-none"
          style={{ left: `${active * 20}%` }}
        >
          <div
            className={`flex h-full items-center justify-center rounded-sm border px-2 font-mono text-xs ${
              active === 3 ? "border-amber-500 bg-amber-50 text-amber-900" : "border-brand-700 bg-white text-brand-800"
            }`}
          >
            {active === 3 ? "needs review" : "invoice.pdf"}
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 border-t border-dashed border-slate-300 pt-5 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div>
            <label htmlFor="doc-hours" className="flex items-baseline justify-between text-sm text-slate-700">
              Hours a week your team spends on data entry
              <span className="font-mono text-brand-700">{hours} hrs</span>
            </label>
            <input id="doc-hours" type="range" min={1} max={60} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="mt-2 w-full accent-brand-700" />
          </div>
          <div>
            <label htmlFor="doc-rate" className="flex items-baseline justify-between text-sm text-slate-700">
              What an hour of their time costs you
              <span className="font-mono text-brand-700">${rate}</span>
            </label>
            <input id="doc-rate" type="range" min={10} max={150} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-2 w-full accent-brand-700" />
          </div>
        </div>
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Manual entry is costing you</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold tabular-nums tracking-tight">${yearly.toLocaleString("en-US")}</span>
            <span className="text-slate-500">/ year</span>
          </p>
          <p className="mt-1 font-mono text-xs text-brand-700">{(hours * 52).toLocaleString("en-US")} hours a year of typing</p>
        </div>
      </div>
    </div>
  );
}
