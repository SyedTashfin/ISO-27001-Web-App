"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, FileSearch, Link2 } from "lucide-react";
import { clauseExplorerEntries } from "@/lib/platform-data";
import { getClausePracticeLens } from "@/lib/practical-learning-data";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { cn } from "@/lib/utils";

export function ClauseExplorer({ initialClause = "4" }: { initialClause?: string }) {
  const [selectedClause, setSelectedClause] = useState(initialClause);

  const activeClause = useMemo(
    () =>
      clauseExplorerEntries.find((entry) => entry.clause === selectedClause) ??
      clauseExplorerEntries[0],
    [selectedClause],
  );
  const practiceLens = getClausePracticeLens(activeClause.clause);

  return (
    <section className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
      <div className="space-y-4 rounded-md border border-border bg-card p-5 shadow-none">
        <div>
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
            Clause explorer
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-foreground">
            Clauses 4 to 10, one by one
          </h3>
        </div>
        <div className="space-y-2.5">
          {clauseExplorerEntries.map((entry) => (
            <button
              key={entry.clause}
              type="button"
              onClick={() => setSelectedClause(entry.clause)}
              className={cn(
                "w-full rounded-md border p-4 text-left transition",
                entry.clause === activeClause.clause
                  ? "border-primary bg-[#303449] text-white"
                  : "border-border bg-muted hover:border-border hover:bg-card",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-md",
                    entry.clause === activeClause.clause
                      ? "border-border bg-card text-white"
                      : "border-border bg-card text-[#c1c3ca]",
                  )}
                >
                  Clause {entry.clause}
                </Badge>
                <ArrowRight className="size-4 opacity-60" />
              </div>
              <div className="mt-3 text-base font-semibold">{entry.title.en}</div>
              <div className="text-sm opacity-80">{entry.title.fr}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 rounded-md border border-border bg-card p-6 shadow-none">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="rounded-md bg-[#303449] text-white">Clause {activeClause.clause}</Badge>
          <Badge variant="outline" className="rounded-md border-border bg-muted">
            {activeClause.title.en}
          </Badge>
        </div>

        <div>
          <h3 className="text-3xl font-semibold text-foreground">{activeClause.title.en}</h3>
          <p className="mt-2 text-lg text-muted-foreground">{activeClause.title.fr}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-md border border-border bg-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Simple explanation
            </p>
            <BilingualCopy
              value={activeClause.simple}
              containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
            />
          </article>
          <article className="rounded-md border border-border bg-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Professional explanation
            </p>
            <BilingualCopy
              value={activeClause.professional}
              containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
            />
          </article>
        </div>

        <article className="rounded-md border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            <BadgeCheck className="size-3.5 text-[#bfc9fa]" />
            What it means in business
          </div>
          <BilingualCopy
            value={activeClause.businessMeaning}
            containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
          />
        </article>

        {practiceLens ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-md border border-border bg-card p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Realistic example
              </div>
              <BilingualCopy
                value={practiceLens.realisticExample}
                containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
              />
            </article>
            <article className="rounded-md border border-border bg-card p-5">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Quick practice
              </div>
              <BilingualCopy
                value={practiceLens.quickPractice}
                containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
              />
            </article>
          </div>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-md border border-border bg-muted p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <FileSearch className="size-3.5 text-[#c1c3ca]" />
              Evidence auditors may expect
            </div>
            <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
              {activeClause.auditorEvidence.map((item) => (
                <li key={item.en}>
                  <span className="font-medium text-foreground">{item.en}</span>
                  <span className="text-muted-foreground"> / {item.fr}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-md border border-border bg-muted p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <BadgeCheck className="size-3.5 text-[#e4d3ae]" />
              Common mistakes
            </div>
            <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
              {activeClause.commonMistakes.map((item) => (
                <li key={item.en}>
                  <span className="font-medium text-foreground">{item.en}</span>
                  <span className="text-muted-foreground"> / {item.fr}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <article className="rounded-md border border-border bg-card p-5">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Example nonconformities
          </div>
          <div className="mt-4 space-y-3">
            {activeClause.exampleNonconformities.map((item) => (
              <div key={item.detail.en} className="rounded-md border border-border bg-muted p-4">
                <div className="flex items-center gap-2">
                  <Badge className="rounded-md bg-[#303449] text-white">{item.severity}</Badge>
                </div>
                <BilingualCopy
                  value={item.detail}
                  compact
                  containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
                />
              </div>
            ))}
          </div>
        </article>

        <div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
          <article className="rounded-md border border-border bg-muted p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <Link2 className="size-3.5 text-[#bfc9fa]" />
              Linked controls
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {activeClause.linkedControls.map((control) => (
                <Link
                  key={control}
                  href={`/control-library?control=${control}`}
                  className="rounded-md border border-border bg-card px-3 py-2 text-sm text-[#c1c3ca] transition hover:border-border hover:bg-muted"
                >
                  {control}
                </Link>
              ))}
            </div>
          </article>
          <article className="rounded-md border border-border bg-muted p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Terminology panel
            </div>
            <div className="mt-4 space-y-3">
              {activeClause.terminology.map((entry) => (
                <div key={entry.term.en} className="rounded-md border border-border bg-card p-3">
                  <div className="font-medium text-foreground">{entry.term.en}</div>
                  <div className="text-sm text-muted-foreground">{entry.term.fr}</div>
                  <BilingualCopy
                    value={entry.explanation}
                    compact
                    containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
                  />
                </div>
              ))}
            </div>
          </article>
        </div>

        {practiceLens ? (
          <article className="rounded-md border border-border bg-muted p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Auditor mindset
            </div>
            <BilingualCopy
              value={practiceLens.auditorMindset}
              containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
            />
          </article>
        ) : null}
      </div>
    </section>
  );
}
