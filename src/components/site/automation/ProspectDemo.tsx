import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Loader2 } from "lucide-react";

/*
 * Lane 05 visual: type a website, press the button, watch a demo page get "built".
 * CONSTRAINT: nothing leaves the browser. This is a scripted illustration, not the real auditor, and the
 * output says so. The real tool is /audit.
 */
const STAGES = ["Reading their public site", "Scoring what it finds", "Building their audit page"];
const DEFAULT_SITE = "acme-roofing.com";

export default function ProspectDemo() {
  const [site, setSite] = useState(DEFAULT_SITE);
  const [stage, setStage] = useState(-1); // -1 waiting, 0..2 working, 3 done
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const run = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return setStage(3);
    setStage(0);
    [1, 2, 3].forEach((s) => timers.current.push(window.setTimeout(() => setStage(s), s * 800)));
  };
  const shown = site.trim() || DEFAULT_SITE;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <label htmlFor="prospect-site" className="font-mono text-xs text-slate-500">Prospect&apos;s website</label>
      <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
        <input
          id="prospect-site"
          value={site}
          maxLength={60}
          onChange={(e) => setSite(e.target.value)}
          spellCheck={false}
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2.5 font-mono text-sm focus:border-brand-700 focus:outline-none focus:ring-1 focus:ring-brand-700"
        />
        <button type="button" onClick={run} className="rounded-md bg-brand-700 px-4 py-2.5 font-mono text-sm font-semibold text-white transition-colors hover:bg-brand-800">
          Build their page
        </button>
      </div>

      <div aria-live="polite" className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm">
        {stage < 0 && (
          <p className="flex items-center gap-2 font-mono text-xs text-slate-500">
            <span aria-hidden className="h-2 w-2 rounded-full bg-brand-700" />
            waiting for a new lead
          </p>
        )}
        {stage >= 0 && stage < 3 && (
          <ul className="space-y-2">
            {STAGES.map((s, i) => (
              <li key={s} className={`flex items-center gap-2 ${i > stage ? "text-slate-400" : "text-slate-800"}`}>
                {i < stage ? <Check size={16} className="text-brand-700" aria-hidden /> : i === stage ? <Loader2 size={16} className="animate-spin text-brand-700 motion-reduce:animate-none" aria-hidden /> : <span aria-hidden className="h-4 w-4" />}
                {s}
              </li>
            ))}
          </ul>
        )}
        {stage === 3 && (
          <div>
            <p className="font-semibold">Audit page for {shown}</p>
            <ul className="mt-2 space-y-1.5 text-slate-700">
              {["How the site reads on a phone", "Their local listing and reviews", "Where visitors could drop off", "An ROI estimate for the call"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check size={16} className="text-brand-700" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">Sample output for illustration.</p>
          </div>
        )}
      </div>
      <Link to="/audit" data-analytics-id="automation-live-audit" className="mt-4 inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-brand-800 hover:underline">
        Run the live version on your own site <ArrowRight size={16} aria-hidden />
      </Link>
    </div>
  );
}
