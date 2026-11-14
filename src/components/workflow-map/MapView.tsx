import { Check, Hammer, Plus, Power, type LucideIcon } from "lucide-react";
import type { StageResolution, StageState } from "@/lib/workflowMap/engine";
import { STATE_COPY, kindLabel, toolById } from "./format";

/*
 * The map: stages left to right on desktop (md and up), stacked top to bottom on phones.
 * CONSTRAINT: state is always shown as text plus an icon, never by color alone.
 * Turn on is the most prominent style on purpose (filled), because it is the cheapest win.
 */
const STATE_ICON: Record<StageState, LucideIcon> = { running: Check, "turn-on": Power, add: Plus, build: Hammer };

const NODE_STYLE: Record<StageState, string> = {
  running: "border-slate-200 bg-white text-slate-800 hover:border-slate-400",
  "turn-on": "border-brand-700 bg-brand-700 text-white shadow-md hover:bg-brand-800",
  add: "border-2 border-slate-500 bg-white text-slate-900 hover:border-slate-900",
  build: "border-dashed border-slate-500 bg-slate-50 text-slate-900 hover:border-slate-900",
};
const TAG_STYLE: Record<StageState, string> = {
  running: "bg-slate-100 text-slate-700",
  "turn-on": "bg-brand-700 text-white",
  add: "bg-slate-100 text-slate-900",
  build: "bg-slate-200 text-slate-900",
};

/** onNode: the tag sits on the filled Turn on node, so it flips to a light tag. */
export function StateTag({ state, onNode = false }: { state: StageState; onNode?: boolean }) {
  const Icon = STATE_ICON[state];
  const style = onNode && state === "turn-on" ? "bg-white text-brand-800" : TAG_STYLE[state];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-xs font-semibold ${style}`}>
      <Icon size={13} aria-hidden />
      {STATE_COPY[state].label}
    </span>
  );
}

export default function MapView({
  resolutions,
  onOpen,
}: {
  resolutions: StageResolution[];
  onOpen: (stageId: string) => void;
}) {
  return (
    <div>
      <ol aria-label="Your customer map, in order" className="flex flex-col md:flex-row md:items-stretch md:overflow-x-auto md:pb-2">
        {resolutions.map((r, i) => {
          const tool = toolById(r.toolId);
          return (
            <li key={r.stage.id} className="flex flex-col md:min-w-[8.5rem] md:flex-1 md:flex-row md:items-center">
              <button
                type="button"
                onClick={() => onOpen(r.stage.id)}
                aria-haspopup="dialog"
                className={`flex w-full flex-1 flex-col gap-2 rounded-md border p-4 text-left transition-colors md:h-full ${NODE_STYLE[r.state]}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap font-mono text-xs opacity-70">Step {i + 1}</span>
                  <StateTag state={r.state} onNode />
                </span>
                <span className="text-base font-semibold leading-snug">{r.stage.title}</span>
                <span className="text-xs opacity-80">{kindLabel(r.stage.kind)}</span>
                {tool && (
                  <span className="mt-auto pt-1 text-xs font-medium">
                    {r.state === "add" ? "Add " : ""}
                    {tool.name}
                  </span>
                )}
                <span className="text-xs underline underline-offset-2 opacity-80">See details</span>
              </button>
              {i < resolutions.length - 1 && (
                <div aria-hidden className="mx-auto h-6 w-px shrink-0 bg-slate-300 md:h-px md:w-6" />
              )}
            </li>
          );
        })}
      </ol>
      <ul className="mt-4 grid gap-x-6 gap-y-1.5 text-xs text-slate-600 sm:grid-cols-2">
        {(Object.keys(STATE_COPY) as StageState[]).map((s) => (
          <li key={s} className="flex items-center gap-2">
            <StateTag state={s} />
            <span>{STATE_COPY[s].meaning}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
