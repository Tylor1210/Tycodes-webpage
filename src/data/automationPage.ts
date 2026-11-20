/*
 * Content for the AI Automation page (/ai-automation) that more than one file needs.
 * Read by src/pages/AiAutomation.tsx (visible copy) and src/seo.ts (FAQPage JSON-LD).
 * CONSTRAINT: FAQ text here is both the visible answer and the structured data answer. Change it here only,
 * so markup always matches the page. Keep each answer to two or three sentences, plain text, no links.
 * PROPOSED (owner approval needed): the two prices below. Chosen to match prices already published on the site
 * (3D Scroll Shop one-time project from $1,500, Tech Partner from $250 a month). Set either to null and its card
 * says "Quoted on the job" instead.
 */

export const BUILD_PRICE_FROM: number | null = 1500; // PROPOSED, one-time setup
export const MAINTENANCE_PRICE_FROM: number | null = 250; // PROPOSED, per month

export interface Lane {
  id: string;
  number: string;
  short: string;
  label: string;
}

export const LANES: Lane[] = [
  { id: "internal-portals", number: "01", short: "Internal portals", label: "Internal tools and SaaS consolidation" },
  { id: "document-automation", number: "02", short: "Document automation", label: "Intelligent document processing" },
  { id: "ai-rescue", number: "03", short: "AI rescue", label: "AI rescue and production hardening" },
  { id: "legacy-to-cloud", number: "04", short: "Legacy to cloud", label: "Legacy software modernization" },
  { id: "lead-to-demo", number: "05", short: "Lead to demo", label: "Automated sales engineering" },
];

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: "What does an AI automation consultant do for a small business?",
    a: "We find the repetitive work your team does by hand, like data entry, follow-ups and copying info between apps, and replace it with software that does it for them. First we turn on features in tools you already pay for. Then we build what is missing.",
  },
  {
    q: "Is a custom internal tool cheaper than paying for SaaS?",
    a: "Often, once you are paying for several overlapping tools. A custom portal has a one-time build cost and then runs on serverless hosting, which is usually a small monthly cost. The free audit shows whether it makes sense for you before you spend anything.",
  },
  {
    q: "Can AI pull data from invoices and PDFs accurately?",
    a: "Yes, when it is built right. AI reads the document, then code checks every field against your rules. Totals have to add up, dates have to be valid and customer IDs have to match. Anything uncertain waits for a person to approve it.",
  },
  {
    q: "Our AI automation keeps breaking. Can you fix it?",
    a: "Usually without starting over. We audit the workflow, then add duplicate protection, secure key storage, spending caps, error alerts and an approval step before anything reaches a customer.",
  },
  {
    q: "Can you move our Access database or desktop software to the cloud?",
    a: "Yes. We migrate Access databases, shared spreadsheets and old desktop apps into a secure web app with logins for each role. Data is cleaned during the move and we switch over in phases so your work never stops.",
  },
  {
    q: "Where is Tycodes based?",
    a: "South Florida. We work with local businesses in Broward, Miami-Dade and Palm Beach counties.",
  },
];
