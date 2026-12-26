"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, Route } from "lucide-react";
import {
  implementationJourneyScenario,
  implementationJourneySteps,
} from "@/lib/practical-learning-data";
import { readSimulationStore, writeSimulationStore } from "@/lib/learning-insights";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { WorkplacePhrasingPanel } from "@/components/app/workplace-phrasing-panel";
import { cn } from "@/lib/utils";

type JourneyState = {
  selectedStepId?: string;
  completedStepIds?: string[];
};

export function ImplementationJourney() {
  const [selectedStepId, setSelectedStepId] = useState(() => {
    const store = readSimulationStore();
    const bucket = store.implementation_journey as JourneyState | undefined;

    return bucket?.selectedStepId ?? implementationJourneySteps[0]?.id;
  });
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(() => {
    const store = readSimulationStore();
    const bucket = store.implementation_journey as JourneyState | undefined;

    return bucket?.completedStepIds ?? [];
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      writeSimulationStore({
        ...readSimulationStore(),
        implementation_journey: {
          selectedStepId,
          completedStepIds,
        },
      });
    }, 150);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [completedStepIds, selectedStepId]);

  const activeStep =
    implementationJourneySteps.find((step) => step.id === selectedStepId) ??
    implementationJourneySteps[0];
  const completionPercent = useMemo(
    () =>
      Math.round((completedStepIds.length / Math.max(1, implementationJourneySteps.length)) * 100),
    [completedStepIds.length],
  );
  const isCompleted = activeStep ? completedStepIds.includes(activeStep.id) : false;

  function toggleComplete(stepId: string) {
    setCompletedStepIds((current) =>
      current.includes(stepId)
        ? current.filter((item) => item !== stepId)
        : [...current, stepId],
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-md border border-border bg-card p-6 shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="rounded-md bg-[#303449] text-white">
            {implementationJourneyScenario.company}
          </Badge>
          <Badge variant="outline" className="rounded-md border-border bg-muted">
            {implementationJourneyScenario.sector.en}
          </Badge>
          <Badge variant="outline" className="rounded-md border-border bg-muted">
            {completionPercent}% complete
          </Badge>
        </div>
        <h2 className="mt-4 text-3xl font-semibold text-foreground">
          {implementationJourneyScenario.title.en}
        </h2>
        <p className="mt-2 text-lg text-muted-foreground">{implementationJourneyScenario.title.fr}</p>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <BilingualCopy value={implementationJourneyScenario.driver} />
          <BilingualCopy value={implementationJourneyScenario.scope} />
          <BilingualCopy value={implementationJourneyScenario.operatingModel} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <aside className="space-y-4 rounded-md border border-border bg-card p-5 shadow-none">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-[#303449] text-white">
              <Route className="size-4" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                Journey map
              </div>
              <div className="text-sm text-[#c1c3ca]">
                Twelve steps from context to continual improvement.
              </div>
            </div>
          </div>
          <div className="space-y-2">
            {implementationJourneySteps.map((step) => {
              const stepCompleted = completedStepIds.includes(step.id);

              return (
                <button
                  key={step.id}
                  type="button"
                  className={cn(
                    "w-full rounded-md border p-4 text-left transition",
                    activeStep?.id === step.id
                      ? "border-primary bg-[#303449] text-white"
                      : "border-border bg-muted hover:border-border hover:bg-card",
                  )}
                  onClick={() => setSelectedStepId(step.id)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-md",
                        activeStep?.id === step.id
                          ? "border-border bg-card text-white"
                          : "border-border bg-card text-[#c1c3ca]",
                      )}
                    >
                      Step {step.step}
                    </Badge>
                    {stepCompleted ? (
                      <CheckCircle2 className="size-4 text-[#a4d5ba]" />
                    ) : (
                      <Circle className="size-4 opacity-50" />
                    )}
                  </div>
                  <div className="mt-3 text-base font-semibold">{step.title.en}</div>
                  <div className="text-sm opacity-80">{step.title.fr}</div>
                </button>
              );
            })}
          </div>
        </aside>

        {activeStep ? (
          <div className="space-y-5 rounded-md border border-border bg-card p-6 shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                  Step {activeStep.step}
                </div>
                <h3 className="mt-2 text-3xl font-semibold text-foreground">
                  {activeStep.title.en}
                </h3>
                <div className="text-lg text-muted-foreground">{activeStep.title.fr}</div>
              </div>
              <Button
                type="button"
                className="rounded-md"
                variant={isCompleted ? "outline" : "default"}
                onClick={() => toggleComplete(activeStep.id)}
              >
                {isCompleted ? "Mark as active" : "Mark step complete"}
              </Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <article className="rounded-md border border-border bg-muted p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Plain explanation
                </div>
                <BilingualCopy
                  value={activeStep.simple}
                  containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
                />
              </article>
              <article className="rounded-md border border-border bg-muted p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Professional explanation
                </div>
                <BilingualCopy
                  value={activeStep.professional}
                  containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
                />
              </article>
            </div>

            <article className="rounded-md border border-border bg-card p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Realistic example
              </div>
              <BilingualCopy
                value={activeStep.realisticExample}
                containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
              />
            </article>

            <div className="grid gap-4 lg:grid-cols-2">
              <article className="rounded-md border border-border bg-muted p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Evidence expectations
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
                  {activeStep.evidenceExpectations.map((item) => (
                    <li key={item.en}>
                      <span className="font-medium text-foreground">{item.en}</span>
                      <span className="text-muted-foreground"> / {item.fr}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="rounded-md border border-border bg-muted p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Common mistakes
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
                  {activeStep.commonMistakes.map((item) => (
                    <li key={item.en}>
                      <span className="font-medium text-foreground">{item.en}</span>
                      <span className="text-muted-foreground"> / {item.fr}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
              <article className="rounded-md border border-border bg-muted p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Expected outputs
                </div>
                <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
                  {activeStep.outputs.map((item) => (
                    <li key={item.en}>
                      <span className="font-medium text-foreground">{item.en}</span>
                      <span className="text-muted-foreground"> / {item.fr}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="rounded-md border border-primary bg-[#303449] p-5 text-white">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c1c3ca]">
                  Checkpoint
                </div>
                <BilingualCopy
                  value={activeStep.checkpoint}
                  containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
                  className="text-white/90"
                />
              </article>
            </div>

            <WorkplacePhrasingPanel
              title="Bilingual meeting language"
              description="Phrasing you can reuse when discussing this stage with English- and French-speaking stakeholders."
              ids={activeStep.phraseIds}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
