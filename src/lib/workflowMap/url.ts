/*
 * Workflow Map URL state. Compact and shareable: ?b=jobs&t=jobber,quickbooks&f=jobber-review-requests.u
 *   b  business type id
 *  t  tool ids, comma separated, or "none" for "None of these"
 *  f  feature answers as id.u (using) or id.n (not using). "Not sure" is the default and is never stored.
 * Sliders are not in the URL. Unknown ids are ignored silently.
 * Optional auditor prefill: ?platforms=shopify,wix is used only when the URL has no b or t of its own.
 */
import {
  DEFAULT_DATA,
  EMPTY_SELECTION,
  findType,
  normalizeSelection,
  type Dataset,
  type FeatureAnswer,
  type Selection,
} from "./engine";

const NONE = "none";
const CODE: Record<Exclude<FeatureAnswer, "not-sure">, string> = { using: "u", "not-using": "n" };
const FROM_CODE: Record<string, FeatureAnswer> = { u: "using", n: "not-using" };

export function encodeSelection(sel: Selection, data: Dataset = DEFAULT_DATA): string {
  const clean = normalizeSelection(sel, data);
  if (!clean.typeId) return "";
  const params = new URLSearchParams();
  params.set("b", clean.typeId);
  if (clean.none) params.set("t", NONE);
  else if (clean.toolIds.length) params.set("t", clean.toolIds.join(","));
  const f = Object.entries(clean.answers)
    .filter(([, a]) => a !== "not-sure")
    .map(([id, a]) => `${id}.${CODE[a as keyof typeof CODE]}`);
  if (f.length) params.set("f", f.join(","));
  // WHY: commas are valid in a query string, keep them readable instead of %2C.
  return params.toString().replace(/%2C/g, ",");
}

export function decodeSelection(search: string, data: Dataset = DEFAULT_DATA): Selection {
  const params = new URLSearchParams(search);
  const type = findType(params.get("b"), data);
  if (!type) return { ...EMPTY_SELECTION };

  const t = params.get("t") ?? "";
  const none = t === NONE;
  const toolIds = none ? [] : t.split(",").filter(Boolean);

  const answers: Record<string, FeatureAnswer> = {};
  for (const part of (params.get("f") ?? "").split(",")) {
    const dot = part.lastIndexOf(".");
    if (dot < 1) continue;
    const answer = FROM_CODE[part.slice(dot + 1)];
    if (answer) answers[part.slice(0, dot)] = answer;
  }
  return normalizeSelection({ typeId: type.id, toolIds, none, answers }, data);
}

/** Map platform names the site auditor detected (for example "Shopify") to tool ids and a business type. */
export function prefillFromPlatforms(platforms: string[], data: Dataset = DEFAULT_DATA): Selection {
  const names = platforms.map((p) => p.toLowerCase());
  const toolIds = data.tools
    .filter((t) => t.platformAliases?.some((alias) => names.some((n) => n.includes(alias))))
    .map((t) => t.id);
  const type = data.businessTypes.find((bt) => bt.toolIds.some((id) => toolIds.includes(id)));
  if (!type) return { ...EMPTY_SELECTION };
  return normalizeSelection({ typeId: type.id, toolIds, none: false, answers: {} }, data);
}

/** Read the initial selection from location.search: the URL's own state first, then the optional prefill. */
export function readSelection(search: string, data: Dataset = DEFAULT_DATA): Selection {
  const params = new URLSearchParams(search);
  if (params.has("b") || params.has("t")) return decodeSelection(search, data);
  const platforms = (params.get("platforms") ?? "").split(",").filter(Boolean);
  return platforms.length ? prefillFromPlatforms(platforms, data) : { ...EMPTY_SELECTION };
}
