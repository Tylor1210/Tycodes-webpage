import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { MAP_NAME, MAP_PATH } from "@/lib/constants";
import { Reveal } from "./motion";

/*
 * Home page teaser for the customer map.
 * CONSTRAINT: this file must not import the map data or logic. The tool is a lazy route (/workflow-map),
 * so the home bundle only carries this heading, copy and link.
 */
const steps = [
  { title: "Pick how you make money", body: "Six choices, from service calls to products." },
  { title: "Tap the tools you use", body: "Or tap none. No typing and no email needed." },
  { title: "See your map", body: "What to switch on, what to add and what I would build." },
];

export default function WorkflowMapSection() {
  return (
    <section id="customer-map" className="border-t border-slate-200 px-5 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1.2fr] md:gap-16">
        <Reveal>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">See how your customers move through your business</h2>
          <p className="mt-3 text-lg leading-relaxed text-slate-600">
            A free {MAP_NAME.toLowerCase()} shows where a customer goes from first contact to coming back, and which steps your
            tools could already handle for you.
          </p>
          <Link
            to={MAP_PATH}
            data-analytics-id="home-map-start"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-md bg-brand-700 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-brand-800"
          >
            Build your map <ArrowRight size={18} aria-hidden />
          </Link>
        </Reveal>
        <Reveal>
          <ol className="space-y-5">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="font-mono text-sm font-semibold text-brand-700">0{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-1 text-slate-600">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
