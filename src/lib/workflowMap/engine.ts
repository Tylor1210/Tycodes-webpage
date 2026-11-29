/*
 * Workflow Map engine. Pure functions only: no React, no DOM, no network.
 * Called by src/pages/WorkflowMapPage.tsx. Reads content from src/data/workflowMap.ts, or from an
 * injected Dataset (that is how the tests run against small fixtures).
 *
 * CONSTRAINT: stage resolution order is Running, Turn on, Add, Build. Basic types never resolve Turn on.
 * CONSTRAINT: money counts each tool once, never per stage. Never show a single upside number, only a range.
 */
import {
  BUSINESS_TYPES,
  CAPABILITIES,
  FEATURES,
  TOOLS,
  WEEKS_PER_MONTH,
  type BusinessType,
  type Capability,
  type Feature,
  type Stage,
  type Tool,
} from "@/data/workflowMap";

export interface Dataset {
  capabilities: Capability[];
  tools: Tool[];
  features: Feature[];
  businessTypes: BusinessType[];
}

export const DEFAULT_DATA: Dataset = {
  capabilities: CAPABILITIES,
  tools: TOOLS,
  features: FEATURES,
  businessTypes: BUSINESS_TYPES,
};

export type FeatureAnswer = "using" | "not-using" | "not-sure";
export type StageState = "running" | "turn-on" | "add" | "build";

export interface Selection {
  typeId: string | null;
  toolIds: string[];
  /** The user tapped "None of these". Cleared as soon as a tool is picked. */
  none: boolean;
  /** Only answers other than "not-sure" are stored. A missing key means "not-sure". */
  answers: Record<string, FeatureAnswer>;
}

export const EMPTY_SELECTION: Selection = { typeId: null, toolIds: [], none: false, answers: {} };

export const MAX_FEATURES_PER_TOOL = 3;

export function findType(typeId: string | null, data: Dataset = DEFAULT_DATA): BusinessType | null {
  return data.businessTypes.find((t) => t.id === typeId) ?? null;
}

/** Selected tools that are valid chips for the type, in chip order, no duplicates. */
export function activeToolIds(sel: Selection, data: Dataset = DEFAULT_DATA): string[] {
  const type = findType(sel.typeId, data);
  if (!type) return [];
  return type.toolIds.filter((id) => sel.toolIds.includes(id));
}

/* ---------- selection updates ---------- */

/** Drop tools that are not chips of the type, and answers for tools no longer selected. */
export function normalizeSelection(sel: Selection, data: Dataset = DEFAULT_DATA): Selection {
  const type = findType(sel.typeId, data);
  if (!type) return { ...EMPTY_SELECTION };
  const toolIds = type.toolIds.filter((id) => sel.toolIds.includes(id));
  const answers: Record<string, FeatureAnswer> = {};
  for (const [featureId, answer] of Object.entries(sel.answers)) {
    const feature = data.features.find((f) => f.id === featureId);
    if (feature && toolIds.includes(feature.toolId) && answer !== "not-sure") answers[featureId] = answer;
  }
  return { typeId: type.id, toolIds, none: toolIds.length === 0 && sel.none, answers };
}

export function withType(sel: Selection, typeId: string, data: Dataset = DEFAULT_DATA): Selection {
  if (!findType(typeId, data)) return sel;
  return normalizeSelection({ ...sel, typeId }, data);
}

export function toggleTool(sel: Selection, toolId: string, data: Dataset = DEFAULT_DATA): Selection {
  const toolIds = sel.toolIds.includes(toolId) ? sel.toolIds.filter((id) => id !== toolId) : [...sel.toolIds, toolId];
  return normalizeSelection({ ...sel, toolIds, none: false }, data);
}

export function chooseNone(sel: Selection): Selection {
  return { ...sel, toolIds: [], answers: {}, none: true };
}

export function setAnswer(sel: Selection, featureId: string, answer: FeatureAnswer, data: Dataset = DEFAULT_DATA): Selection {
  return normalizeSelection({ ...sel, answers: { ...sel.answers, [featureId]: answer } }, data);
}

/* ---------- feature questions ---------- */

export interface FeatureQuestion {
  tool: Tool;
  features: Feature[];
}

/**
 * Questions are asked for full depth types only. Per selected tool with a feature list we ask up to 3
 * features that cover a capability one of the stages needs, in data order.
 */
export function getFeatureQuestions(sel: Selection, data: Dataset = DEFAULT_DATA): FeatureQuestion[] {
  const type = findType(sel.typeId, data);
  if (!type || type.depth !== "full") return [];
  const needed = new Set(type.stages.map((s) => s.capability));
  const out: FeatureQuestion[] = [];
  for (const toolId of activeToolIds(sel, data)) {
    const tool = data.tools.find((t) => t.id === toolId);
    if (!tool) continue;
    const features = data.features
      .filter((f) => f.toolId === toolId && needed.has(f.capability))
      .slice(0, MAX_FEATURES_PER_TOOL);
    if (features.length) out.push({ tool, features });
  }
  return out;
}

/* ---------- stage resolution ---------- */

export interface StageResolution {
  stage: Stage;
  state: StageState;
  /** Running and Turn on: the tool that covers it. Add: the tool to add. Build: null. */
  toolId: string | null;
  /** Running and Turn on via a feature: that feature. */
  featureId: string | null;
  /** Turn on only. The card says "may cost extra on your plan". */
  mayCostExtra: boolean;
}

/**
 * Greedy cover: repeatedly take the candidate that covers the most remaining capabilities, so one tool
 * that covers several stages wins. Ties go to the earlier candidate. Returns capability -> tool.
 */
function pickTools(capabilities: string[], candidates: Tool[]): Map<string, Tool> {
  const picked = new Map<string, Tool>();
  const remaining = new Set(capabilities);
  while (remaining.size) {
    let best: Tool | null = null;
    let bestCount = 0;
    for (const tool of candidates) {
      const count = [...remaining].filter((c) => tool.capabilities.includes(c)).length;
      if (count > bestCount) {
        best = tool;
        bestCount = count;
      }
    }
    if (!best) break;
    for (const cap of [...remaining]) {
      if (best.capabilities.includes(cap)) {
        picked.set(cap, best);
        remaining.delete(cap);
      }
    }
  }
  return picked;
}

interface Cover {
  state: "running" | "turn-on";
  toolId: string;
  featureId: string | null;
  mayCostExtra: boolean;
}

function coverForStage(stage: Stage, sel: Selection, type: BusinessType, data: Dataset): Cover | null {
  let turnOn: Cover | null = null;
  for (const toolId of activeToolIds(sel, data)) {
    const tool = data.tools.find((t) => t.id === toolId);
    if (!tool) continue;
    const toolFeatures = data.features.filter((f) => f.toolId === toolId);
    // WHY: only full depth types look at features. In a basic type every tool covers its capabilities as Running.
    if (type.depth === "full" && toolFeatures.length > 0) {
      for (const f of toolFeatures.filter((x) => x.capability === stage.capability)) {
        const answer = sel.answers[f.id] ?? "not-sure";
        if (answer === "using") return { state: "running", toolId, featureId: f.id, mayCostExtra: false };
        turnOn ??= { state: "turn-on", toolId, featureId: f.id, mayCostExtra: f.mayCostExtra };
      }
    } else if (tool.capabilities.includes(stage.capability)) {
      return { state: "running", toolId, featureId: null, mayCostExtra: false };
    }
  }
  return turnOn;
}

export function resolveStages(sel: Selection, data: Dataset = DEFAULT_DATA): StageResolution[] {
  const type = findType(sel.typeId, data);
  if (!type) return [];
  const selected = new Set(activeToolIds(sel, data));

  const covers = type.stages.map((stage) => coverForStage(stage, sel, type, data));
  const addCaps = type.stages
    .filter((stage, i) => !covers[i] && !stage.customOnly)
    .map((stage) => stage.capability);
  const candidates = data.tools.filter((t) => t.recommended && !selected.has(t.id));
  const additions = pickTools(addCaps, candidates);

  return type.stages.map((stage, i): StageResolution => {
    const cover = covers[i];
    if (cover) {
      return { stage, state: cover.state, toolId: cover.toolId, featureId: cover.featureId, mayCostExtra: cover.mayCostExtra };
    }
    if (stage.customOnly) return { stage, state: "build", toolId: null, featureId: null, mayCostExtra: false };
    return { stage, state: "add", toolId: additions.get(stage.capability)?.id ?? null, featureId: null, mayCostExtra: false };
  });
}

export function groupByState(resolutions: StageResolution[]): Record<StageState, StageResolution[]> {
  const groups: Record<StageState, StageResolution[]> = { running: [], "turn-on": [], add: [], build: [] };
  for (const r of resolutions) groups[r.state].push(r);
  return groups;
}

/* ---------- money ---------- */

export interface Money {
  /** Tool subscriptions only, each tool once. Setup is quoted on the audit. */
  newMonthly: number;
  /** What the recommended tools for Turn on stages would have cost, each tool once. */
  avoidedMonthly: number;
  addToolIds: string[];
  avoidedToolIds: string[];
  /** A price in the sums is still a TODO(owner) null. The UI shows "to be confirmed". */
  priceUnknown: boolean;
}

export function computeMoney(sel: Selection, resolutions: StageResolution[], data: Dataset = DEFAULT_DATA): Money {
  const toolById = new Map(data.tools.map((t) => [t.id, t]));
  const selected = new Set(activeToolIds(sel, data));

  const addToolIds = [...new Set(resolutions.filter((r) => r.state === "add" && r.toolId).map((r) => r.toolId!))];

  // WHY: if a tool is being added anyway, turning on a feature it also covers saves nothing, so skip those capabilities.
  const addCapabilities = new Set(addToolIds.flatMap((id) => toolById.get(id)?.capabilities ?? []));
  const turnOnCaps = resolutions
    .filter((r) => r.state === "turn-on" && !addCapabilities.has(r.stage.capability))
    .map((r) => r.stage.capability);
  const candidates = data.tools.filter((t) => t.recommended && !selected.has(t.id) && !addToolIds.includes(t.id));
  const avoidedToolIds = [...new Set([...pickTools(turnOnCaps, candidates).values()].map((t) => t.id))];

  const sum = (ids: string[]) => ids.reduce((total, id) => total + (toolById.get(id)?.priceFrom ?? 0), 0);
  const priceUnknown = [...addToolIds, ...avoidedToolIds].some((id) => toolById.get(id)?.priceFrom == null);

  return { newMonthly: sum(addToolIds), avoidedMonthly: sum(avoidedToolIds), addToolIds, avoidedToolIds, priceUnknown };
}

/* ---------- upside ---------- */

export type SliderValues = [number, number];

/** Defaults from the data. A default still set to TODO(owner) falls back to the slider minimum. */
export function initialSliderValues(type: BusinessType): SliderValues {
  return [type.sliders[0].default ?? type.sliders[0].min, type.sliders[1].default ?? type.sliders[1].min];
}

export interface Upside {
  low: number;
  high: number;
  /** Everything the UI needs to print the formula. */
  formula: { value: number; count: number; weeksPerMonth: number; rateLow: number; rateHigh: number };
}

/** Monthly upside range = value x count per week x weeks per month x recovery rate. Null while rates are TODO. */
export function computeUpside(type: BusinessType, values: SliderValues): Upside | null {
  const { low: rateLow, high: rateHigh } = type.recovery;
  if (rateLow === null || rateHigh === null) return null;
  const clamp = (n: number, i: 0 | 1) => Math.min(type.sliders[i].max, Math.max(type.sliders[i].min, n));
  const value = clamp(values[0], 0);
  const count = clamp(values[1], 1);
  const base = value * count * WEEKS_PER_MONTH;
  return { low: base * rateLow, high: base * rateHigh, formula: { value, count, weeksPerMonth: WEEKS_PER_MONTH, rateLow, rateHigh } };
}

/* ---------- summary ---------- */

export type SummaryKind =
  | "no-type"
  /** Every stage is Running. */
  | "all-running"
  /** Nothing to add, and at least one feature to turn on. */
  | "already-paying"
  | "normal";

export function summaryKind(resolutions: StageResolution[]): SummaryKind {
  if (resolutions.length === 0) return "no-type";
  if (resolutions.every((r) => r.state === "running")) return "all-running";
  const hasAdd = resolutions.some((r) => r.state === "add");
  const hasTurnOn = resolutions.some((r) => r.state === "turn-on");
  if (!hasAdd && hasTurnOn) return "already-paying";
  return "normal";
}
