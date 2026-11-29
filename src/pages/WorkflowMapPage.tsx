import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import PageShell from "@/components/site/PageShell";
import BookButton from "@/components/site/BookButton";
import MapView from "@/components/workflow-map/MapView";
import StageCard from "@/components/workflow-map/StageCard";
import Summary from "@/components/workflow-map/Summary";
import { CTA_SHORT, MAP_NAME } from "@/lib/constants";
import { BUSINESS_TYPES, TOOLS, type BusinessType } from "@/data/workflowMap";
import {
  EMPTY_SELECTION,
  chooseNone,
  computeMoney,
  computeUpside,
  findType,
  getFeatureQuestions,
  groupByState,
  initialSliderValues,
  resolveStages,
  setAnswer,
  summaryKind,
  toggleTool,
  withType,
  type FeatureAnswer,
  type Selection,
  type SliderValues,
} from "@/lib/workflowMap/engine";
import { encodeSelection, readSelection } from "@/lib/workflowMap/url";

/*
 * Customer map page (route /workflow-map, lazy loaded, client only).
 * State lives in the URL (business type, tools, feature answers) so links are shareable and refresh keeps the map.
 * Sliders are React state only. An open stage card is a history entry (location.state.card), so the phone
 * back button closes the card and stays on the page.
 * Logic: src/lib/workflowMap/engine.ts. Content: src/data/workflowMap.ts.
 */

const ANSWERS: { value: FeatureAnswer; label: string }[] = [
  { value: "using", label: "Using it" },
  { value: "not-using", label: "Not using it" },
  { value: "not-sure", label: "Not sure" },
];

const toolName = (id: string) => TOOLS.find((t) => t.id === id)?.name ?? id;

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 first:mt-0">
      <h2 className="flex items-baseline gap-3 text-xl font-semibold tracking-tight">
        <span className="font-mono text-sm font-semibold text-brand-700">{n}</span>
        {title}
      </h2>
      {hint && <p className="mt-1 text-sm text-slate-600">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TypePicker({ selected, onPick }: { selected: string | null; onPick: (type: BusinessType) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {BUSINESS_TYPES.map((t) => {
        const on = t.id === selected;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(t)}
            className={`rounded-md border p-4 text-left transition-colors ${
              on ? "border-brand-700 bg-brand-50 ring-1 ring-brand-700" : "border-slate-200 bg-white hover:border-slate-400"
            }`}
          >
            <span className="flex items-center justify-between gap-2 font-semibold">
              {t.label}
              {on && <Check size={16} className="text-brand-700" aria-hidden />}
            </span>
            <span className="mt-1 block text-sm text-slate-600">{t.examples.join(", ")}</span>
          </button>
        );
      })}
    </div>
  );
}

const chip = (on: boolean) =>
  `inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
    on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-300 bg-white text-slate-800 hover:border-slate-500"
  }`;

export default function WorkflowMapPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sliders, setSliders] = useState<Record<string, SliderValues>>({});

  useEffect(() => {
    document.title = `${MAP_NAME} | Tycodes`;
  }, []);

  const sel = useMemo(() => readSelection(location.search), [location.search]);
  const type = findType(sel.typeId);

  // An auditor prefill (?platforms=) is turned into the normal URL state once, then dropped from the URL.
  useEffect(() => {
    if (new URLSearchParams(location.search).has("platforms")) {
      navigate({ search: encodeSelection(sel) ? `?${encodeSelection(sel)}` : "" }, { replace: true });
    }
  }, [location.search, navigate, sel]);

  const update = (next: Selection) => {
    const qs = encodeSelection(next);
    navigate({ search: qs ? `?${qs}` : "" }, { replace: true });
  };

  const resolutions = useMemo(() => resolveStages(sel), [sel]);
  const groups = useMemo(() => groupByState(resolutions), [resolutions]);
  const money = useMemo(() => computeMoney(sel, resolutions), [sel, resolutions]);
  const kind = summaryKind(resolutions);
  const questions = useMemo(() => getFeatureQuestions(sel), [sel]);

  const sliderValues = type ? (sliders[type.id] ?? initialSliderValues(type)) : ([0, 0] as SliderValues);
  const upside = type ? computeUpside(type, sliderValues) : null;
  const setSlider = (index: 0 | 1, value: number) => {
    if (!type) return;
    const next: SliderValues = [...sliderValues];
    next[index] = value;
    setSliders((s) => ({ ...s, [type.id]: next }));
  };

  // Stage card = a history entry. Opening pushes one, closing pops it, so Back closes the card.
  const openId = (location.state as { card?: string } | null)?.card ?? null;
  const openCard = (stageId: string) => navigate({ search: location.search }, { state: { card: stageId } });
  const closeCard = () => {
    if (openId) navigate(-1);
  };
  const openResolution = resolutions.find((r) => r.stage.id === openId) ?? null;

  const counts = `${groups["turn-on"].length} to turn on, ${groups.add.length} to add, ${groups.build.length} to build`;
  const noneOn = sel.none;

  return (
    <PageShell>
      <div className="px-5 pb-28 pt-10 sm:pt-14 xl:pb-20">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">{MAP_NAME}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
            Tell us how your business makes money and which tools you already use. You get a map of what to switch on, what to add
            and what I would build. No sign up and no typing.
          </p>

          <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
            <div>
              <Step n={1} title="How does your business make money?">
                <TypePicker selected={sel.typeId} onPick={(t) => update(withType(sel.typeId ? sel : EMPTY_SELECTION, t.id))} />
              </Step>

              {type && (
                <Step n={2} title="Which of these do you already use?" hint="Tap every one that applies.">
                  <div className="flex flex-wrap gap-2.5">
                    {type.toolIds.map((id) => {
                      const on = sel.toolIds.includes(id);
                      return (
                        <button key={id} type="button" aria-pressed={on} onClick={() => update(toggleTool(sel, id))} className={chip(on)}>
                          {on && <Check size={14} aria-hidden />}
                          {toolName(id)}
                        </button>
                      );
                    })}
                    <button type="button" aria-pressed={noneOn} onClick={() => update(chooseNone(sel))} className={chip(noneOn)}>
                      {noneOn && <Check size={14} aria-hidden />}
                      None of these
                    </button>
                  </div>
                </Step>
              )}

              {questions.length > 0 && (
                <Step n={3} title="Are these switched on?" hint="Skip any you are not sure about. We treat those as not sure.">
                  <div className="space-y-6">
                    {questions.map((q) => (
                      <div key={q.tool.id}>
                        <h3 className="text-sm font-semibold text-slate-900">{q.tool.name}</h3>
                        <div className="mt-2 divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
                          {q.features.map((f) => {
                            const current = sel.answers[f.id] ?? "not-sure";
                            return (
                              <fieldset key={f.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                                <legend className="sr-only">{`${f.name} in ${q.tool.name}`}</legend>
                                <span aria-hidden className="text-sm text-slate-800">
                                  {f.name}
                                </span>
                                <div className="flex gap-1.5">
                                  {ANSWERS.map((a) => (
                                    <label
                                      key={a.value}
                                      className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-700 has-[:focus-visible]:ring-offset-1 ${
                                        current === a.value
                                          ? "border-brand-700 bg-brand-50 font-medium text-brand-900"
                                          : "border-slate-300 text-slate-700 hover:border-slate-500"
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name={f.id}
                                        value={a.value}
                                        checked={current === a.value}
                                        onChange={() => update(setAnswer(sel, f.id, a.value))}
                                        className="sr-only"
                                      />
                                      {a.label}
                                    </label>
                                  ))}
                                </div>
                              </fieldset>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </Step>
              )}

              {type && (
                <section className="mt-12" aria-labelledby="wm-map-heading">
                  <h2 id="wm-map-heading" className="text-xl font-semibold tracking-tight">
                    Your map
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">Tap any step to see what happens there.</p>
                  <p className="sr-only" aria-live="polite">{`${type.label}: ${counts}.`}</p>
                  <div className="mt-5">
                    <MapView resolutions={resolutions} onOpen={openCard} />
                  </div>
                </section>
              )}
            </div>

            <aside aria-label="Summary" className="xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
              <Summary
                type={type}
                kind={kind}
                groups={groups}
                money={money}
                upside={upside}
                sliderValues={sliderValues}
                onSlider={setSlider}
              />
            </aside>
          </div>
        </div>
      </div>

      {type && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-5 py-3 xl:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <p className="text-xs leading-snug text-slate-600">{counts}</p>
            <BookButton analyticsId="map-book-bar" label={CTA_SHORT} size="sm" arrow={false} />
          </div>
        </div>
      )}

      <StageCard resolution={openResolution} onClose={closeCard} />
    </PageShell>
  );
}
