import { describe, expect, it } from "vitest";
import { BACKGROUND, MORE_BUILDS, PROJECTS, RESUME_URL, SKILLS } from "./portfolio";

const everything = JSON.stringify({ PROJECTS, MORE_BUILDS, SKILLS, BACKGROUND });

describe("portfolio content", () => {
  it("shows the four main projects in order", () => {
    expect(PROJECTS.map((p) => p.id)).toEqual(["jobfit", "demo", "radar", "spec"]);
  });
  it("ties every skill to at least one real project", () => {
    const ids = PROJECTS.map((p) => p.id);
    for (const s of SKILLS) {
      expect(s.projects.length, s.name).toBeGreaterThan(0);
      for (const id of s.projects) expect(ids).toContain(id);
    }
  });
  it("links to code only when the code is public", () => {
    for (const p of PROJECTS) expect(p.links.some((l) => l.label === "Code"), p.name).toBe(!p.privateCode);
  });
  it("makes none of the banned claims", () => {
    expect(everything).not.toMatch(/—|BM25|years of experience|\d{3}[-. )]+\d{3}[-. ]\d{4}/i);
  });
  it("marks the bachelor's program as in progress", () => {
    const bas = BACKGROUND.find((b) => /B\.A\.S\./.test(b.role));
    expect(bas && JSON.stringify(bas)).toMatch(/in progress/i);
  });
  it("only offers a résumé when there is a PDF", () => {
    expect(RESUME_URL === null || RESUME_URL.endsWith(".pdf")).toBe(true);
  });
});
