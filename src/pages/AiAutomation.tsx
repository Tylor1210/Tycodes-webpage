import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CloudUpload, FileText, LayoutDashboard, Minus, Plus, Rocket, ShieldCheck, type LucideIcon } from "lucide-react";
import PageShell from "@/components/site/PageShell";
import BookButton from "@/components/site/BookButton";
import FinalCta from "@/components/site/FinalCta";
import { PageHero } from "@/components/site/blocks";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/motion";
import ToolCostPicker from "@/components/site/automation/ToolCostPicker";
import DocPipeline from "@/components/site/automation/DocPipeline";
import HardeningAudit from "@/components/site/automation/HardeningAudit";
import BeforeAfter from "@/components/site/automation/BeforeAfter";
import ProspectDemo from "@/components/site/automation/ProspectDemo";
import { BLUEPRINT_PRICE, BUILD_PRICE_FROM, FAQS, LANES } from "@/data/automationPage";

/*
 * /ai-automation: the long page behind the home page "AI automation" section.
 * Prerendered (see src/routes.ts), then hydrated. Interactive visuals live in src/components/site/automation/.
 * Copy and FAQ: src/data/automationPage.ts (the FAQ also feeds the FAQPage JSON-LD in src/seo.ts).
 * CONSTRAINT: every visual is a scripted example with no network calls and says so on screen.
 */
const ICONS: Record<string, LucideIcon> = {
  "internal-portals": LayoutDashboard,
  "document-automation": FileText,
  "ai-rescue": ShieldCheck,
  "legacy-to-cloud": CloudUpload,
  "lead-to-demo": Rocket,
};

function Lane({
  id,
  title,
  children,
  bullets,
  visual,
  flip = false,
  tint = false,
  wide = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  bullets?: string[];
  visual: ReactNode;
  flip?: boolean;
  tint?: boolean;
  /** Text on top, visual full width below. For visuals with several columns. */
  wide?: boolean;
}) {
  const lane = LANES.find((l) => l.id === id)!;
  return (
    <section id={id} className={`scroll-mt-20 border-t border-slate-200 px-5 py-16 sm:py-24 ${tint ? "bg-slate-50/60" : ""}`}>
      <div className={`mx-auto max-w-6xl ${wide ? "" : "grid items-center gap-10 md:grid-cols-2 md:gap-14"}`}>
        <Reveal className={`${flip && !wide ? "md:order-2" : ""} ${wide ? "max-w-3xl" : ""}`}>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-brand-700">
            {lane.number} / {lane.label}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h2>
          <div className="mt-4 space-y-4 text-lg leading-relaxed text-slate-600">{children}</div>
          {bullets && (
            <ul className="mt-6 space-y-2.5">
              {bullets.map((b) => (
                <li key={b} className="flex gap-2.5 text-base leading-snug text-slate-800">
                  <Check size={18} className="mt-0.5 shrink-0 text-brand-700" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
        <Reveal className={`min-w-0 ${wide ? "mt-10" : flip ? "md:order-1" : ""}`}>{visual}</Reveal>
      </div>
    </section>
  );
}

const money = (n: number | null) => (n === null ? "Quoted after the audit" : `$${n.toLocaleString("en-US")}`);

const steps = [
  { n: 1, name: "Free audit", body: "A free call. We look at your site, your tools and where your team's time goes.", price: "Free", highlight: true },
  { n: 2, name: "Systems blueprint", body: "Your data flow, bottlenecks and the payback on fixing each one. Credited toward the build.", price: money(BLUEPRINT_PRICE) },
  { n: 3, name: "Build", body: "Fixed scope and a fixed fee. Shipped on your domain and your accounts.", price: BUILD_PRICE_FROM === null ? "Quoted after the audit" : `from ${money(BUILD_PRICE_FROM)}` },
  { n: 4, name: "Tech partner", body: "Your in-house tech guy on call. Updates, support and new automations as you grow.", price: "from $250 / mo", to: "/tech-partner" },
];

export default function AiAutomation() {
  return (
    <PageShell>
      <PageHero
        eyebrow="AI automation and custom software"
        title="Custom software and AI automation for the work your team still does by hand."
        intro="Tycodes is an AI automation agency in South Florida. We turn slow, expensive handoffs into systems you own. Every build runs on your domain, your accounts and your code."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <BookButton analyticsId="automation-hero-book" size="lg" />
          <a
            href="#internal-portals"
            data-analytics-id="automation-hero-see"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-6 py-3.5 text-base font-semibold text-slate-800 transition-colors hover:border-slate-500"
          >
            See the five builds
          </a>
        </div>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {LANES.map((l) => {
            const Icon = ICONS[l.id];
            return (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  className="flex h-full flex-col gap-3 rounded-md border border-slate-200 bg-white p-4 transition-colors hover:border-brand-700"
                >
                  <span className="flex items-center justify-between">
                    <span className="font-mono text-xs text-brand-700">{l.number}</span>
                    <Icon size={20} className="text-slate-500" aria-hidden />
                  </span>
                  <span className="text-sm font-semibold">{l.short}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </PageHero>

      <Lane
        id="internal-portals"
        title="One portal instead of twelve subscriptions."
        bullets={[
          "Lives at ops.yourbusiness.com",
          "Separate logins for owners, office staff and field crews",
          "Serverless hosting that usually runs a few dollars a month",
          "You own the code and every account",
        ]}
        visual={<ToolCostPicker />}
      >
        <p>
          Most teams pay for a CRM, a project board, a spreadsheet database and a stack of automations, then still copy data between them by hand.
          We build one fast internal operations dashboard on your own subdomain that does the jobs you actually use.
        </p>
        <p>It is a custom CRM alternative and client portal in one, shaped around how your team already works.</p>
      </Lane>

      <Lane
        id="document-automation"
        wide
        tint
        title="Invoices, quotes and forms that enter themselves."
        visual={<DocPipeline />}
      >
        <p>
          AI reads the PDFs, emails and uploads your team keys in by hand. Every field gets checked against strict rules before it touches your
          books. Anything the system is not sure about goes to a person for one click approval, so nothing slips through.
        </p>
        <p>This is intelligent document processing with a human in the loop, from AI invoice data extraction to automated data entry.</p>
      </Lane>

      <Lane
        id="ai-rescue"
        title="Your AI automation works until it doesn't."
        bullets={["An AI workflow audit with a clear list of what is wrong", "Fixes for duplicates, leaked keys and runaway token bills", "A flat fee, and you keep the tool you already paid for"]}
        visual={<HardeningAudit />}
      >
        <p>
          Quick builds from freelancers and app builders tend to break once real customers hit them. Duplicate emails, leaked API keys, double
          posted CRM records and token bills that spike overnight. We audit what you have and fix it for a flat fee.
        </p>
        <p>If your Zapier or Make automation keeps failing, we repair it without starting over. You keep the tool you already paid for. It just stops costing you sleep.</p>
      </Lane>

      <Lane
        id="legacy-to-cloud"
        wide
        tint
        title="Get off the 15 year old desktop app."
        visual={<BeforeAfter />}
      >
        <p>
          If your business runs on an Access database, a shared Excel file or software that only works on one office PC, we move it to a secure
          cloud web app. Your data gets cleaned and checked on the way over, and your team can use it from any phone or laptop.
        </p>
        <p>That covers Microsoft Access to web app migration, Excel to database migration and desktop to cloud migration, done in phases so work never stops.</p>
      </Lane>

      <Lane
        id="lead-to-demo"
        title="Every prospect gets a custom demo before the first call."
        visual={<ProspectDemo />}
      >
        <p>
          When a lead fills out your form, the system reads their public site, scores what it finds and builds them a tailored audit page with an
          ROI estimate. Your rep walks into the call with something specific instead of a PDF and a calendar link.
        </p>
        <p>It is AI lead qualification and sales engineering automation, set up around the way you already sell.</p>
      </Lane>

      <section id="how-it-starts" className="scroll-mt-20 border-t border-slate-200 bg-slate-50/60 px-5 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-brand-700">How it starts</p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">Transparent pricing, one step at a time.</h2>
          </Reveal>
          <RevealGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <RevealItem key={s.name} className="h-full">
                <div className={`flex h-full flex-col rounded-xl border p-6 shadow-sm ${s.highlight ? "border-brand-700 bg-brand-50/60" : "border-slate-200 bg-white"}`}>
                  <span className="font-mono text-xs text-brand-700">step {s.n}</span>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight">{s.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.body}</p>
                  <p className="mt-auto pt-5 font-mono text-base font-semibold text-slate-900">{s.price}</p>
                  {s.to && (
                    <Link to={s.to} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:underline">
                      About Tech Partner <ArrowRight size={14} aria-hidden />
                    </Link>
                  )}
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 border-t border-slate-200 px-5 py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_1.8fr] md:gap-16">
          <Reveal>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-brand-700">Questions</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Straight answers.</h2>
          </Reveal>
          <div className="border-t border-slate-200">
            {FAQS.map((f) => (
              <details key={f.q} className="group border-b border-slate-200 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus size={18} className="shrink-0 text-brand-700 group-open:hidden" aria-hidden />
                  <Minus size={18} className="hidden shrink-0 text-brand-700 group-open:block" aria-hidden />
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <FinalCta
        title="Find out what your current setup is really costing you."
        body="A free audit call, no pitch deck. You leave with a list of fixes whether you hire us or not."
        analyticsId="automation-final-book"
      />
    </PageShell>
  );
}
