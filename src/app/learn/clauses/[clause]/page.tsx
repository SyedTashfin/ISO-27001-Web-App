import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { nonIndexableMetadata, publicPageMetadata } from "@/lib/seo";
import { clauseExplorerEntries } from "@/lib/platform-data";
import { getClausePracticeLens } from "@/lib/practical-learning-data";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";

type ClausePageProps = {
  params: Promise<{
    clause: string;
  }>;
};

export function generateStaticParams() {
  return clauseExplorerEntries.map((entry) => ({
    clause: entry.clause,
  }));
}

export async function generateMetadata({ params }: ClausePageProps): Promise<Metadata> {
  const { clause } = await params;
  const entry = clauseExplorerEntries.find((item) => item.clause === clause);

  return entry ? publicPageMetadata(`/learn/clauses/${entry.clause}`) : nonIndexableMetadata("Clause not found");
}

export default async function ClausePage({ params }: ClausePageProps) {
  const { clause } = await params;
  const entry = clauseExplorerEntries.find((item) => item.clause === clause);
  const practiceLens = entry ? getClausePracticeLens(entry.clause) : undefined;

  if (!entry) {
    notFound();
  }

  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="rounded-md bg-[#303449] text-white">Clause {entry.clause}</Badge>
          <Badge variant="outline" className="rounded-md border-border bg-muted">
            {entry.title.en}
          </Badge>
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          {entry.title.en}
        </h1>
        <p className="mt-3 text-xl text-muted-foreground">{entry.title.fr}</p>
        <BilingualCopy value={entry.professional} containerClassName="mt-6" />
      </section>

      <section className="mt-10 grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="space-y-5">
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Simple explanation
            </p>
            <BilingualCopy value={entry.simple} containerClassName="mt-4" />
          </article>
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              What it means in business
            </p>
            <BilingualCopy value={entry.businessMeaning} containerClassName="mt-4" />
          </article>
          {practiceLens ? (
            <>
              <article className="rounded-md border border-border bg-card p-6 shadow-none">
                <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                  Realistic example
                </p>
                <BilingualCopy value={practiceLens.realisticExample} containerClassName="mt-4" />
              </article>
              <article className="rounded-md border border-border bg-card p-6 shadow-none">
                <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                  Quick practice
                </p>
                <BilingualCopy value={practiceLens.quickPractice} containerClassName="mt-4" />
              </article>
            </>
          ) : null}
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Example nonconformities
            </p>
            <div className="mt-4 space-y-3">
              {entry.exampleNonconformities.map((item) => (
                <div key={item.detail.en} className="rounded-md border border-border bg-muted p-4">
                  <Badge className="rounded-md bg-[#303449] text-white">{item.severity}</Badge>
                  <BilingualCopy
                    value={item.detail}
                    compact
                    containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
                  />
                </div>
              ))}
            </div>
          </article>
        </div>

        <aside className="space-y-5">
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Evidence auditors may expect
            </p>
            <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
              {entry.auditorEvidence.map((item) => (
                <li key={item.en}>
                  <span className="font-medium text-foreground">{item.en}</span>
                  <span className="text-muted-foreground"> / {item.fr}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Common mistakes
            </p>
            <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
              {entry.commonMistakes.map((item) => (
                <li key={item.en}>
                  <span className="font-medium text-foreground">{item.en}</span>
                  <span className="text-muted-foreground"> / {item.fr}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              English and French terminology
            </p>
            <div className="mt-4 space-y-3">
              {entry.terminology.map((term) => (
                <div key={term.term.en} className="rounded-md border border-border bg-muted p-4">
                  <div className="font-medium text-foreground">{term.term.en}</div>
                  <div className="text-sm text-muted-foreground">{term.term.fr}</div>
                  <BilingualCopy
                    value={term.explanation}
                    compact
                    containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
                  />
                </div>
              ))}
            </div>
          </article>
          {practiceLens ? (
            <article className="rounded-md border border-border bg-card p-6 shadow-none">
              <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
                Auditor mindset
              </p>
              <BilingualCopy value={practiceLens.auditorMindset} containerClassName="mt-4" />
            </article>
          ) : null}
        </aside>
      </section>
    </main>
  );
}
