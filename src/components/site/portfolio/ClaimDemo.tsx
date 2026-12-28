import { useState } from "react";
import { Check, X } from "lucide-react";
import { CLAIMS, EVIDENCE, checkClaim } from "./claimCheck";

/** "Try it" section: runs a small version of Job Fit Agent's rule check in the browser. No network. */
export default function ClaimDemo() {
  // Starts on a claim that fails, so the point lands before anyone clicks.
  const [picked, setPicked] = useState(1);
  const result = checkClaim(CLAIMS[picked], EVIDENCE);

  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 lg:grid-cols-2">
      <fieldset className="min-w-0 bg-[#0f1720] p-6 sm:p-8">
        <legend className="float-left mb-4 w-full text-sm font-medium text-slate-400">Pick a résumé line</legend>
        <div className="clear-both space-y-3">
          {CLAIMS.map((claim, i) => (
            <label
              key={claim}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-white/15 p-4 transition-colors hover:border-white/40 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-400/10 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-400"
            >
              <input
                type="radio"
                name="claim"
                checked={picked === i}
                onChange={() => setPicked(i)}
                className="mt-1 h-4 w-4 shrink-0 accent-teal-400 focus-visible:outline-none"
              />
              <span>{claim}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col bg-[#0f1720] p-6 sm:p-8">
        <p className="text-sm font-medium text-slate-400">What the evidence says</p>
        <p className="mt-4 leading-relaxed text-slate-200">{EVIDENCE}</p>
        <div aria-live="polite" className="mt-8 border-t border-white/10 pt-6 lg:mt-auto">
          <p className={`flex items-center gap-2.5 text-2xl font-semibold ${result.ok ? "text-brand-300" : "text-rose-300"}`}>
            {result.ok ? <Check size={24} aria-hidden /> : <X size={24} aria-hidden />}
            {result.ok ? "Accepted" : "Rejected"}
          </p>
          <p className="mt-2 min-h-[1.75rem] text-slate-300">
            {result.ok ? "Every number and tool is backed by the evidence." : `${result.reasons.join(". ")}.`}
          </p>
        </div>
      </div>
    </div>
  );
}
