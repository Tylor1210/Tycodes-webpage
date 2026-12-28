/*
 * A small version of the rule checks in Job Fit Agent's verify step: numbers and tool names in a claim
 * must appear in the evidence. Used by ClaimDemo.tsx on the portfolio page.
 * CONSTRAINT: EVIDENCE must stay true, it describes the real project.
 */
export const EVIDENCE =
  "Shipped the agent with FastAPI, a React dashboard, Postgres, Docker and GitHub Actions, with 180+ tests.";

export const CLAIMS = [
  "Shipped a FastAPI and React app with 180 tests.",
  "Deployed the agent on Kubernetes.",
  "Cut review time by 40% with FastAPI.",
];

const TOOLS = ["FastAPI", "React", "Postgres", "Docker", "GitHub Actions", "Kubernetes", "Terraform", "AWS"];

// "180+" and "180" are the same number here. "180%" is not.
const numbersIn = (text: string): string[] => text.match(/\d+(?:\.\d+)?%?/g) ?? [];
const toolsIn = (text: string) => TOOLS.filter((t) => new RegExp(`\\b${t}\\b`, "i").test(text));

export function checkClaim(claim: string, evidence: string): { ok: boolean; reasons: string[] } {
  const knownNumbers = numbersIn(evidence);
  const knownTools = toolsIn(evidence);
  const missing = [
    ...toolsIn(claim).filter((t) => !knownTools.includes(t)),
    ...numbersIn(claim).filter((n) => !knownNumbers.includes(n)),
  ];
  return { ok: missing.length === 0, reasons: missing.map((m) => `${m} is not in the evidence`) };
}
