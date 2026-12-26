import {
  getWorkplacePhrasesByIds,
  workplacePhraseEntries,
  type WorkplacePhraseEntry,
} from "@/lib/practical-learning-data";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";

type WorkplacePhrasingPanelProps = {
  title?: string;
  description?: string;
  ids?: string[];
  category?: WorkplacePhraseEntry["category"];
  limit?: number;
};

export function WorkplacePhrasingPanel({
  title = "Workplace phrasing",
  description = "Use this language in meetings, audits, and project discussions.",
  ids,
  category,
  limit,
}: WorkplacePhrasingPanelProps) {
  let phrases = ids?.length ? getWorkplacePhrasesByIds(ids) : workplacePhraseEntries;

  if (category) {
    phrases = phrases.filter((entry) => entry.category === category);
  }

  if (limit) {
    phrases = phrases.slice(0, limit);
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
          {title}
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#c1c3ca]">{description}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {phrases.map((phrase) => (
          <article
            key={phrase.id}
            className="rounded-md border border-border bg-card p-5 shadow-none"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-sm font-semibold uppercase tracking-normal text-muted-foreground">
                {phrase.situation.en}
              </div>
              <Badge variant="outline" className="rounded-md border-border bg-muted">
                {phrase.category}
              </Badge>
            </div>
            <div className="mt-4 rounded-md border border-[#6675a9] bg-[#252c44] p-4">
              <div className="text-xs font-semibold uppercase tracking-normal text-[#bfc9fa]">
                English
              </div>
              <p className="mt-2 text-sm leading-6 text-foreground">{phrase.english}</p>
            </div>
            <div className="mt-4 rounded-md border border-[#547c65] bg-[#203329] p-4">
              <div className="text-xs font-semibold uppercase tracking-normal text-[#a4d5ba]">
                Français
              </div>
              <p className="mt-2 text-sm leading-6 text-foreground">{phrase.french}</p>
            </div>
            <BilingualCopy
              value={phrase.note}
              compact
              containerClassName="mt-4 rounded-md border border-border bg-muted p-4"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
