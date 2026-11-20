import { useState } from "react";
import { Check } from "lucide-react";
import BookButton from "../BookButton";

/*
 * Lane 01 visual: tap the tools you pay for and see the yearly total.
 * CONSTRAINT: prices are examples, said so on screen. It only adds up what the visitor picks, it never claims a saving.
 */
const TOOLS = [
  { id: "crm", name: "CRM", price: 90 },
  { id: "board", name: "Project board", price: 60 },
  { id: "sheet", name: "Spreadsheet database", price: 45 },
  { id: "forms", name: "Forms", price: 30 },
  { id: "sched", name: "Scheduling", price: 25 },
  { id: "chat", name: "Team chat", price: 40 },
  { id: "report", name: "Reporting", price: 70 },
  { id: "glue", name: "Automation glue", price: 75 },
];
const START = ["crm", "board", "sheet", "forms", "chat", "glue"];

export default function ToolCostPicker() {
  const [picked, setPicked] = useState<string[]>(START);
  const monthly = TOOLS.filter((t) => picked.includes(t.id)).reduce((sum, t) => sum + t.price, 0);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3 font-mono text-xs text-slate-500">
        <span>Tap the tools you pay for</span>
        <span aria-live="polite">{picked.length} selected</span>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {TOOLS.map((t) => {
          const on = picked.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(t.id)}
              className={`flex items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors motion-reduce:transition-none ${
                on ? "border-brand-700 bg-brand-50 text-slate-900" : "border-slate-200 bg-white text-slate-500 hover:border-slate-400"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-sm border ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300"}`}
                >
                  {on && <Check size={12} />}
                </span>
                {t.name}
              </span>
              <span className="font-mono text-xs tabular-nums">${t.price}/mo</span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-slate-300 pt-5">
        <div>
          <p className="text-sm text-slate-600">You are spending</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-4xl font-semibold tabular-nums tracking-tight">${(monthly * 12).toLocaleString("en-US")}</span>
            <span className="text-slate-500">/ year</span>
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">${monthly.toLocaleString("en-US")} a month on separate logins</p>
        </div>
        <BookButton analyticsId="automation-portal-book" label="Fold into one portal" size="md" arrow={false} />
      </div>
      <p className="mt-4 text-xs text-slate-500">Example prices. Your audit uses your real bills.</p>
    </div>
  );
}
