import { PRICE_CHECKED_DATE, STAGE_KIND_LABEL } from "@/data/workflowMap";
import { DEFAULT_DATA } from "@/lib/workflowMap/engine";
import type { StageState } from "@/lib/workflowMap/engine";

export const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export const pct = (rate: number) => `${Math.round(rate * 100)}%`;

export const toolById = (id: string | null) => DEFAULT_DATA.tools.find((t) => t.id === id) ?? null;
export const featureById = (id: string | null) => DEFAULT_DATA.features.find((f) => f.id === id) ?? null;
export const kindLabel = (kind: keyof typeof STAGE_KIND_LABEL) => STAGE_KIND_LABEL[kind];

/** "$40/mo" or a plain "Price to be confirmed" while the price is still a TODO(owner) placeholder. */
export function priceText(toolId: string | null): string {
  const price = toolById(toolId)?.priceFrom;
  return price == null ? "Price to be confirmed" : `from ${usd(price)}/mo`;
}

export function priceCheckedText(): string | null {
  if (!PRICE_CHECKED_DATE) return null;
  const d = new Date(`${PRICE_CHECKED_DATE}T00:00:00`);
  return Number.isNaN(d.getTime()) ? PRICE_CHECKED_DATE : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/** State words and a one line meaning, used on nodes, the legend and the card. */
export const STATE_COPY: Record<StageState, { label: string; meaning: string }> = {
  running: { label: "Running", meaning: "Already working in a tool you use" },
  "turn-on": { label: "Turn on", meaning: "Already in a tool you pay for, not switched on" },
  add: { label: "Add", meaning: "Needs a new tool" },
  build: { label: "Build", meaning: "Nothing off the shelf fits, so it gets built" },
};
