import { publicPageMetadata } from "@/lib/seo";
import { LocalPractice } from "@/components/app/local-practice";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { NonconformityLab } from "@/components/app/nonconformity-lab";

export const metadata = publicPageMetadata("/practice/nonconformity-lab");

export default function PracticeNonconformityLabPage() {
  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Nonconformity lab</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Classify twenty realistic ISO 27001 findings and judge the strength of the sampled evidence
        </h1>
        <BilingualCopy
          value={{
            en: "Use this dedicated lab to decide whether a gap is major, minor, or an observation, then review whether the evidence is sufficient, what makes the issue systemic, and what a stronger corrective response would look like.",
            fr: "Utilisez ce laboratoire dédié pour décider si un écart est majeur, mineur ou une observation, puis revoir si la preuve est suffisante, ce qui rend le sujet systémique et à quoi ressemblerait une réponse corrective plus solide.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10">
        <LocalPractice><NonconformityLab /></LocalPractice>
      </section>
    </main>
  );
}
