import { describe, expect, it } from "vitest";
import { CLAIMS, EVIDENCE, checkClaim } from "./claimCheck";

describe("checkClaim", () => {
  it("accepts a supported claim, even when 180+ is written as 180", () => {
    expect(checkClaim(CLAIMS[0], EVIDENCE)).toEqual({ ok: true, reasons: [] });
  });
  it("rejects a tool the evidence never mentions", () => {
    expect(checkClaim(CLAIMS[1], EVIDENCE)).toEqual({ ok: false, reasons: ["Kubernetes is not in the evidence"] });
  });
  it("rejects an invented number", () => {
    expect(checkClaim(CLAIMS[2], EVIDENCE)).toEqual({ ok: false, reasons: ["40% is not in the evidence"] });
  });
  it("lists every problem and ignores case", () => {
    expect(checkClaim("Used kubernetes and 12 tools", EVIDENCE).reasons).toHaveLength(2);
  });
  it("does not treat 180% as 180", () => {
    expect(checkClaim("Raised tests 180%", EVIDENCE).ok).toBe(false);
  });
});
