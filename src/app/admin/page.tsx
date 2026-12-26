import { nonIndexableMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { ContentStudio } from "@/components/app/content-studio";

export const dynamic = "force-dynamic";

export const metadata = nonIndexableMetadata("Content studio");

export default function AdminPage() {
  if (process.env.ENABLE_CONTENT_STUDIO !== "true") {
    notFound();
  }

  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Admin / Content Studio</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Edit bilingual lessons, glossary terms, practice prompts, scenarios, and finding cases
        </h1>
        <BilingualCopy
          value={{
            en: "This is a basic internal content surface for future scaling. It is intentionally lightweight, but already structured around bilingual field editing and draft persistence.",
            fr: "Il s'agit d'une surface interne de contenu basique pour une montée en échelle future. Elle est volontairement légère, mais déjà structurée autour de l'édition bilingue et de la persistance de brouillons.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10">
        <ContentStudio />
      </section>
    </main>
  );
}
