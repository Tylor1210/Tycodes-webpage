import { Link } from "react-router-dom";
import { BOOKING_URL, CTA_LONG, MAP_NAME, MAP_PATH } from "@/lib/constants";
import Workstation from "./hero/Workstation";

const platforms = [
  { value: "other", label: "Other or not sure" },
  { value: "wix", label: "Wix" },
  { value: "squarespace", label: "Squarespace" },
  { value: "shopify", label: "Shopify" },
  { value: "woocommerce", label: "WooCommerce" },
];

/*
 * Home hero: one headline, the auditor entry point and the 3D workstation. The form is a plain GET to /audit,
 * so it works before any JavaScript loads and hands off the same ?domain= and ?platform= params AuditPage reads.
 * CONSTRAINT: one dominant headline, and the audit form is the only primary button here.
 */
export default function Hero() {
  return (
    <section className="px-5 pb-16 pt-10 sm:pb-24 sm:pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        <div>
          <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl xl:text-[4rem]">
            Is your website working for you? Find out free.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Enter your website and we&apos;ll scan it. Then book a 15 minute call and we&apos;ll walk you through what we
            found.
          </p>

          {/* WHY: the shadow falls down and right to match the one key light, upper left, in the scene beside it. */}
          <form
            action="/audit"
            method="get"
            className="mt-8 max-w-xl rounded-xl border border-slate-200 bg-white p-4 shadow-[10px_22px_44px_-24px_rgba(15,23,42,0.4)] sm:p-5"
          >
            <label htmlFor="audit-domain" className="mb-1.5 block text-sm font-medium text-slate-700">
              Your website
            </label>
            <input
              id="audit-domain"
              name="domain"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="yourbusiness.com"
              className="h-12 w-full rounded-md border border-slate-300 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-700/20"
            />
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="audit-platform" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Built on
                </label>
                <select
                  id="audit-platform"
                  name="platform"
                  defaultValue="other"
                  className="h-12 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-700/20"
                >
                  {platforms.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                data-analytics-id="hero-run-audit"
                className="h-12 rounded-md bg-brand-700 px-7 text-base font-semibold text-white transition-colors hover:bg-brand-800"
              >
                Run free audit
              </button>
            </div>
            <p className="mt-3 text-sm text-slate-500">Takes about a minute. No email needed to see results.</p>
          </form>

          <p className="mt-5 text-sm text-slate-600">
            Prefer to talk?{" "}
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-id="hero-book"
              className="font-semibold text-brand-800 underline underline-offset-4 hover:text-brand-900"
            >
              {CTA_LONG}
            </a>
          </p>
        </div>

        <figure className="min-w-0">
          <Workstation />
          <figcaption className="mt-3 text-sm text-slate-600">
            On screen: our {MAP_NAME.toLowerCase()} for service calls.{" "}
            <Link to={MAP_PATH} data-analytics-id="hero-map" className="font-semibold text-brand-800 underline underline-offset-4">
              Build yours
            </Link>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
