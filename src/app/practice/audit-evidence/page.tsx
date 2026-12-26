import { publicPageMetadata } from "@/lib/seo";
import { LocalPractice } from "@/components/app/local-practice";
import { evidenceCategoryGuides } from "@/lib/practical-learning-data";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { AuditEvidencePractice } from "@/components/app/audit-evidence-practice";

export const metadata = publicPageMetadata("/practice/audit-evidence");

export default function AuditEvidencePracticePage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Audit evidence practice</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Learn how auditors think about evidence quality, sampling, and systemic weakness
        </h1>
        <BilingualCopy
          value={{
            en: "This route teaches evidence-centered audit reasoning: what to ask for next, how to judge whether the evidence is strong enough, and how to decide whether a sample suggests an isolated miss or a broader system issue.",
            fr: "Cette route enseigne un raisonnement d'audit centré sur la preuve : quoi demander ensuite, comment juger si la preuve est assez solide et comment décider si un échantillon suggère un écart isolé ou un sujet plus large de système.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {evidenceCategoryGuides.map((guide) => (
          <article
            key={guide.category}
            className="rounded-md border border-border bg-card p-5 shadow-none"
          >
            <div className="text-sm font-semibold uppercase tracking-normal text-muted-foreground">
              {guide.title.en}
            </div>
            <BilingualCopy
              value={guide.description}
              compact
              containerClassName="mt-4 rounded-md border border-border bg-muted p-4"
            />
            <div className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
              <div>
                <span className="font-semibold text-foreground">Strong signal:</span>{" "}
                {guide.strongSignal.en}
              </div>
              <div>
                <span className="font-semibold text-foreground">Weak signal:</span>{" "}
                {guide.weakSignal.en}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10">
        <LocalPractice><AuditEvidencePractice /></LocalPractice>
      </section>
    </main>
  );
}
