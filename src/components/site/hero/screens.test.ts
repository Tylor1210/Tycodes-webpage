// Tests for what the hero workstation shows and when. Drawing itself is checked in the browser.
import { describe, expect, it } from "vitest";
import { BUSINESS_TYPES, STAGE_KIND_LABEL, TOOLS } from "@/data/workflowMap";
import { SEQUENCE_MS, heroSteps, timeline } from "./screens";

describe("heroSteps", () => {
  it("shows the real jobs stages with their user facing kind labels", () => {
    const jobs = BUSINESS_TYPES.find((t) => t.id === "jobs")!;
    expect(heroSteps()).toEqual(
      jobs.stages.map((s) => ({ title: s.title, kind: STAGE_KIND_LABEL[s.kind], description: s.description })),
    );
    expect(heroSteps()).toHaveLength(4);
  });

  it("names no vendor tool and shows no price", () => {
    const text = JSON.stringify(heroSteps());
    for (const tool of TOOLS) expect(text).not.toContain(tool.name);
    expect(text).not.toContain("$");
  });
});

describe("timeline", () => {
  it("starts closed, empty and dark", () => {
    expect(timeline(0)).toEqual({ lid: 0, steps: 0, phone: 0 });
    expect(timeline(-50)).toEqual({ lid: 0, steps: 0, phone: 0 });
  });

  it("ends open with every step and the phone lit, and holds there", () => {
    const end = { lid: 1, steps: 4, phone: 1 };
    expect(timeline(SEQUENCE_MS)).toEqual(end);
    expect(timeline(SEQUENCE_MS * 5)).toEqual(end);
  });

  it("never goes backwards, opens the lid before steps, and lights the phone after all steps", () => {
    let last = timeline(0);
    for (let ms = 0; ms <= SEQUENCE_MS; ms += 20) {
      const now = timeline(ms);
      expect(now.lid).toBeGreaterThanOrEqual(last.lid);
      expect(now.steps).toBeGreaterThanOrEqual(last.steps);
      expect(now.phone).toBeGreaterThanOrEqual(last.phone);
      if (now.steps > 0) expect(now.lid).toBe(1);
      if (now.phone > 0) expect(now.steps).toBe(4);
      last = now;
    }
  });
});
