"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, ShieldPlus } from "lucide-react";
import {
  controlLibraryEntries,
  riskLabScenarios,
  type RiskLabScenario,
} from "@/lib/platform-data";
import { readSimulationStore, writeSimulationStore } from "@/lib/learning-insights";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";

type TreatmentValue = "mitigate" | "avoid" | "transfer" | "accept";

type RiskRegisterEntry = {
  id: string;
  asset: string;
  threat: string;
  vulnerability: string;
  likelihood: number;
  impact: number;
  treatment: TreatmentValue;
  controls: string[];
};

const treatmentOptions: Array<{
  value: TreatmentValue;
  label: string;
  description: string;
}> = [
  { value: "mitigate", label: "Mitigate", description: "Reduce likelihood or impact with controls." },
  { value: "avoid", label: "Avoid", description: "Change the activity so the risk is removed." },
  { value: "transfer", label: "Transfer", description: "Shift part of the exposure through contracts or insurance." },
  { value: "accept", label: "Accept", description: "Keep the residual risk knowingly." },
];

function createEntry(scenario: RiskLabScenario, index: number): RiskRegisterEntry {
  return {
    id: `${scenario.id}-${index}`,
    asset: scenario.assets[0]?.en ?? "",
    threat: scenario.threats[0]?.en ?? "",
    vulnerability: scenario.vulnerabilities[0]?.en ?? "",
    likelihood: 3,
    impact: 3,
    treatment: "mitigate",
    controls: scenario.recommendedControls.slice(0, 2),
  };
}

function scoreBand(score: number) {
  if (score >= 16) {
    return "Severe";
  }

  if (score >= 10) {
    return "High";
  }

  if (score >= 5) {
    return "Medium";
  }

  return "Low";
}

export function RiskTreatmentStudio({
  initialScenarioId,
}: {
  initialScenarioId?: string;
}) {
  const [scenarioId, setScenarioId] = useState(() => {
    const store = readSimulationStore();
    const bucket = store.risk_lab as { scenarioId?: string } | undefined;

    return initialScenarioId ?? bucket?.scenarioId ?? riskLabScenarios[0]?.id;
  });

  const activeScenario =
    riskLabScenarios.find((scenario) => scenario.id === scenarioId) ?? riskLabScenarios[0];

  const [entries, setEntries] = useState<RiskRegisterEntry[]>(() => {
    const store = readSimulationStore();
    const bucket = store.risk_lab as { scenarioId?: string; entries?: RiskRegisterEntry[] } | undefined;

    return bucket?.scenarioId === activeScenario.id && bucket.entries?.length ? bucket.entries : [createEntry(activeScenario, 1)];
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const nextState = {
        ...readSimulationStore(),
        risk_lab: {
          scenarioId,
          entries,
        },
      };

      writeSimulationStore(nextState);

      void fetch(withBasePath("/api/simulations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          simulationType: "risk_lab",
          simulationKey: scenarioId,
          payload: {
            scenarioId,
            entries,
          },
        }),
      }).catch(() => undefined);
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [entries, scenarioId]);

  function loadScenario(scenario: RiskLabScenario) {
    setScenarioId(scenario.id);
    setEntries([createEntry(scenario, 1)]);
  }

  function updateEntry(entryId: string, nextValue: Partial<RiskRegisterEntry>) {
    setEntries((current) =>
      current.map((entry) => (entry.id === entryId ? { ...entry, ...nextValue } : entry)),
    );
  }

  function addEntry() {
    setEntries((current) => {
      const next = Math.max(0, ...current.map((entry) => Number(entry.id.split("-").at(-1)) || 0)) + 1;
      return [...current, createEntry(activeScenario, next)];
    });
  }

  function removeEntry(entryId: string) {
    setEntries((current) => current.filter((entry) => entry.id !== entryId));
  }

  function toggleControl(entryId: string, controlCode: string) {
    setEntries((current) =>
      current.map((entry) => {
        if (entry.id !== entryId) {
          return entry;
        }

        return {
          ...entry,
          controls: entry.controls.includes(controlCode)
            ? entry.controls.filter((item) => item !== controlCode)
            : [...entry.controls, controlCode],
        };
      }),
    );
  }

  const registerRows = useMemo(
    () =>
      entries.map((entry) => ({
        ...entry,
        riskScore: entry.likelihood * entry.impact,
        band: scoreBand(entry.likelihood * entry.impact),
      })),
    [entries],
  );

  const selectedControlCount = new Set(entries.flatMap((entry) => entry.controls)).size;

  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <aside className="space-y-4 rounded-md border border-border bg-card p-5 shadow-none">
          <div>
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Company scenarios
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-foreground">
              Start with business context
            </h3>
          </div>
          {riskLabScenarios.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              className={cn(
                "w-full rounded-md border p-4 text-left transition",
                scenario.id === activeScenario.id
                  ? "border-primary bg-[#303449] text-white"
                  : "border-border bg-muted hover:border-border hover:bg-card",
              )}
              onClick={() => loadScenario(scenario)}
            >
              <div className="flex items-center justify-between gap-3">
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-md",
                    scenario.id === activeScenario.id
                      ? "border-border bg-card text-white"
                      : "border-border bg-card text-[#c1c3ca]",
                  )}
                >
                  {scenario.company}
                </Badge>
                <span className="text-xs uppercase tracking-normal opacity-75">
                  {scenario.sector.en}
                </span>
              </div>
              <div className="mt-3 font-medium">{scenario.title.en}</div>
              <div className="text-sm opacity-80">{scenario.title.fr}</div>
            </button>
          ))}
        </aside>

        <div className="space-y-5 rounded-md border border-border bg-card p-6 shadow-none">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="rounded-md bg-[#303449] text-white">{activeScenario.company}</Badge>
            <Badge variant="outline" className="rounded-md border-border bg-muted">
              {activeScenario.location.en}
            </Badge>
            <Badge variant="outline" className="rounded-md border-border bg-muted">
              {activeScenario.sector.en}
            </Badge>
          </div>

          <BilingualCopy value={activeScenario.context} />

          <div className="grid gap-4 lg:grid-cols-3">
            <MiniListCard
              title="Assets"
              items={activeScenario.assets.map((item) => `${item.en} / ${item.fr}`)}
            />
            <MiniListCard
              title="Threats"
              items={activeScenario.threats.map((item) => `${item.en} / ${item.fr}`)}
            />
            <MiniListCard
              title="Vulnerabilities"
              items={activeScenario.vulnerabilities.map((item) => `${item.en} / ${item.fr}`)}
            />
          </div>
        </div>
      </div>

      <section className="space-y-5 rounded-md border border-border bg-card p-6 shadow-none">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Risk register builder
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-foreground">
              Build risk statements with treatment and controls
            </h3>
          </div>
          <Button type="button" className="rounded-md" onClick={addEntry}>
            Add risk row
          </Button>
        </div>

        <div className="space-y-5">
          {registerRows.map((entry, index) => (
            <article
              key={entry.id}
              className="rounded-md border border-border bg-muted p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge className="rounded-md bg-[#303449] text-white">Risk {index + 1}</Badge>
                  <Badge variant="outline" className="rounded-md border-border bg-card">
                    Score {entry.riskScore}
                  </Badge>
                  <Badge
                    className={cn(
                      "rounded-md",
                      entry.band === "Severe"
                        ? "bg-[#362628] text-[#efb3ad]"
                        : entry.band === "High"
                          ? "bg-[#322b20] text-[#e4d3ae]"
                          : entry.band === "Medium"
                            ? "bg-[#252c44] text-[#bfc9fa]"
                            : "bg-[#203329] text-[#a4d5ba]",
                    )}
                  >
                    {entry.band}
                  </Badge>
                </div>
                {entries.length > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-md"
                    onClick={() => removeEntry(entry.id)}
                  >
                    Remove
                  </Button>
                ) : null}
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                <SelectField
                  label="Asset"
                  value={entry.asset}
                  options={activeScenario.assets.map((item) => item.en)}
                  onChange={(value) => updateEntry(entry.id, { asset: value })}
                />
                <SelectField
                  label="Threat"
                  value={entry.threat}
                  options={activeScenario.threats.map((item) => item.en)}
                  onChange={(value) => updateEntry(entry.id, { threat: value })}
                />
                <SelectField
                  label="Vulnerability"
                  value={entry.vulnerability}
                  options={activeScenario.vulnerabilities.map((item) => item.en)}
                  onChange={(value) => updateEntry(entry.id, { vulnerability: value })}
                />
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <SliderField
                  label="Likelihood"
                  value={entry.likelihood}
                  onChange={(value) => updateEntry(entry.id, { likelihood: value })}
                />
                <SliderField
                  label="Impact"
                  value={entry.impact}
                  onChange={(value) => updateEntry(entry.id, { impact: value })}
                />
              </div>

              <div className="mt-5">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Treatment
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {treatmentOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm transition",
                        entry.treatment === option.value
                          ? "border-primary bg-[#303449] text-white"
                          : "border-border bg-card text-[#c1c3ca] hover:border-border hover:bg-muted",
                      )}
                      title={option.description}
                      onClick={() => updateEntry(entry.id, { treatment: option.value })}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Map controls to this treated risk
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeScenario.recommendedControls.map((controlCode) => (
                    <button
                      key={controlCode}
                      type="button"
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm transition",
                        entry.controls.includes(controlCode)
                          ? "border-[#6675a9] bg-[#252c44] text-[#bfc9fa]"
                          : "border-border bg-card text-[#c1c3ca] hover:border-border hover:bg-muted",
                      )}
                      onClick={() => toggleControl(entry.id, controlCode)}
                    >
                      {controlCode}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.06fr_0.94fr]">
        <article className="rounded-md border border-border bg-card p-6 shadow-none">
          <div className="flex items-center gap-3">
            <Calculator className="size-5 text-[#c1c3ca]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                Risk register view
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-foreground">
                Generated learner-friendly register
              </h3>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {registerRows.map((entry) => (
              <div
                key={entry.id}
                className="rounded-md border border-border bg-muted p-4"
              >
                <div className="text-sm font-medium text-foreground">
                  {entry.asset} exposed to {entry.threat}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Vulnerability: {entry.vulnerability}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="outline" className="rounded-md border-border bg-card">
                    Likelihood {entry.likelihood}
                  </Badge>
                  <Badge variant="outline" className="rounded-md border-border bg-card">
                    Impact {entry.impact}
                  </Badge>
                  <Badge variant="outline" className="rounded-md border-border bg-card">
                    Treatment {entry.treatment}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-md border border-border bg-card p-6 shadow-none">
          <div className="flex items-center gap-3">
            <ShieldPlus className="size-5 text-[#bfc9fa]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                SoA linkage
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-foreground">
                Move treated risks into applicability logic
              </h3>
            </div>
          </div>
          <div className="mt-5 rounded-md border border-border bg-muted p-4">
            <div className="text-sm font-medium text-foreground">
              {selectedControlCount} unique controls selected
            </div>
            <div className="mt-2 text-sm leading-6 text-[#c1c3ca]">
              Use the dedicated SoA builder to mark controls as applicable or not applicable, add
              justification, and export a learner-friendly SoA summary.
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {Array.from(new Set(entries.flatMap((entry) => entry.controls))).map((code) => {
                const control = controlLibraryEntries.find((item) => item.code === code);

                return (
                  <Badge key={code} variant="outline" className="rounded-md border-border bg-card">
                    {code}
                    {control ? ` ${control.name.en}` : ""}
                  </Badge>
                );
              })}
            </div>
          </div>
          <Link
            href={`/practice/soa-builder?scenario=${activeScenario.id}`}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#303449] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#303449]"
          >
            Open the SoA builder
            <ArrowRight className="size-4" />
          </Link>
        </article>
      </section>
    </section>
  );
}

function MiniListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="rounded-md border border-border bg-muted p-4">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</div>
      <ul className="mt-3 space-y-2 text-sm text-[#c1c3ca]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-medium text-[#c1c3ca]">{label}</span>
      <select
        className="h-11 w-full rounded-md border border-border bg-card px-3 text-sm text-[#c1c3ca] outline-none transition focus:border-border"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function SliderField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#c1c3ca]">{label}</span>
        <Badge variant="outline" className="rounded-md border-border bg-card">
          {value}
        </Badge>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={value}
        className="w-full accent-primary"
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
