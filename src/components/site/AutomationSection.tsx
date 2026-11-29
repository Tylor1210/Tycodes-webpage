import { Link } from "react-router-dom";
import { ArrowRight, FileWarning, Layers, MonitorOff, ShieldAlert, type LucideIcon } from "lucide-react";
import { AUTOMATION_PATH } from "@/lib/constants";
import { Reveal, RevealGroup, RevealItem } from "./motion";

/*
 * Home page teaser for the AI Automation page, placed under "What we do".
 * CONSTRAINT: no questionnaire and no data imports. One call to action to the full page, plus the booking link.
 */
const pains: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Layers,
    title: "Too many subscriptions",
    body: "A CRM, a project board, a scheduler and a pile of automations that still do not talk to each other.",
  },
  {
    icon: FileWarning,
    title: "Your team still retypes data",
    body: "Invoices, quotes and forms keyed in by hand while everyone is told to use AI.",
  },
  {
    icon: ShieldAlert,
    title: "AI automation that keeps breaking",
    body: "Quick builds that send duplicates, leak keys or run up a token bill overnight.",
  },
  {
    icon: MonitorOff,
    title: "Software stuck on one old computer",
    body: "An Access file or spreadsheet that only one person understands and nobody has backed up.",
  },
];

export default function AutomationSection() {
  return (
    <section id="automation" className="border-t border-slate-200 bg-slate-50/60 px-5 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1.3fr] md:gap-16">
        <Reveal>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-brand-700">AI automation and custom software</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Everyone is selling AI. Your team still does the busywork by hand.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">
            We build the practical parts: internal tools you own, documents that enter themselves, fixes for automations that broke, and old
            software moved to the cloud.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to={AUTOMATION_PATH}
              data-analytics-id="home-automation-see"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-700 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-brand-800"
            >
              See what we build <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </Reveal>
        <RevealGroup as="ul" className="grid gap-4 sm:grid-cols-2">
          {pains.map((p) => (
            <RevealItem as="li" key={p.title} className="h-full">
              <div className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p.icon size={22} className="text-brand-700" aria-hidden />
                <h3 className="mt-3 text-base font-semibold leading-snug">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.body}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
