import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import type { StageResolution } from "@/lib/workflowMap/engine";
import { StateTag } from "./MapView";
import { featureById, kindLabel, priceText, toolById } from "./format";

/*
 * Stage card. Radix Dialog gives us the focus trap, Escape, focus return and aria roles.
 * Under 768px it is a bottom sheet, from 768px it is a centered card (see .wm-sheet in index.css).
 * GOTCHA: closing is handled by the page, which pops the history entry the card opened with.
 */
function ToolLine({ r }: { r: StageResolution }) {
  const tool = toolById(r.toolId);
  const feature = featureById(r.featureId);

  if (r.state === "build") {
    return <p>No off the shelf tool fits this step well, so this is something I would build for you.</p>;
  }
  if (!tool) return <p>No tool suggestion yet for this step.</p>;

  if (r.state === "running") {
    return (
      <p>
        <strong className="font-semibold">{tool.name}</strong> covers this step
        {feature ? `, and you told us you use ${feature.name.toLowerCase()}.` : "."}
      </p>
    );
  }
  if (r.state === "turn-on") {
    return (
      <div className="space-y-2">
        <p>
          <strong className="font-semibold">{tool.name}</strong> has {feature ? feature.name.toLowerCase() : "a feature for this"}.
          It looks like it is not switched on yet, so this step may only need turning on.
        </p>
        {r.mayCostExtra && <p className="font-medium">This may cost extra on your plan. Check before you switch it on.</p>}
        {feature?.availabilityNote && <p>{feature.availabilityNote}</p>}
      </div>
    );
  }
  return (
    <p>
      <strong className="font-semibold">{tool.name}</strong>, {priceText(tool.id)}.
      {tool.priceNote ? ` ${tool.priceNote}` : ""}
    </p>
  );
}

export default function StageCard({ resolution, onClose }: { resolution: StageResolution | null; onClose: () => void }) {
  const r = resolution;
  const feature = r ? featureById(r.featureId) : null;
  const showSource = feature && (feature.sourceUrl || feature.checkedDate);

  return (
    <Dialog.Root open={!!r} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="wm-overlay fixed inset-0 z-50 bg-slate-900/40" />
        <Dialog.Content
          className="wm-sheet fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-xl border-t border-slate-200 bg-white p-6 shadow-xl outline-none md:inset-auto md:left-1/2 md:top-1/2 md:w-[calc(100%-2.5rem)] md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:border"
        >
          {r && (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StateTag state={r.state} />
                    <span className="text-xs text-slate-500">{kindLabel(r.stage.kind)}</span>
                  </div>
                  <Dialog.Title className="mt-3 text-xl font-semibold tracking-tight">{r.stage.title}</Dialog.Title>
                </div>
                <Dialog.Close
                  aria-label="Close"
                  className="-mr-2 -mt-2 grid h-10 w-10 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X size={20} aria-hidden />
                </Dialog.Close>
              </div>

              <Dialog.Description className="sr-only">Details for this step of your customer map.</Dialog.Description>

              <dl className="mt-5 space-y-5 text-sm leading-relaxed text-slate-700">
                <div>
                  <dt className="font-semibold text-slate-900">What happens at this step</dt>
                  <dd className="mt-1">{r.stage.description}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">
                    {r.state === "add" ? "Tool to add" : r.state === "build" ? "How it gets done" : "Tool involved"}
                  </dt>
                  <dd className="mt-1">
                    <ToolLine r={r} />
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900">What you still do by hand</dt>
                  <dd className="mt-1">{r.stage.ownerDoes}</dd>
                </div>
                {feature?.myTake && (
                  <div>
                    <dt className="font-semibold text-slate-900">My take</dt>
                    <dd className="mt-1">{feature.myTake}</dd>
                  </div>
                )}
              </dl>

              {showSource && (
                <p className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-500">
                  {feature.checkedDate ? `Checked ${feature.checkedDate}. ` : ""}
                  {feature.sourceUrl && (
                    <a href={feature.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-800">
                      Source
                    </a>
                  )}
                </p>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
