import type { BusinessType } from "@/data/workflowMap";
import type { Money, SliderValues, StageResolution, SummaryKind, Upside } from "@/lib/workflowMap/engine";
import BookButton from "@/components/site/BookButton";
import { CTA_LONG } from "@/lib/constants";
import { pct, priceCheckedText, priceText, toolById, usd } from "./format";

/*
 * Summary, in the order the owner cares about: what to turn on today, what to add, what gets built.
 * Then the money, then the booking CTA.
 * CONSTRAINT: new monthly is tool subscriptions only. Upside is always a range and always labelled an estimate.
 */
const MESSAGE: Partial<Record<SummaryKind, string>> = {
  "all-running": "You're already running the full set. The audit looks at how well it all connects.",
  "already-paying": "You already pay for the tools. They just aren't switched on or connected.",
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <ul className="mt-2 space-y-2 text-sm text-slate-700">{children}</ul>
    </section>
  );
}

interface SummaryProps {
  type: BusinessType | null;
  kind: SummaryKind;
  groups: Record<"running" | "turn-on" | "add" | "build", StageResolution[]>;
  money: Money;
  upside: Upside | null;
  sliderValues: SliderValues;
  onSlider: (index: 0 | 1, value: number) => void;
}

export default function Summary({ type, kind, groups, money, upside, sliderValues, onSlider }: SummaryProps) {
  const checked = priceCheckedText();

  if (!type) {
    return (
      <div className="rounded-md border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-600">Pick how your business makes money and your summary shows up here.</p>
        <BookButton analyticsId="map-book" label={CTA_LONG} className="mt-4 w-full" />
      </div>
    );
  }

  // Which Add tool covers which stages, so a tool bought once is listed once.
  const addTools = money.addToolIds.map((id) => ({
    id,
    stages: groups.add.filter((r) => r.toolId === id).map((r) => r.stage.title),
  }));
  const message = MESSAGE[kind];

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold tracking-tight">Your summary</h2>

      <div className="mt-4 space-y-5">
        {groups["turn-on"].length > 0 && (
          <Group title="What you can turn on today">
            {groups["turn-on"].map((r) => (
              <li key={r.stage.id}>
                <span className="font-medium text-slate-900">{r.stage.title}</span>, in {toolById(r.toolId)?.name}
                {r.mayCostExtra && <span className="text-slate-500"> (may cost extra on your plan)</span>}
              </li>
            ))}
          </Group>
        )}
        {addTools.length > 0 && (
          <Group title="What you would add">
            {addTools.map((t) => (
              <li key={t.id}>
                <span className="font-medium text-slate-900">{toolById(t.id)?.name}</span>, {priceText(t.id)}
                <span className="block text-slate-500">For: {t.stages.join(", ")}</span>
              </li>
            ))}
          </Group>
        )}
        {groups.build.length > 0 && (
          <Group title="What I would build">
            {groups.build.map((r) => (
              <li key={r.stage.id} className="font-medium text-slate-900">
                {r.stage.title}
              </li>
            ))}
          </Group>
        )}
        {message && <p className="text-sm font-medium text-slate-900">{message}</p>}
      </div>

      {(addTools.length > 0 || money.avoidedToolIds.length > 0) && (
        <dl className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm">
          {addTools.length > 0 && (
            <div>
              <dt className="text-slate-600">New tool subscriptions</dt>
              <dd className="text-xl font-semibold tabular-nums">
                {money.priceUnknown ? "Prices to be confirmed" : `${usd(money.newMonthly)}/mo`}
              </dd>
              <dd className="text-xs text-slate-500">Tool subscriptions only. Setup is quoted on the audit.</dd>
            </div>
          )}
          {money.avoidedToolIds.length > 0 && (
            <div>
              <dt className="text-slate-600">New tools you skip by switching things on</dt>
              <dd className="text-xl font-semibold tabular-nums">
                {money.priceUnknown ? "Prices to be confirmed" : `about ${usd(money.avoidedMonthly)}/mo`}
              </dd>
            </div>
          )}
          {checked && <p className="text-xs text-slate-500">Prices checked {checked}.</p>}
        </dl>
      )}

      {upside && (
        <div className="mt-5 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">Estimated extra revenue per month</h3>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {usd(upside.low)} to {usd(upside.high)}
          </p>
          <p className="text-xs text-slate-500">An estimate, not a promise. Move the sliders to match your business.</p>

          <div className="mt-4 space-y-4">
            {type.sliders.map((s, i) => (
              <div key={s.id}>
                <label htmlFor={`wm-${s.id}`} className="flex items-baseline justify-between gap-3 text-sm text-slate-700">
                  <span>{s.label}</span>
                  <span className="font-semibold tabular-nums text-slate-900">{i === 0 ? usd(sliderValues[i]) : sliderValues[i]}</span>
                </label>
                <input
                  id={`wm-${s.id}`}
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={sliderValues[i]}
                  onChange={(e) => onSlider(i as 0 | 1, Number(e.target.value))}
                  className="mt-1 w-full accent-brand-700"
                />
              </div>
            ))}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            How we get there: {type.sliders[0].label.toLowerCase()} {usd(upside.formula.value)} × {type.sliders[1].label.toLowerCase()}{" "}
            {upside.formula.count} × {upside.formula.weeksPerMonth.toFixed(2)} weeks a month × {pct(upside.formula.rateLow)} to{" "}
            {pct(upside.formula.rateHigh)} won back.
          </p>
        </div>
      )}

      <BookButton analyticsId="map-book" label={CTA_LONG} size="lg" className="mt-6 w-full" />
    </div>
  );
}
