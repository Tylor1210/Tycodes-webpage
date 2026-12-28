import { useRef } from "react";
import { ArrowDown, ArrowUpRight, Lock } from "lucide-react";
import ClaimDemo from "@/components/site/portfolio/ClaimDemo";
import PortfolioHeader from "@/components/site/portfolio/PortfolioHeader";
import PortfolioStage from "@/components/site/portfolio/PortfolioStage";
import { MotionRoot, Reveal } from "@/components/site/motion";
import { BACKGROUND, GITHUB_URL, MORE_BUILDS, PROJECTS, RESUME_URL, SKILLS } from "@/data/portfolio";
import { CONTACT_EMAIL } from "@/lib/constants";

const primary =
  "inline-flex items-center gap-2 rounded-md bg-brand-400 px-5 py-3 font-semibold text-slate-950 transition-colors hover:bg-brand-300 focus-visible:outline-brand-300";
const secondary =
  "inline-flex items-center gap-2 rounded-md border border-white/25 bg-[#0b1117]/60 px-5 py-3 font-medium text-white transition-colors hover:border-white/60 focus-visible:outline-brand-300";
const h2 = "text-4xl font-semibold tracking-tight sm:text-5xl";

function ContactLinks() {
  return (
    <>
      {RESUME_URL && (
        <a href={RESUME_URL} className={secondary} data-analytics-id="portfolio-resume">
          Résumé
        </a>
      )}
      <a href={GITHUB_URL} className={secondary} data-analytics-id="portfolio-github">
        GitHub <ArrowUpRight size={16} aria-hidden />
      </a>
      <a href={`mailto:${CONTACT_EMAIL}`} className={secondary} data-analytics-id="portfolio-email">
        Email
      </a>
    </>
  );
}

/**
 * Tylor's portfolio, linked from job applications. Prerendered like the marketing pages.
 * All copy and facts live in src/data/portfolio.ts. The 3D stage is an extra layer: the page is complete without it.
 */
export default function Portfolio() {
  const rootRef = useRef<HTMLDivElement>(null);
  const chaptersRef = useRef<HTMLDivElement>(null);
  const nameOf = (id: string) => PROJECTS.find((p) => p.id === id)?.name;

  return (
    <MotionRoot>
      <div className="min-h-screen bg-[#0b1117] text-white selection:bg-brand-700 selection:text-white">
        <PortfolioHeader />
        <main>
          <div ref={rootRef} className="relative">
            <PortfolioStage rootRef={rootRef} chaptersRef={chaptersRef} />

            <div className="relative lg:-mt-[calc(100svh-3.5rem)]">
              <section className="mx-auto flex max-w-6xl flex-col justify-center px-5 pb-16 pt-8 lg:min-h-[calc(100svh-3.5rem)] lg:py-16">
                <h1 className="hero-in max-w-[11ch] lg:max-w-[5.2em] text-[clamp(2.75rem,7.2vw,6.25rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
                  I build AI that shows its work.
                </h1>
                <p
                  className="hero-in mt-6 max-w-md text-lg leading-relaxed text-slate-300"
                  style={{ "--i": 1 } as React.CSSProperties}
                >
                  I&apos;m Tylor C, an AI and software engineer in South Florida. I build agents and full-stack products
                  where every claim can be traced, tested and approved by a person.
                </p>
                <div className="hero-in mt-8 flex flex-wrap gap-3" style={{ "--i": 2 } as React.CSSProperties}>
                  <a href="#work" className={primary} data-analytics-id="portfolio-work">
                    See the work <ArrowDown size={16} aria-hidden />
                  </a>
                  <ContactLinks />
                </div>
              </section>

              <section id="work" aria-label="Work">
                <div ref={chaptersRef}>
                  {PROJECTS.map((p, i) => (
                    <article
                      key={p.id}
                      data-chapter={i}
                      className="mx-auto flex min-h-[125svh] max-w-6xl flex-col justify-end px-5 pb-16 lg:min-h-[115svh] lg:justify-center lg:py-24"
                    >
                      <div className="chapter-still mb-8 lg:absolute lg:right-[max(1.25rem,calc(50vw-36rem))] lg:mb-0 lg:w-[min(46vw,34rem)]">
                        <img
                          src={p.image}
                          alt={p.imageAlt}
                          width={1600}
                          height={1000}
                          loading="lazy"
                          className="w-full rounded-lg border border-white/15"
                        />
                      </div>
                      <div className="lg:max-w-[25rem]">
                        <h2 className={h2}>{p.name}</h2>
                        <p className="mt-5 text-xl leading-snug text-white">{p.problem}</p>
                        <p className="mt-4 leading-relaxed text-slate-300">{p.built}</p>
                        <h3 className="mt-6 text-sm font-semibold text-brand-300">The hard decision</h3>
                        <p className="mt-1.5 leading-relaxed text-slate-300">{p.decision}</p>
                        <p className="mt-6 text-sm leading-relaxed text-slate-400">{p.stack.join(", ")}</p>
                        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-medium">
                          {p.links.map((l) => (
                            <a
                              key={l.href}
                              href={l.href}
                              aria-label={`${p.name}: ${l.label}`}
                              className="inline-flex items-center gap-1.5 py-1 text-brand-300 underline-offset-4 hover:underline"
                            >
                              {l.label} <ArrowUpRight size={16} aria-hidden />
                            </a>
                          ))}
                          {p.privateCode && (
                            <span className="inline-flex items-center gap-2 py-1 text-sm font-normal text-slate-400">
                              <Lock size={14} aria-hidden /> Private code. Happy to walk through it.
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <section className="relative z-20 bg-[#0b1117] py-24 sm:py-32">
            <Reveal className="mx-auto max-w-6xl px-5">
              <h2 className={`${h2} max-w-[16ch]`}>Try to get a false claim past it.</h2>
              <p className="mb-10 mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                Job Fit Agent checks every line it writes before anyone sees it. This is a simplified example of its first
                check, running in your browser.
              </p>
              <ClaimDemo />
            </Reveal>
          </section>

          <section className="relative z-20 border-t border-white/10 bg-[#0b1117] py-24">
            <div className="mx-auto grid max-w-6xl gap-x-16 px-5 gap-y-20 lg:grid-cols-2">
              <Reveal>
                <h2 className="text-3xl font-semibold tracking-tight">More builds</h2>
                <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                  {MORE_BUILDS.map((b) => (
                    <li key={b.name} className="py-5">
                      <p className="font-semibold">
                        {b.href ? (
                          <a href={b.href} className="inline-flex items-center gap-1.5 text-brand-300 underline-offset-4 hover:underline">
                            {b.name} <ArrowUpRight size={16} aria-hidden />
                          </a>
                        ) : (
                          b.name
                        )}
                      </p>
                      <p className="mt-1.5 leading-relaxed text-slate-300">{b.line}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal>
                <h2 className="text-3xl font-semibold tracking-tight">Skills, and where I used them</h2>
                <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                  {SKILLS.map((s) => (
                    <div key={s.name} className="grid gap-1 py-3.5 sm:grid-cols-2 sm:gap-6">
                      <dt className="font-medium">{s.name}</dt>
                      <dd className="text-slate-400">{s.projects.map(nameOf).join(", ")}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
          </section>

          <section id="background" className="relative z-20 border-t border-white/10 bg-[#0b1117] py-24">
            <Reveal className="mx-auto max-w-6xl px-5">
              <h2 className="text-3xl font-semibold tracking-tight">Background</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
                Alongside building software, I&apos;ve worked in sales, client success and the Army National Guard. I ask
                what people need before I build it.
              </p>
              <ol className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {BACKGROUND.map((b) => (
                  <li key={b.role} className="grid gap-x-6 gap-y-0.5 py-4 sm:grid-cols-[1.2fr_1.4fr_9rem]">
                    <span className="font-medium">{b.role}</span>
                    <span className="text-slate-300">{b.place}</span>
                    <span className="text-slate-400 sm:text-right">{b.dates}</span>
                  </li>
                ))}
              </ol>
            </Reveal>
          </section>

          <section id="contact" className="relative z-20 border-t border-white/10 bg-[#0b1117] py-28">
            <Reveal className="mx-auto max-w-6xl px-5">
              <h2 className={`${h2} max-w-[18ch]`}>Ask me how any of it works.</h2>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-6 inline-block text-2xl font-medium text-brand-300 underline-offset-8 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
              <div className="mt-8 flex flex-wrap gap-3">
                <ContactLinks />
              </div>
            </Reveal>
          </section>
        </main>
        <footer className="border-t border-white/10 px-5 py-6 text-center text-sm text-slate-400">
          &copy; 2026 Tycodes LLC
        </footer>
      </div>
    </MotionRoot>
  );
}
