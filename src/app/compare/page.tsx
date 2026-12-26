import { publicPageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { compareFrameworks } from "@/lib/platform-data";

export const metadata = publicPageMetadata("/compare");

export default function ComparePage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Compare</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Compare ISO 27001 with ISO 27002, ISO 19011, SOC 2, GDPR, and HIPAA
        </h1>
        <BilingualCopy
          value={{
            en: "This compare section is designed to reduce common confusion. It separates laws from standards, certification from attestation, and implementation guidance from audit guidance.",
            fr: "Cette section comparatif est conçue pour réduire les confusions fréquentes. Elle sépare les lois des normes, la certification de l'attestation et le guide de mise en oeuvre du guide d'audit.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10 space-y-4">
        {compareFrameworks.map((framework) => (
          <article
            key={framework.id}
            className="rounded-md border border-border bg-card p-6 shadow-none"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="rounded-md bg-[#303449] text-white">{framework.name}</Badge>
              <Badge variant="outline" className="rounded-md border-border bg-muted">
                {framework.title.en}
              </Badge>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
              <CompareCell title="Type" value={framework.type} />
              <CompareCell title="Purpose" value={framework.purpose} />
              <CompareCell title="Who uses it" value={framework.whoUsesIt} />
              <CompareCell title="Law / standard / attestation" value={framework.legalStatus} />
            </div>
            <div className="mt-4 rounded-md border border-border bg-muted p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Relevance to businesses
              </div>
              <BilingualCopy
                value={framework.businessRelevance}
                compact
                containerClassName="mt-3 border-0 bg-transparent p-0 shadow-none"
              />
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

function CompareCell({
  title,
  value,
}: {
  title: string;
  value: {
    en: string;
    fr: string;
  };
}) {
  return (
    <div className="rounded-md border border-border bg-muted p-4">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</div>
      <div className="mt-3 font-medium text-foreground">{value.en}</div>
      <div className="text-sm text-muted-foreground">{value.fr}</div>
    </div>
  );
}
