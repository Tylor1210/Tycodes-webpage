/*
 * All copy and facts on /portfolio. Used by src/pages/Portfolio.tsx and the portfolio components.
 * CONSTRAINT: every claim must be one Tylor can defend. The allowed facts and the "never claim" list are in
 * docs/superpowers/specs/2026-12-28-portfolio-page-design.md.
 */
export const PORTFOLIO_PATH = "/portfolio";
export const GITHUB_URL = "https://github.com/Tylor1210";

// CONSTRAINT: this PDF is public, so it must not contain a phone number or street address.
// Setting this to null hides the résumé buttons.
export const RESUME_URL: string | null = "/tylor-clont-resume.pdf";

export type ProjectId = "jobfit" | "demo" | "radar" | "spec";

export interface Project {
  id: ProjectId;
  name: string;
  problem: string;
  built: string;
  decision: string;
  stack: string[];
  image: string;
  imageAlt: string;
  links: { label: string; href: string }[];
  privateCode: boolean;
}

export const PROJECTS: Project[] = [
  {
    id: "jobfit",
    name: "Job Fit Agent",
    problem: "AI will happily invent experience on a résumé. I wanted an agent that can't.",
    built:
      "An agent that finds job postings every day, scores each one against a base of evidence, and drafts a résumé and cover letter. Nothing goes out until a person approves it.",
    decision:
      "Plain code checks every number and tool name first, and a model only judges what is left. In the latest test run of 8 cases, no unsupported claims reached review and both prompt injection attacks failed.",
    stack: ["Python", "LangGraph", "FastAPI", "Postgres and pgvector", "React", "Docker"],
    image: "/portfolio/jobfit.webp",
    imageAlt: "Job Fit Agent scoring a sample job posting, with the evidence behind each requirement.",
    links: [{ label: "Code", href: `${GITHUB_URL}/jobfit-agent` }],
    privateCode: false,
  },
  {
    id: "demo",
    name: "Demo Generator",
    problem: "A 3D product page usually takes a studio. Most brands never get to see what theirs could look like.",
    built:
      "Paste a business website and get back a shoppable 3D demo of its products, in the brand's own words. It runs in the cloud at tycodes.app.",
    decision:
      "No code is generated for each demo. One template draws every brand from a settings file, and any claim without a matching quote from the brand's own site is dropped.",
    stack: ["TypeScript", "Cloudflare Workers", "Workflows", "R2 and D1", "three.js", "Anthropic API"],
    image: "/portfolio/demo.webp",
    imageAlt: "A generated 3D concept demo for a soda brand, with cans floating beside the headline.",
    links: [
      { label: "Live", href: "https://tycodes.app" },
      { label: "Code", href: `${GITHUB_URL}/DEMO-Generator` },
    ],
    privateCode: false,
  },
  {
    id: "radar",
    name: "Tycodes Radar",
    problem: "People now ask AI who to hire. A local business has no easy way to know if it gets named.",
    built:
      "A service that asks Google's AI answers on a schedule, records whether a business is named, and drafts review replies for the owner to approve by email.",
    decision:
      "Code decides whether a business was mentioned, never a model. A check that failed is left out of the score, so an outage can't look like bad news.",
    stack: ["TypeScript", "Cloudflare Workers", "D1", "Hono", "Scheduled jobs"],
    image: "/portfolio/radar.webp",
    imageAlt: "Tycodes Radar showing AI visibility results for a sample business.",
    links: [],
    privateCode: true,
  },
  {
    id: "spec",
    name: "SpecCopilot",
    problem: "An answer about a technical spec is hard to trust if you can't see its source.",
    built:
      "A workspace for asking questions about long documents. Each answer comes with a citation that opens the source and highlights a passage from it, word for word.",
    decision:
      "Keyword and meaning based search are combined, then ranked again. If no passage is strong enough, it says so and does not answer.",
    stack: ["Python", "FastAPI", "Postgres and pgvector", "Next.js", "TypeScript"],
    image: "/portfolio/spec.webp",
    imageAlt: "SpecCopilot answering a question about a sample document, with the cited passage highlighted.",
    links: [],
    privateCode: true,
  },
];

export const MORE_BUILDS: { name: string; line: string; href?: string }[] = [
  {
    name: "Property Tour Generator",
    line: "Turns property photos into a scrolling tour, with depth worked out in the browser. TypeScript, WebGL, Cloudflare.",
  },
  {
    name: "Label Check",
    line: "Prototype. Compares a photo of an alcohol label with its application and shows a reviewer what doesn't match.",
  },
  {
    name: "Tradecrumb",
    line: "Python trading research engine that combines technical signals with news sentiment, with backtesting.",
    href: `${GITHUB_URL}/tradecrumb`,
  },
  {
    name: "bug-gauntlet",
    line: "Hands-on C++ debugging course. Each level is a small program with one real memory bug to find.",
    href: `${GITHUB_URL}/bug-gauntlet`,
  },
];

export const SKILLS: { name: string; projects: ProjectId[] }[] = [
  { name: "Agents with human approval", projects: ["jobfit", "radar"] },
  { name: "Retrieval and citations (RAG)", projects: ["jobfit", "spec"] },
  { name: "AI testing and evals", projects: ["jobfit"] },
  { name: "Prompt injection defense", projects: ["jobfit", "radar"] },
  { name: "Python and FastAPI", projects: ["jobfit", "spec"] },
  { name: "TypeScript and React", projects: ["jobfit", "demo", "spec"] },
  { name: "Postgres and pgvector", projects: ["jobfit", "spec"] },
  { name: "Cloudflare Workers and D1", projects: ["demo", "radar"] },
  { name: "3D for the web (three.js)", projects: ["demo"] },
];

export const BACKGROUND: { role: string; place: string; dates: string }[] = [
  { role: "Founder and Systems Architect", place: "Tycodes LLC", dates: "2022 to present" },
  { role: "VIP Success Manager", place: "Linkme", dates: "2026 to present" },
  { role: "Sales Development Representative", place: "71lbs", dates: "2025 to 2026" },
  { role: "Lead Systems Architect, contract", place: "Fairman & Associates", dates: "2024 to 2025" },
  {
    role: "Unit Supply Specialist",
    place: "Florida Army National Guard. Army Achievement Medal, 2018",
    dates: "2017 to 2020",
  },
  { role: "B.A.S. Information Technology", place: "Broward College", dates: "In progress" },
  { role: "A.S. Computer Programming and Analysis", place: "Broward College", dates: "Completed" },
];
