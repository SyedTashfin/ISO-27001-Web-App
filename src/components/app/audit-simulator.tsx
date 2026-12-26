"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, FileSearch, Scale } from "lucide-react";
import { toast } from "sonner";
import { auditExercises, findingExamples, type FindingSeverity } from "@/lib/course-data";
import { readSimulationStore, writeSimulationStore } from "@/lib/learning-insights";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";

const severityOptions: { value: FindingSeverity; label: string }[] = [
  { value: "major", label: "Major NC" },
  { value: "minor", label: "Minor NC" },
  { value: "observation", label: "Observation" },
];

const clauseOptions = ["4", "5", "6", "7", "8", "9", "10"] as const;

const exerciseMeta: Record<
  string,
  {
    clause: (typeof clauseOptions)[number];
    followUpQuestion: string;
  }
> = {
  "audit-1": {
    clause: "8",
    followUpQuestion:
      "Show me one real incident from the last quarter and walk me through the defined escalation path versus what actually happened.",
  },
  "audit-2": {
    clause: "8",
    followUpQuestion:
      "How do you detect a missed access review before an auditor samples it?",
  },
  "audit-3": {
    clause: "9",
    followUpQuestion:
      "How does management turn those trend observations into decisions or corrective actions?",
  },
};

type AuditMode = "internal" | "external";
type AuditAnswers = Record<
  string,
  {
    severity?: FindingSeverity;
    clause?: string;
  }
>;

export function AuditSimulator() {
  const [mode, setMode] = useState<AuditMode>("internal");
  const [answers, setAnswers] = useState<AuditAnswers>(() => {
    const store = readSimulationStore();
    const bucket = store.audit_lab as { answers?: AuditAnswers } | undefined;

    return bucket?.answers ?? {};
  });
  const [submitted, setSubmitted] = useState(() => {
    const store = readSimulationStore();
    const bucket = store.audit_lab as { submitted?: boolean } | undefined;

    return bucket?.submitted ?? false;
  });
  const [isPending, startTransition] = useTransition();

  const score = auditExercises.reduce((total, exercise) => {
    const current = answers[exercise.id];
    const clauseCorrect = current?.clause === exerciseMeta[exercise.id]?.clause;
    const severityCorrect = current?.severity === exercise.correctSeverity;

    return total + Number(Boolean(clauseCorrect)) + Number(Boolean(severityCorrect));
  }, 0);

  async function persist() {
    const nextState = {
      ...readSimulationStore(),
      audit_lab: {
        answers,
        submitted: true,
        mode,
        score,
        maxScore: auditExercises.length * 2,
      },
    };

    writeSimulationStore(nextState);

    await fetch(withBasePath("/api/simulations"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        simulationType: "audit_lab",
        simulationKey: mode,
        payload: {
          answers,
          score,
          maxScore: auditExercises.length * 2,
        },
      }),
    }).catch(() => undefined);
  }

  function handleSubmit() {
    const isComplete = auditExercises.every(
      (exercise) => answers[exercise.id]?.severity && answers[exercise.id]?.clause,
    );

    if (!isComplete) {
      toast.error("Complete the severity and clause answers for every case.");
      return;
    }

    setSubmitted(true);

    startTransition(() => {
      void persist();
    });

    toast.success("Audit lab progress saved.");
  }

  return (
    <section className="space-y-6">
      <div className="rounded-md border border-border bg-card p-5 shadow-none">
        <div className="flex flex-wrap gap-2">
          {(["internal", "external"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={cn(
                "rounded-md border px-4 py-2 text-sm transition",
                mode === value
                  ? "border-primary bg-[#303449] text-white"
                  : "border-border bg-muted text-[#c1c3ca] hover:border-border hover:bg-card",
              )}
              onClick={() => setMode(value)}
            >
              {value === "internal" ? "Internal Audit" : "External Audit"}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <ModeCard
            title={mode === "internal" ? "Purpose of internal audit" : "Certification mindset"}
            body={
              mode === "internal"
                ? "Plan sampling, challenge the operating reality, interview process owners, and surface improvement opportunities before certification pressure does it for you."
                : "Verify scope, review sampled evidence, validate control implementation, and classify gaps proportionally against the certifiable ISMS requirements."
            }
          />
          <ModeCard
            title={mode === "internal" ? "What to focus on" : "What auditors test"}
            body={
              mode === "internal"
                ? "Process consistency, root causes, weak ownership, and whether the evidence trail is usable for management improvement."
                : "Scope credibility, document review, evidence reliability, management review quality, and whether controls are operating as claimed."
            }
          />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="space-y-4 rounded-md border border-border bg-card p-6 shadow-none">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                Audit exercises
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-foreground">
                Evidence, clause impact, and finding classification
              </h3>
            </div>
            <Scale className="size-5 text-[#bfc9fa]" />
          </div>

          {auditExercises.map((exercise, index) => {
            const answer = answers[exercise.id];
            const clauseCorrect = submitted
              ? answer?.clause === exerciseMeta[exercise.id]?.clause
              : false;
            const severityCorrect = submitted
              ? answer?.severity === exercise.correctSeverity
              : false;

            return (
              <article
                key={exercise.id}
                className="rounded-md border border-border bg-muted p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="rounded-md border-border bg-card">
                    Case {index + 1}
                  </Badge>
                  <Badge variant="outline" className="rounded-md border-border bg-card">
                    Mode {mode}
                  </Badge>
                </div>
                <div className="mt-4">
                  <BilingualCopy
                    value={exercise.title}
                    compact
                    containerClassName="border-0 bg-transparent p-0 shadow-none"
                  />
                </div>
                <div className="mt-4">
                  <BilingualCopy value={exercise.context} />
                </div>

                <div className="mt-4 rounded-md border border-border bg-card p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    What evidence would you ask for?
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-[#c1c3ca]">
                    {exercise.evidence.map((item) => (
                      <li key={item.en}>
                        <span className="font-medium text-foreground">{item.en}</span>
                        <span className="text-muted-foreground"> / {item.fr}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Which clause is affected?
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {clauseOptions.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={cn(
                          "rounded-md border px-3 py-2 text-sm transition",
                          answer?.clause === option
                            ? "border-[#6675a9] bg-[#252c44] text-[#bfc9fa]"
                            : "border-border bg-card text-[#c1c3ca] hover:border-border hover:bg-muted",
                        )}
                        onClick={() =>
                          setAnswers((current) => ({
                            ...current,
                            [exercise.id]: {
                              ...current[exercise.id],
                              clause: option,
                            },
                          }))
                        }
                      >
                        Clause {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Is this major, minor, or an observation?
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {severityOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={cn(
                          "rounded-md border px-3 py-2 text-sm transition",
                          answer?.severity === option.value
                            ? "border-primary bg-[#303449] text-white"
                            : "border-border bg-card text-[#c1c3ca] hover:border-border hover:bg-muted",
                        )}
                        onClick={() =>
                          setAnswers((current) => ({
                            ...current,
                            [exercise.id]: {
                              ...current[exercise.id],
                              severity: option.value,
                            },
                          }))
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {submitted ? (
                  <div className="mt-5 space-y-3">
                    <div
                      className={cn(
                        "rounded-md border p-4",
                        clauseCorrect && severityCorrect
                          ? "border-[#547c65] bg-[#203329]"
                          : "border-[#8a7546] bg-[#322b20]",
                      )}
                    >
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <CheckCircle2 className="size-4" />
                        {clauseCorrect && severityCorrect
                          ? "Reasoning aligned"
                          : `Expected clause ${exerciseMeta[exercise.id]?.clause}, severity ${exercise.correctSeverity}`}
                      </div>
                      <BilingualCopy
                        value={exercise.rationale}
                        compact
                        containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
                      />
                    </div>
                    <div className="rounded-md border border-border bg-card p-4 text-sm text-[#c1c3ca]">
                      <div className="font-medium text-foreground">
                        What follow-up question would an auditor ask?
                      </div>
                      <p className="mt-2 leading-6 text-[#c1c3ca]">
                        {exerciseMeta[exercise.id]?.followUpQuestion}
                      </p>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" disabled={isPending} className="rounded-md" onClick={handleSubmit}>
              Submit audit review
            </Button>
            {submitted ? (
              <p className="text-sm text-[#c1c3ca]">
                Score {score}/{auditExercises.length * 2}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 rounded-md border border-border bg-card p-6 shadow-none">
          <div className="flex items-center gap-3">
            <FileSearch className="size-5 text-[#c1c3ca]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                Severity guide
              </p>
              <h3 className="mt-2 text-xl font-semibold text-foreground">
                What auditors typically mean
              </h3>
            </div>
          </div>
          <div className="rounded-md border border-[#9a6865] bg-[#362628] p-4">
            <div className="text-sm font-semibold uppercase tracking-normal text-[#efb3ad]">
              Major nonconformity
            </div>
            <BilingualCopy
              value={findingExamples.major}
              compact
              containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
            />
          </div>
          <div className="rounded-md border border-[#8a7546] bg-[#322b20] p-4">
            <div className="text-sm font-semibold uppercase tracking-normal text-[#e4d3ae]">
              Minor nonconformity
            </div>
            <BilingualCopy
              value={findingExamples.minor}
              compact
              containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
            />
          </div>
          <div className="rounded-md border border-[#6675a9] bg-[#252c44] p-4">
            <div className="text-sm font-semibold uppercase tracking-normal text-[#bfc9fa]">
              Observation
            </div>
            <BilingualCopy
              value={findingExamples.observation}
              compact
              containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function ModeCard({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-md border border-border bg-muted p-4">
      <div className="text-sm font-semibold text-foreground">{title}</div>
      <div className="mt-2 text-sm leading-6 text-[#c1c3ca]">{body}</div>
    </div>
  );
}
