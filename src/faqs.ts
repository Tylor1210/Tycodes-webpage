/*
 * Common questions for each prerendered page. One source for both the visible FAQ section and the
 * FAQPage JSON-LD in seo.ts, so the markup always matches what is on the page.
 * CONSTRAINT: answers only state facts already on the site (prices, service areas, what each service
 * includes). Never promise rankings or results. Copy rules from CLAUDE.md apply (no em dashes).
 * /ai-automation keeps its own list in src/data/automationPage.ts, which that page renders itself.
 */
import { FAQS as AUTOMATION_FAQS, type Faq } from "./data/automationPage";

export type { Faq };

export const faqs: Record<string, Faq[]> = {
  "/": [
    {
      q: "What does Tycodes do?",
      a: "Tycodes LLC is a South Florida tech partner run by Tylor. It helps local businesses get found by customers on Google and in AI tools like ChatGPT, keeps their software, accounts and backups in order, builds AI automation and custom internal tools, and builds 3D scroll product pages for brands that sell online.",
    },
    {
      q: "What areas does Tycodes serve?",
      a: "Tycodes works with local businesses in Broward, Miami-Dade and Palm Beach counties in South Florida.",
    },
    {
      q: "What happens on the free audit call?",
      a: "The call is free and takes 15 minutes. We look at how your website and business show up online, what is getting in the way, and which fixes matter most. You see the plan and the price before anything starts.",
    },
    {
      q: "Do I need to give my email to use the website audit tool?",
      a: "No. Enter your website address and the scan shows your results without an email. It takes about a minute.",
    },
    {
      q: "How much do Tycodes services cost?",
      a: "AI Visibility starts at $400 a month plus a one-time setup quoted on the call. Tech Partner starts at $250 a month. AI Automation builds start at $1,500 one time, with maintenance from $250 a month. A 3D Scroll Shop starts at $1,500 as a one-time project.",
    },
    {
      q: "Can you guarantee my business will show up in ChatGPT or on Google?",
      a: "No. No one can promise you a spot in an AI answer or a search result. What we can do is remove the reasons you would be skipped and keep your information accurate everywhere it appears.",
    },
  ],
  "/ai-visibility": [
    {
      q: "What is AI visibility for a local business?",
      a: "It is how easily tools like ChatGPT and Google can find your business and describe it correctly when someone asks who to call. Those tools pull from your website, your Google listing and other places online, so all of them need to be complete and say the same thing.",
    },
    {
      q: "Who is AI Visibility for?",
      a: "Trades and local service businesses in South Florida that want to be part of the answer when customers ask AI tools for a recommendation.",
    },
    {
      q: "What is included in the monthly care?",
      a: "Each month I keep your business details and listings current, check how AI tools describe your business, watch for changes, and send you a short plain report.",
    },
    {
      q: "How much does AI Visibility cost?",
      a: "It starts at $400 a month, plus a one-time setup that is quoted on the free audit call.",
    },
    {
      q: "Is this a one-time fix?",
      a: "No. Listings change, competitors update, and AI tools change how they answer, so staying visible takes steady attention. The setup fixes what is wrong today, and the monthly care keeps it right.",
    },
  ],
  "/tech-partner": [
    {
      q: "What does a tech partner do for a small business?",
      a: "I set up and look after your software, email, accounts, passwords, backups and AI tools, and I am the one person you call when something breaks.",
    },
    {
      q: "Can you help my team use AI tools safely?",
      a: "Yes. I set up AI tools that fit how your team works, with simple ground rules that protect customer information.",
    },
    {
      q: "How do you handle backups?",
      a: "I set up backups that run on their own, and I test them so you know they actually work.",
    },
    {
      q: "How much does Tech Partner cost?",
      a: "Plans start at $250 a month, billed monthly. The exact list depends on your size and what you use, and we settle the details on the free audit call.",
    },
  ],
  "/ai-automation": AUTOMATION_FAQS,
  "/3d-scroll-shop": [
    {
      q: "What is a 3D Scroll Shop?",
      a: "A product page that shows your product in real 3D, reacting as visitors scroll, with a short path from looking to buying.",
    },
    {
      q: "Who is it for?",
      a: "Product brands that sell online and want their product to stand out from stock store templates.",
    },
    {
      q: "Will it be slow on phones?",
      a: "It is built to load fast and run smoothly on phones, and it is tested on real devices before launch.",
    },
    {
      q: "How much does a 3D Scroll Shop cost?",
      a: "It is a one-time project starting at $1,500.",
    },
    {
      q: "Can I see a demo first?",
      a: "Yes. At tycodes.app you can paste your website and get a shoppable 3D scroll demo of your products in about a minute, with no call needed.",
    },
  ],
};
