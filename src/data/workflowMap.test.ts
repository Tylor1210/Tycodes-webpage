// Data validation for the Workflow Map. Runs against every business type, so a new type or tool in
// workflowMap.ts is checked with no test changes. Fails on any broken link between ids.
import { describe, expect, it } from "vitest";
import { BUSINESS_TYPES, CAPABILITIES, FEATURES, MAX_STAGES, TOOLS } from "./workflowMap";

const capabilityIds = new Set(CAPABILITIES.map((c) => c.id));
const toolIds = new Set(TOOLS.map((t) => t.id));

describe("workflow map data", () => {
  it("has unique ids in every list", () => {
    for (const list of [CAPABILITIES, TOOLS, FEATURES, BUSINESS_TYPES]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("every tool only provides known capabilities", () => {
    for (const tool of TOOLS) {
      for (const cap of tool.capabilities) expect(capabilityIds, `${tool.id} -> ${cap}`).toContain(cap);
    }
  });

  it("every feature references a real tool and capability", () => {
    for (const f of FEATURES) {
      expect(toolIds, `feature ${f.id} tool ${f.toolId}`).toContain(f.toolId);
      expect(capabilityIds, `feature ${f.id} capability ${f.capability}`).toContain(f.capability);
    }
  });

  describe.each(BUSINESS_TYPES.map((t) => [t.id, t] as const))("business type %s", (_id, type) => {
    it("has 1 to 6 stages with unique ids", () => {
      expect(type.stages.length).toBeGreaterThan(0);
      expect(type.stages.length).toBeLessThanOrEqual(MAX_STAGES);
      expect(new Set(type.stages.map((s) => s.id)).size).toBe(type.stages.length);
    });

    it("every stage references a known capability", () => {
      for (const s of type.stages) expect(capabilityIds, `${s.id} -> ${s.capability}`).toContain(s.capability);
    });

    it("every tool chip references a real tool", () => {
      for (const id of type.toolIds) expect(toolIds, `chip ${id}`).toContain(id);
    });

    it("every capability a stage needs has a recommended tool, unless the stage is custom only", () => {
      for (const s of type.stages.filter((x) => !x.customOnly)) {
        const rec = TOOLS.filter((t) => t.recommended && t.capabilities.includes(s.capability));
        expect(rec.length, `no recommended tool for ${s.capability} (stage ${s.id})`).toBeGreaterThan(0);
      }
    });

    it("custom only stages use a capability no tool provides", () => {
      // WHY: otherwise a selected tool could cover the stage and Build would never show.
      for (const s of type.stages.filter((x) => x.customOnly)) {
        expect(TOOLS.some((t) => t.capabilities.includes(s.capability)), s.id).toBe(false);
      }
    });

    it("has two sliders and a recovery range in order", () => {
      expect(type.sliders).toHaveLength(2);
      for (const sl of type.sliders) {
        expect(sl.min).toBeLessThan(sl.max);
        if (sl.default !== null) {
          expect(sl.default).toBeGreaterThanOrEqual(sl.min);
          expect(sl.default).toBeLessThanOrEqual(sl.max);
        }
      }
      const { low, high } = type.recovery;
      if (low !== null && high !== null) expect(low).toBeLessThanOrEqual(high);
    });

    it("has examples", () => {
      expect(type.examples.length).toBeGreaterThanOrEqual(2);
      expect(type.examples.length).toBeLessThanOrEqual(3);
    });
  });
});
