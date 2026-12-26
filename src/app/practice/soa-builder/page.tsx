import { publicPageMetadata } from "@/lib/seo";
import { LocalPractice } from "@/components/app/local-practice";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { SoaBuilderStudio } from "@/components/app/soa-builder-studio";

type SoaBuilderPageProps = {
  searchParams: Promise<{
    scenario?: string;
  }>;
};

export const metadata = publicPageMetadata("/practice/soa-builder");

export default async function SoaBuilderPage({ searchParams }: SoaBuilderPageProps) {
  const { scenario } = await searchParams;

  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Statement of Applicability</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Build a realistic SoA with traceable applicability, implementation rationale, and evidence expectations
        </h1>
        <BilingualCopy
          value={{
            en: "This builder now teaches what the SoA is, why auditors care, how applicability links to treatment decisions, what weak rationale looks like, and what evidence a stronger SoA position should point to.",
            fr: "Ce générateur enseigne désormais ce qu'est la SoA, pourquoi les auditeurs y tiennent, comment l'applicabilité se relie aux décisions de traitement, à quoi ressemble une justification faible et vers quelle preuve une position SoA plus solide devrait pointer.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10">
        <LocalPractice><SoaBuilderStudio initialScenarioId={scenario} /></LocalPractice>
      </section>
    </main>
  );
}
