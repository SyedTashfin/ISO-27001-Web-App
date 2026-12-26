import { publicPageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { GlossaryExplorer } from "@/components/app/glossary-explorer";
import { WorkplacePhrasingPanel } from "@/components/app/workplace-phrasing-panel";

export const metadata = publicPageMetadata("/glossary");

export default function GlossaryPage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Bilingual glossary</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Learn the vocabulary and phrasing people actually use in work
        </h1>
        <BilingualCopy
          value={{
            en: "This glossary is designed for practical use in France. It does not stop at literal translation. It shows how ISO 27001 concepts are explained naturally in English and French during projects, audits, and meetings.",
            fr: "Ce glossaire est conçu pour un usage pratique en France. Il ne s'arrête pas à la traduction littérale. Il montre comment les concepts ISO 27001 s'expliquent naturellement en anglais et en français pendant les projets, les audits et les réunions.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10">
        <WorkplacePhrasingPanel
          title="Workplace phrasing library"
          description="Phrasing that learners in France can reuse in audits, project meetings, close-out discussions, and certification-readiness workshops."
        />
      </section>

      <section className="mt-10">
        <GlossaryExplorer />
      </section>
    </main>
  );
}
