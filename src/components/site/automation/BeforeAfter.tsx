import { useState } from "react";
import { Check } from "lucide-react";

/*
 * Lane 04 visual: an old Access window versus a web app, with a Before / After switch.
 * Sample data for illustration. The retro colors in the "before" window are on purpose, they are the point.
 */
function Before() {
  return (
    <div className="overflow-hidden rounded-md border-2 border-[#0b2a6f] bg-[#d4d0c8] text-[13px] text-slate-900">
      <div className="flex items-center justify-between bg-[#0b2a6f] px-3 py-1.5 font-semibold text-white">
        <span>JOBS_MASTER_v7_FINAL(2).mdb</span>
        <span aria-hidden className="font-mono text-xs">_ ▫ x</span>
      </div>
      <div className="flex gap-4 border-b border-slate-400 px-3 py-1">
        {["File", "Edit", "Records", "Tools", "Window"].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <div className="overflow-x-auto p-2">
        <table className="w-full min-w-[30rem] border-collapse bg-white text-left">
          <thead>
            <tr className="bg-[#ece9d8]">
              {["JobID", "Customer", "Status", "Invoiced?", "Notes"].map((h) => (
                <th key={h} className="border border-slate-300 px-2 py-1 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["1042", "Rivera Plaza", "open??", "N", "ask Linda"],
              ["1042", "Rivera Plaza LLC", "done", "Y", "dup? check w/ office"],
              ["1043", "Ocean Ave Bldg", "in progress", "", "see paper file"],
            ].map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className="border border-slate-300 px-2 py-1">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-3 pb-2 text-xs text-red-900">Only works on the front desk PC. Last backup unknown.</p>
    </div>
  );
}

function After() {
  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white text-sm">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <span className="font-mono text-xs text-brand-800">ops.yourbusiness.com / jobs</span>
        <span className="rounded-sm border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">Signed in as office</span>
      </div>
      <div className="overflow-x-auto p-3">
        <table className="w-full min-w-[30rem] border-collapse text-left">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-slate-500">
              {["Job", "Customer", "Status", "Invoiced"].map((h) => (
                <th key={h} className="border-b border-slate-200 px-2 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["1042", "Rivera Plaza LLC", "Done", "Yes"],
              ["1043", "Ocean Ave Bldg", "In progress", "Not yet"],
            ].map((r, i) => (
              <tr key={i} className="border-b border-slate-100 last:border-0">
                {r.map((c, j) => (
                  <td key={j} className={`px-2 py-2 ${j === 2 ? "font-medium text-brand-800" : ""}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-1.5 border-t border-slate-200 px-4 py-3 text-xs text-slate-700 sm:grid-cols-2">
        {["Works from any phone or laptop", "A login for each role", "Duplicate customers merged", "Backed up automatically"].map((t) => (
          <li key={t} className="flex items-center gap-1.5">
            <Check size={14} className="text-brand-700" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BeforeAfter() {
  const [after, setAfter] = useState(false);
  const btn = (on: boolean) =>
    `px-4 py-2 font-mono text-xs font-semibold transition-colors motion-reduce:transition-none ${on ? "bg-brand-700 text-white" : "text-slate-600 hover:bg-slate-100"}`;
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <div role="group" aria-label="Compare" className="inline-flex overflow-hidden rounded-md border border-slate-300 bg-white">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)} className={btn(!after)}>
            Before
          </button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)} className={btn(after)}>
            After
          </button>
        </div>
      </div>
      {after ? <After /> : <Before />}
      <p className="mt-3 text-xs text-slate-500">Sample data for illustration.</p>
    </div>
  );
}
