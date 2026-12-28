import { describe, expect, it } from "vitest";
import { stageAt } from "./stage";

describe("stageAt", () => {
  it("starts on the first chapter and ends on the last", () => {
    expect(stageAt(0, 4)).toEqual({ index: 0, blend: 0, dolly: 0 });
    expect(stageAt(1, 4)).toEqual({ index: 3, blend: 0, dolly: 1 });
  });
  it("clamps overscroll", () => {
    expect(stageAt(-0.2, 4)).toEqual(stageAt(0, 4));
    expect(stageAt(1.3, 4)).toEqual(stageAt(1, 4));
  });
  it("picks the chapter for a jump to any point", () => {
    expect(stageAt(0.6, 4).index).toBe(2);
  });
  it("crossfades only at the end of a chapter, and never on the last", () => {
    expect(stageAt(0.1, 4).blend).toBe(0);
    expect(stageAt(0.24, 4).blend).toBeCloseTo(0.8);
    expect(stageAt(0.99, 4).blend).toBe(0);
  });
});
