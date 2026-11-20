// Unit tests for the Workflow Map engine and URL state. Fixtures are injected so the numbers are
// obvious. The real data is only used in the "basic types" and URL prefill checks at the bottom.
import { describe, expect, it } from "vitest";
import type { BusinessType, Feature, Stage, Tool } from "@/data/workflowMap";
import { BUSINESS_TYPES, TOOLS, WEEKS_PER_MONTH } from "@/data/workflowMap";
import {
  EMPTY_SELECTION,
  chooseNone,
  computeMoney,
  computeUpside,
  getFeatureQuestions,
  groupByState,
  initialSliderValues,
  resolveStages,
  setAnswer,
  summaryKind,
  toggleTool,
  withType,
  type Dataset,
  type Selection,
} from "./engine";
import { decodeSelection, encodeSelection, prefillFromPlatforms, readSelection } from "./url";

/* ---------- fixtures ---------- */

const tool = (id: string, capabilities: string[], priceFrom: number | null, recommended = false): Tool => ({
  id, name: id, capabilities, priceFrom, priceNote: null, recommended,
});
const feature = (id: string, toolId: string, capability: string, mayCostExtra: boolean): Feature => ({
  id, toolId, name: id, capability, availabilityNote: null, mayCostExtra, sourceUrl: null, checkedDate: null, myTake: null,
});
const stage = (id: string, capability: string, customOnly = false): Stage => ({
  id, title: id, kind: "runs-itself", capability, description: "", ownerDoes: "", customOnly,
});
const sliders: BusinessType["sliders"] = [
  { id: "v", label: "Value", min: 0, max: 100, step: 1, default: 50 },
  { id: "c", label: "Count", min: 0, max: 10, step: 1, default: 4 },
];
const recovery = { low: 0.1, high: 0.3 };

const data: Dataset = {
  capabilities: ["call", "sched", "inv", "rev", "x"].map((id) => ({ id, label: id })),
  tools: [
    tool("big", ["sched", "inv", "rev"], 30, true), // recommended, covers three stages
    tool("cheap", ["sched"], 8, true), // recommended, covers one
    tool("answerer", ["call"], 50, true),
    tool("fl", ["sched", "inv", "rev"], 100), // has a feature list
    tool("fl2", ["sched"], 70), // has a feature list
    tool("plain", ["sched"], 5),
    tool("free", ["rev"], null, true), // price still TODO
  ],
  features: [
    feature("fl-sched", "fl", "sched", true),
    feature("fl-inv", "fl", "inv", false),
    feature("fl-rev", "fl", "rev", true),
    feature("fl-sched-2", "fl", "sched", true), // 4th relevant feature, never asked
    feature("fl-unused", "fl", "other", true),
    feature("fl2-sched", "fl2", "sched", true),
  ],
  businessTypes: [
    {
      id: "full", label: "Full", examples: ["a", "b"], depth: "full",
      stages: [stage("s-call", "call"), stage("s-sched", "sched"), stage("s-inv", "inv"), stage("s-rev", "rev"), stage("s-x", "x", true)],
      toolIds: ["fl", "plain", "big", "cheap", "answerer"], sliders, recovery,
    },
    {
      id: "lean-full", label: "Lean full", examples: ["a", "b"], depth: "full",
      stages: [stage("s-sched", "sched"), stage("s-inv", "inv"), stage("s-rev", "rev")],
      toolIds: ["fl", "plain", "big", "cheap"], sliders, recovery,
    },
    {
      id: "mixed", label: "Mixed", examples: ["a", "b"], depth: "full",
      stages: [stage("s-sched", "sched"), stage("s-inv", "inv")],
      toolIds: ["fl2", "big"], sliders, recovery,
    },
    {
      id: "basic", label: "Basic", examples: ["a", "b"], depth: "basic",
      stages: [stage("s-call", "call"), stage("s-sched", "sched"), stage("s-inv", "inv"), stage("s-rev", "rev"), stage("s-x", "x", true)],
      toolIds: ["fl", "plain", "big", "answerer"], sliders, recovery,
    },
    {
      id: "lean-basic", label: "Lean basic", examples: ["a", "b"], depth: "basic",
      stages: [stage("s-sched", "sched"), stage("s-inv", "inv"), stage("s-rev", "rev")],
      toolIds: ["fl", "plain", "big"], sliders, recovery,
    },
    {
      id: "no-rates", label: "No rates", examples: ["a", "b"], depth: "basic",
      stages: [stage("s-sched", "sched")], toolIds: ["plain"],
      sliders: [{ ...sliders[0], default: null }, { ...sliders[1], default: null }],
      recovery: { low: null, high: null },
    },
  ],
};

const sel = (typeId: string, toolIds: string[] = [], answers: Selection["answers"] = {}): Selection => ({
  typeId, toolIds, none: false, answers,
});
const resolve = (s: Selection) => resolveStages(s, data);
const states = (s: Selection) => Object.fromEntries(resolve(s).map((r) => [r.stage.id, r.state]));

/* ---------- stage resolution ---------- */

describe("resolveStages", () => {
  it("zero tools: stages resolve to Add, the customOnly stage to Build", () => {
    expect(states(sel("full"))).toEqual({ "s-call": "add", "s-sched": "add", "s-inv": "add", "s-rev": "add", "s-x": "build" });
  });

  it("returns nothing without a business type", () => {
    expect(resolve(EMPTY_SELECTION)).toEqual([]);
  });

  it("None of these behaves like zero tools and is cleared by picking a tool", () => {
    const none = chooseNone(sel("full", ["fl"], { "fl-inv": "using" }));
    expect(none).toMatchObject({ toolIds: [], answers: {}, none: true });
    expect(states(none)).toEqual(states(sel("full")));
    expect(toggleTool(none, "plain", data)).toMatchObject({ toolIds: ["plain"], none: false });
  });

  it("Running beats Turn on when two selected tools cover the same stage", () => {
    // fl only has a feature for sched (not sure), plain covers sched outright
    expect(states(sel("lean-full", ["fl", "plain"]))["s-sched"]).toBe("running");
  });

  it("feature marked Using it resolves Running, Not using it and Not sure resolve Turn on", () => {
    const s = sel("lean-full", ["fl"], { "fl-sched": "using", "fl-inv": "not-using" });
    expect(states(s)).toEqual({ "s-sched": "running", "s-inv": "turn-on", "s-rev": "turn-on" });
  });

  it("Turn on carries mayCostExtra from the feature, and Running never does", () => {
    const rs = resolve(sel("lean-full", ["fl"], { "fl-sched": "using" }));
    expect(rs.map((r) => [r.stage.id, r.mayCostExtra])).toEqual([["s-sched", false], ["s-inv", false], ["s-rev", true]]);
  });

  it("a tool with a feature list covers only through features", () => {
    // fl lists "rev" in its capabilities but "x" has no feature, and the tool has features, so no coverage
    expect(states(sel("full", ["fl"]))["s-call"]).toBe("add");
  });

  it("a tool without a feature list covers its capabilities as Running", () => {
    expect(states(sel("lean-full", ["plain"]))["s-sched"]).toBe("running");
  });

  it("every stage Running", () => {
    const s = sel("lean-basic", ["big"]);
    expect(states(s)).toEqual({ "s-sched": "running", "s-inv": "running", "s-rev": "running" });
    expect(summaryKind(resolve(s))).toBe("all-running");
  });

  it("every stage Turn on", () => {
    const s = sel("lean-full", ["fl"]);
    expect(Object.values(states(s))).toEqual(["turn-on", "turn-on", "turn-on"]);
    expect(summaryKind(resolve(s))).toBe("already-paying");
  });

  it("one tool covering several uncovered stages is suggested for all of them", () => {
    const rs = resolve(sel("lean-full"));
    expect(rs.map((r) => r.toolId)).toEqual(["big", "big", "big"]);
  });

  it("does not suggest a tool the user already selected", () => {
    // fl is feature-list only and does not cover s-rev for "plain"; here big is selected and covers all
    const rs = resolve(sel("full", ["big"]));
    expect(rs.find((r) => r.stage.id === "s-call")).toMatchObject({ state: "add", toolId: "answerer" });
  });

  it("Build is never an Add and has no tool", () => {
    expect(resolve(sel("full")).find((r) => r.state === "build")).toMatchObject({ toolId: null });
  });

  it("groups stages by state", () => {
    const groups = groupByState(resolve(sel("full", ["plain"])));
    expect(groups.running.map((r) => r.stage.id)).toEqual(["s-sched"]);
    expect(groups.add.map((r) => r.stage.id)).toEqual(["s-call", "s-inv", "s-rev"]);
    expect(groups.build.map((r) => r.stage.id)).toEqual(["s-x"]);
  });
});

/* ---------- summary kinds ---------- */

describe("summaryKind", () => {
  it("no type", () => expect(summaryKind([])).toBe("no-type"));
  it("normal when something is added", () => expect(summaryKind(resolve(sel("full")))).toBe("normal"));
  it("normal when only a Build stage is left", () => {
    expect(summaryKind(resolve(sel("full", ["big", "answerer"])))).toBe("normal");
  });
});

/* ---------- feature questions ---------- */

describe("getFeatureQuestions", () => {
  it("asks at most 3 relevant features per selected tool with a feature list", () => {
    const q = getFeatureQuestions(sel("lean-full", ["fl"]), data);
    expect(q).toHaveLength(1);
    expect(q[0].features.map((f) => f.id)).toEqual(["fl-sched", "fl-inv", "fl-rev"]);
  });

  it("skips features no stage needs and tools without a feature list", () => {
    expect(getFeatureQuestions(sel("lean-full", ["plain", "big"]), data)).toEqual([]);
  });

  it("an unasked 4th feature behaves as Not sure", () => {
    const s = sel("lean-full", ["fl"], { "fl-sched": "not-using" });
    expect(states(s)["s-sched"]).toBe("turn-on");
  });

  it("basic types never ask feature questions, even with a feature list tool selected", () => {
    expect(getFeatureQuestions(sel("basic", ["fl"]), data)).toEqual([]);
  });

  it("every real basic type: no questions and never Turn on, with all chips selected", () => {
    for (const type of BUSINESS_TYPES.filter((t) => t.depth === "basic")) {
      const s: Selection = { typeId: type.id, toolIds: type.toolIds, none: false, answers: {} };
      expect(getFeatureQuestions(s)).toEqual([]);
      expect(resolveStages(s).some((r) => r.state === "turn-on"), type.id).toBe(false);
    }
  });

  it("basic type resolves a feature list tool as Running through its capabilities", () => {
    expect(states(sel("basic", ["fl"]))["s-sched"]).toBe("running");
  });

  it("answering a feature for an unselected tool is ignored", () => {
    const s = setAnswer(sel("lean-full", ["plain"]), "fl-sched", "using", data);
    expect(s.answers).toEqual({});
  });

  it("deselecting a tool removes its answers", () => {
    const withAnswer = setAnswer(sel("lean-full", ["fl"]), "fl-sched", "using", data);
    expect(toggleTool(withAnswer, "fl", data).answers).toEqual({});
  });

  it("switching type drops tools that are not chips of the new type", () => {
    const next = withType(sel("lean-full", ["fl", "cheap"]), "mixed", data);
    expect(next.toolIds).toEqual([]);
    expect(withType(sel("full"), "nope", data).typeId).toBe("full");
  });
});

/* ---------- money ---------- */

describe("computeMoney", () => {
  const money = (s: Selection) => computeMoney(s, resolve(s), data);

  it("zero tools: each added tool counted once, never per stage", () => {
    // big covers three stages (30 once, not 90), answerer covers the call (50)
    const m = money(sel("full"));
    expect(m.addToolIds).toEqual(["answerer", "big"]); // stage order
    expect(m.newMonthly).toBe(80);
    expect(m.avoidedMonthly).toBe(0);
  });

  it("Turn on stages: avoided spend counts each recommended tool once", () => {
    // fl selected, all not sure: three Turn on stages, big covers all of them
    const m = money(sel("lean-full", ["fl"]));
    expect(m.avoidedToolIds).toEqual(["big"]);
    expect(m.avoidedMonthly).toBe(30);
    expect(m.newMonthly).toBe(0);
  });

  it("avoided spend skips a capability when the tool covering it is being added anyway", () => {
    // fl2 has one feature (sched, Turn on). inv is an Add, so big is added and covers sched too.
    const s = sel("mixed", ["fl2"]);
    const m = money(s);
    expect(states(s)).toEqual({ "s-sched": "turn-on", "s-inv": "add" });
    expect(m.addToolIds).toEqual(["big"]);
    expect(m.newMonthly).toBe(30);
    expect(m.avoidedMonthly).toBe(0);
  });

  it("avoided spend skips recommended tools the user already selected", () => {
    // cheap is recommended for sched. With cheap selected, nothing is avoided because the user pays for it.
    const s = sel("lean-full", ["fl", "cheap"], { "fl-inv": "not-using" });
    const m = money(s);
    expect(m.avoidedToolIds).not.toContain("cheap");
  });

  it("flags an unknown price instead of counting it", () => {
    const m = computeMoney(
      sel("lean-full"),
      [{ stage: stage("s-rev", "rev"), state: "add", toolId: "free", featureId: null, mayCostExtra: false }],
      data,
    );
    expect(m).toMatchObject({ newMonthly: 0, priceUnknown: true });
  });

  it("with the real data every price is still a placeholder", () => {
    expect(TOOLS.every((t) => t.priceFrom === null)).toBe(true);
  });
});

/* ---------- upside ---------- */

describe("computeUpside", () => {
  const type = data.businessTypes.find((t) => t.id === "full")!;

  it("at slider minimum the range is zero", () => {
    expect(computeUpside(type, [0, 0])).toMatchObject({ low: 0, high: 0 });
  });

  it("at the defaults: value x count x weeks per month x rate", () => {
    const u = computeUpside(type, initialSliderValues(type))!;
    const base = 50 * 4 * WEEKS_PER_MONTH;
    expect(u.low).toBeCloseTo(base * 0.1);
    expect(u.high).toBeCloseTo(base * 0.3);
    expect(u.low).toBeLessThan(u.high);
  });

  it("at slider maximum", () => {
    const u = computeUpside(type, [100, 10])!;
    expect(u.low).toBeCloseTo(100 * 10 * WEEKS_PER_MONTH * 0.1);
    expect(u.high).toBeCloseTo(100 * 10 * WEEKS_PER_MONTH * 0.3);
  });

  it("clamps values outside the slider bounds", () => {
    expect(computeUpside(type, [1000, 100])).toEqual(computeUpside(type, [100, 10]));
  });

  it("returns null while recovery rates are still TODO, and defaults fall back to the minimum", () => {
    const noRates = data.businessTypes.find((t) => t.id === "no-rates")!;
    expect(computeUpside(noRates, initialSliderValues(noRates))).toBeNull();
    expect(initialSliderValues(noRates)).toEqual([0, 0]);
  });

  it("the real data has two sliders and a recovery range for every type", () => {
    for (const t of BUSINESS_TYPES) {
      expect(t.sliders).toHaveLength(2);
      expect(computeUpside(t, initialSliderValues(t)) === null || t.recovery.low !== null).toBe(true);
    }
  });
});

/* ---------- URL state ---------- */

describe("url state", () => {
  it("round trips type, tools and non default answers; Not sure is not stored", () => {
    const s = sel("lean-full", ["fl", "plain"], { "fl-sched": "using", "fl-inv": "not-using" });
    const qs = encodeSelection(s, data);
    expect(qs).toBe("b=lean-full&t=fl,plain&f=fl-sched.u,fl-inv.n");
    expect(decodeSelection(qs, data)).toEqual({ ...s, none: false });
  });

  it("round trips None of these", () => {
    const qs = encodeSelection(chooseNone(sel("full")), data);
    expect(qs).toBe("b=full&t=none");
    expect(decodeSelection(qs, data)).toMatchObject({ typeId: "full", toolIds: [], none: true });
  });

  it("encodes nothing without a type", () => {
    expect(encodeSelection(EMPTY_SELECTION, data)).toBe("");
  });

  it("ignores unknown ids silently", () => {
    expect(decodeSelection("b=nope&t=fl", data)).toEqual(EMPTY_SELECTION);
    const s = decodeSelection("b=lean-full&t=fl,ghost,answerer&f=fl-sched.u,ghost.u,fl-inv.x,fl2-sched.u,broken", data);
    // answerer is not a chip of lean-full, fl2 is not selected, fl-inv.x is not a valid answer
    expect(s).toEqual({ typeId: "lean-full", toolIds: ["fl"], none: false, answers: { "fl-sched": "using" } });
  });

  it("copes with empty and malformed query strings", () => {
    expect(decodeSelection("", data)).toEqual(EMPTY_SELECTION);
    expect(decodeSelection("b=&t=&f=", data)).toEqual(EMPTY_SELECTION);
    expect(decodeSelection("f=.u,.n", data)).toEqual(EMPTY_SELECTION);
  });

  it("does not store sliders", () => {
    expect(encodeSelection(sel("full", ["fl"]), data)).not.toMatch(/slider|v=|c=/);
  });
});

describe("auditor prefill", () => {
  it("maps detected platforms to tool ids and a business type", () => {
    expect(prefillFromPlatforms(["Shopify", "Klaviyo"])).toMatchObject({ typeId: "products", toolIds: ["shopify", "klaviyo"] });
    expect(prefillFromPlatforms(["WooCommerce"]).toolIds).toEqual(["woocommerce"]);
  });

  it("works with no prefill and ignores unknown platforms", () => {
    expect(readSelection("")).toEqual(EMPTY_SELECTION);
    expect(prefillFromPlatforms(["mystery cms"])).toEqual(EMPTY_SELECTION);
    expect(readSelection("?platforms=")).toEqual(EMPTY_SELECTION);
  });

  it("the URL's own state wins over a prefill", () => {
    expect(readSelection("?b=jobs&t=jobber&platforms=shopify")).toMatchObject({ typeId: "jobs", toolIds: ["jobber"] });
    expect(readSelection("?platforms=shopify")).toMatchObject({ typeId: "products", toolIds: ["shopify"] });
  });
});
