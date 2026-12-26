import { publicPageMetadata } from "@/lib/seo";
import { LocalPractice } from "@/components/app/local-practice";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { ImplementationJourney } from "@/components/app/implementation-journey";

export const metadata = publicPageMetadata("/implementation-journey");

export default function ImplementationJourneyPage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Implementation journey</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Walk the end-to-end ISO 27001 journey from context and scope to audit readiness and
          improvement
        </h1>
        <BilingualCopy
          value={{
            en: "This journey is built as a realistic organizational flow rather than a checklist of pages. It shows how context, scope, leadership, risk, SoA, evidence, internal audit, management review, certification, and improvement connect in practice.",
            fr: "Ce parcours est construit comme un flux organisationnel réaliste plutôt que comme une checklist de pages. Il montre comment le contexte, le périmètre, la direction, le risque, la SoA, la preuve, l'audit interne, la revue de direction, la certification et l'amélioration se relient dans la pratique.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10">
        <LocalPractice><ImplementationJourney /></LocalPractice>
      </section>
    </main>
  );
}
