import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  nonconformityCaseStudies,
  organizationalCaseStudies,
  practicalLearningCards,
} from "@/lib/practical-learning-data";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { WorkplacePhrasingPanel } from "@/components/app/workplace-phrasing-panel";

const secondaryLinkClass =
  "inline-flex h-10 items-center justify-center rounded-md border border-border bg-card px-5 text-sm font-medium text-[#c1c3ca] transition hover:bg-card";

export const metadata = publicPageMetadata("/case-studies");

export default function CaseStudiesPage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Case studies</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Realistic organizations, realistic audit patterns, and realistic implementation tradeoffs
        </h1>
        <BilingualCopy
          value={{
            en: "These case studies explain ISO 27001 in business terms. They show why organizations pursue it, how the ISMS changes daily decisions, and where evidence and audit readiness usually become difficult.",
            fr: "Ces études de cas expliquent l'ISO 27001 en termes métier. Elles montrent pourquoi les organisations la poursuivent, comment le SMSI change les décisions quotidiennes et où la preuve et la préparation d'audit deviennent généralement difficiles.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {practicalLearningCards.map((card) => (
          <article
            key={card.title.en}
            className="rounded-md border border-border bg-card p-5 shadow-none"
          >
            <div className="text-sm font-semibold text-foreground">{card.title.en}</div>
            <div className="text-sm text-muted-foreground">{card.title.fr}</div>
            <BilingualCopy
              value={card.body}
              compact
              containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
            />
          </article>
        ))}
      </section>

      <section className="mt-10 space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
            Organizational scenarios
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-foreground">
            Why real organizations pursue ISO 27001 and what their ISMS must solve
          </h2>
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          {organizationalCaseStudies.map((study) => (
            <article
              key={study.id}
              className="rounded-md border border-border bg-card p-6 shadow-none"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-md bg-[#303449] text-white">{study.company}</Badge>
                <Badge variant="outline" className="rounded-md border-border bg-muted">
                  {study.sector.en}
                </Badge>
                <Badge variant="outline" className="rounded-md border-border bg-muted">
                  {study.location.en}
                </Badge>
              </div>
              <div className="mt-4 text-2xl font-semibold text-foreground">{study.title.en}</div>
              <div className="text-sm text-muted-foreground">{study.title.fr}</div>

              <div className="mt-5 grid gap-4">
                <BilingualCopy value={study.driver} />
                <BilingualCopy value={study.whyIso27001} />
                <BilingualCopy value={study.ismsInBusinessTerms} />
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <article className="rounded-md border border-border bg-muted p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Scope focus
                  </div>
                  <BilingualCopy
                    value={study.scopeFocus}
                    compact
                    containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
                  />
                </article>
                <article className="rounded-md border border-border bg-muted p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Key risks
                  </div>
                  <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
                    {study.keyRisks.map((item) => (
                      <li key={item.en}>
                        <span className="font-medium text-foreground">{item.en}</span>
                        <span className="text-muted-foreground"> / {item.fr}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <article className="rounded-md border border-border bg-card p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Evidence priorities
                  </div>
                  <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
                    {study.evidencePriorities.map((item) => (
                      <li key={item.en}>
                        <span className="font-medium text-foreground">{item.en}</span>
                        <span className="text-muted-foreground"> / {item.fr}</span>
                      </li>
                    ))}
                  </ul>
                </article>
                <article className="rounded-md border border-border bg-card p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Likely pitfalls
                  </div>
                  <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
                    {study.likelyPitfalls.map((item) => (
                      <li key={item.en}>
                        <span className="font-medium text-foreground">{item.en}</span>
                        <span className="text-muted-foreground"> / {item.fr}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <WorkplacePhrasingPanel
          title="Bilingual workplace language"
          description="Phrasing that helps France-based learners explain ISO 27001, evidence, and findings naturally in English and French."
          ids={[
            "why-iso27001",
            "scope-boundary",
            "process-not-evidenced",
            "risk-not-traceable",
          ]}
        />
      </section>

      <section className="mt-10 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Findings preview
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-foreground">
              The nonconformity lab goes deeper into twenty realistic findings
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/practice/nonconformity-lab" className={secondaryLinkClass}>
              Open the nonconformity lab
              <ArrowRight className="ml-2 size-4" />
            </Link>
            <Link href="/implementation-journey" className={secondaryLinkClass}>
              Open the implementation journey
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          {nonconformityCaseStudies.slice(0, 6).map((item) => (
            <article
              key={item.id}
              className="rounded-md border border-border bg-card p-5 shadow-none"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-md bg-[#303449] text-white">{item.classification}</Badge>
                {item.relatedClauses.slice(0, 1).map((clause) => (
                  <Badge
                    key={clause}
                    variant="outline"
                    className="rounded-md border-border bg-muted"
                  >
                    Clause {clause}
                  </Badge>
                ))}
              </div>
              <div className="mt-4 text-lg font-semibold text-foreground">{item.title.en}</div>
              <div className="text-sm text-muted-foreground">{item.title.fr}</div>
              <BilingualCopy
                value={item.scenario}
                compact
                containerClassName="mt-4 rounded-md border border-border bg-muted p-4"
              />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
