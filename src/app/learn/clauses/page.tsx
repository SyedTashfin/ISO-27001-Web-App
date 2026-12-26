import { publicPageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { ClauseExplorer } from "@/components/app/clause-explorer";

export const metadata = publicPageMetadata("/learn/clauses");

export default function ClauseExplorerPage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Clause explorer</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Explore clauses 4 to 10 with business meaning, evidence, and example nonconformities
        </h1>
        <BilingualCopy
          value={{
            en: "Each clause page explains the simple meaning, formal meaning, business impact, expected evidence, common mistakes, and linked controls that frequently appear around that clause.",
            fr: "Chaque page de clause explique le sens simple, le sens formel, l'impact métier, les preuves attendues, les erreurs fréquentes et les mesures liées qui apparaissent souvent autour de cette clause.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10">
        <ClauseExplorer />
      </section>
    </main>
  );
}
