import { publicPageMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { ControlExplorer } from "@/components/app/control-explorer";
import { controlCategoryOverview } from "@/lib/platform-data";
import { annexAPracticalCards } from "@/lib/practical-learning-data";

type ControlLibraryPageProps = {
  searchParams: Promise<{
    control?: string;
  }>;
};

export const metadata = publicPageMetadata("/control-library");

export default async function ControlLibraryPage({ searchParams }: ControlLibraryPageProps) {
  const { control } = await searchParams;

  return (
    <main className="lab-page">
      <section className="rounded-md border border-border bg-card p-6 shadow-none md:p-8">
        <Badge className="rounded-md bg-[#303449] text-white">Control library</Badge>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Explore all 93 Annex A controls with business meaning and audit relevance
        </h1>
        <BilingualCopy
          value={{
            en: "The control library is designed for risk-based learning. Filter by category, business theme, control type, or keyword, then review how each control connects to risks, evidence, and SoA logic.",
            fr: "La bibliothèque des mesures est conçue pour un apprentissage fondé sur le risque. Filtrez par catégorie, thème métier, type de mesure ou mot-clé, puis voyez comment chaque mesure se relie aux risques, à la preuve et à la logique de SoA.",
          }}
          containerClassName="mt-6"
        />
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {annexAPracticalCards.map((card) => (
          <article
            key={card.title.en}
            className="rounded-md border border-border bg-card p-5 shadow-none"
          >
            <div className="text-sm font-semibold text-foreground">{card.title.en}</div>
            <div className="text-sm text-muted-foreground">{card.title.fr}</div>
            <BilingualCopy
              value={card.body}
              compact
              containerClassName="mt-4 rounded-md border border-border bg-muted p-4"
            />
          </article>
        ))}
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {controlCategoryOverview.map((summary) => (
          <article
            key={summary.category}
            className="rounded-md border border-border bg-card p-5 shadow-none"
          >
            <div className="text-sm font-semibold uppercase tracking-normal text-muted-foreground">
              {summary.category}
            </div>
            <div className="mt-2 text-4xl font-semibold text-foreground">{summary.count}</div>
            <BilingualCopy
              value={summary.businessLens}
              compact
              containerClassName="mt-4 rounded-md border border-border bg-muted p-4"
            />
          </article>
        ))}
      </section>

      <section className="mt-10">
        <ControlExplorer initialControlCode={control} />
      </section>
    </main>
  );
}
