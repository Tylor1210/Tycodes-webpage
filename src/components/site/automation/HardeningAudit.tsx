import { useEffect, useRef, useState } from "react";

/*
 * Lane 03 visual: a sample production audit. "Run hardening" flips each check from FAIL to PASS in turn.
 * Sample data for illustration, labelled as such. Timers are cleared on unmount and on reset.
 */
const CHECKS = [
  { name: "Duplicate runs blocked", fail: "same lead processed 3x", pass: "repeat runs skipped" },
  { name: "API keys out of client code", fail: "key visible in browser", pass: "keys kept on the server" },
  { name: "Spending cap on AI tokens", fail: "no monthly limit", pass: "monthly limit set" },
  { name: "Rate limiting", fail: "unlimited requests", pass: "requests limited" },
  { name: "Error alerts", fail: "fails silently", pass: "alerts sent to you" },
  { name: "Human approval gate", fail: "AI emails customers directly", pass: "a person approves first" },
];

export default function HardeningAudit() {
  const [done, setDone] = useState(0);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const run = () => {
    clear();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return setDone(CHECKS.length);
    CHECKS.forEach((_, i) => timers.current.push(window.setTimeout(() => setDone(i + 1), (i + 1) * 280)));
  };
  const reset = () => {
    clear();
    setDone(0);
  };
  const finished = done === CHECKS.length;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-slate-100 shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-slate-700" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-slate-700" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-slate-700" />
        <span className="ml-2 font-mono text-xs text-slate-400">$ tycodes audit --production</span>
      </div>
      <ul className="px-4">
        {CHECKS.map((c, i) => {
          const ok = i < done;
          return (
            <li key={c.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-800 py-3 last:border-0">
              <span
                className={`w-12 shrink-0 rounded-sm border px-1.5 py-0.5 text-center font-mono text-[11px] font-semibold ${
                  ok ? "border-brand-400/60 text-brand-300" : "border-amber-400/60 text-amber-300"
                }`}
              >
                {ok ? "PASS" : "FAIL"}
              </span>
              <span className="min-w-[9rem] flex-1 text-sm">{c.name}</span>
              <span className="font-mono text-xs text-slate-400">{ok ? c.pass : c.fail}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-slate-800 px-4 py-3">
        <p className="font-mono text-sm" aria-live="polite">
          score <span className={finished ? "text-brand-300" : "text-amber-300"}>{done}/{CHECKS.length}</span>
        </p>
        {done === 0 ? (
          <button type="button" onClick={run} className="rounded-md border border-brand-400 px-4 py-2 font-mono text-xs font-semibold text-brand-300 hover:bg-slate-800">
            Run hardening
          </button>
        ) : (
          <button type="button" onClick={reset} className="rounded-md border border-slate-600 px-4 py-2 font-mono text-xs font-semibold text-slate-300 hover:bg-slate-800">
            Reset
          </button>
        )}
      </div>
      <p className="border-t border-slate-800 px-4 py-2.5 text-xs text-slate-400">Sample audit for illustration.</p>
    </div>
  );
}
