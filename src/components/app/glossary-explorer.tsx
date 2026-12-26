"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { Search, Volume2 } from "lucide-react";
import { glossaryEntries } from "@/lib/platform-data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";

export function GlossaryExplorer() {
  const [query, setQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState("All topics");
  const deferredQuery = useDeferredValue(query);
  const topics = useMemo(
    () => ["All topics", ...new Set(glossaryEntries.map((entry) => entry.topic.en))],
    [],
  );

  const filteredTerms = useMemo(() => {
    return glossaryEntries.filter((term) => {
      const matchesTopic = topicFilter === "All topics" || term.topic.en === topicFilter;
      const target =
        `${term.term.en} ${term.term.fr} ${term.plainExplanation.en} ${term.professionalExplanation.en} ${term.exampleInContext.en}`.toLowerCase();
      const matchesQuery = deferredQuery ? target.includes(deferredQuery.toLowerCase()) : true;

      return matchesTopic && matchesQuery;
    });
  }, [deferredQuery, topicFilter]);

  return (
    <section className="space-y-6">
      <div className="rounded-md border border-border bg-card p-5 shadow-none">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-[#303449] text-white">
            <Search className="size-4" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Search the glossary
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-foreground">
              Browse plain and professional definitions
            </h3>
          </div>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_16rem]">
          <Input
            value={query}
            placeholder="Search ISMS, SoA, management review, nonconformity..."
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            className="h-11 w-full rounded-md border border-border bg-card px-3 text-sm text-[#c1c3ca] outline-none transition focus:border-border"
            value={topicFilter}
            onChange={(event) => setTopicFilter(event.target.value)}
          >
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {filteredTerms.map((term) => (
          <article
            key={term.slug}
            className="rounded-md border border-border bg-card p-5 shadow-none"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <div className="text-2xl font-semibold text-foreground">{term.term.en}</div>
                <div className="text-base text-muted-foreground">{term.term.fr}</div>
              </div>
              <Badge variant="outline" className="rounded-md border-border bg-muted">
                {term.topic.en}
              </Badge>
            </div>

            <div className="mt-4 grid gap-4">
              <Section title="Plain explanation">
                <BilingualCopy
                  value={term.plainExplanation}
                  compact
                  containerClassName="border-0 bg-transparent p-0 shadow-none"
                />
              </Section>
              <Section title="Professional explanation">
                <BilingualCopy
                  value={term.professionalExplanation}
                  compact
                  containerClassName="border-0 bg-transparent p-0 shadow-none"
                />
              </Section>
              <Section title="Example in context">
                <BilingualCopy
                  value={term.exampleInContext}
                  compact
                  containerClassName="border-0 bg-transparent p-0 shadow-none"
                />
              </Section>
              <div className="rounded-md border border-border bg-muted p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  <Volume2 className="size-3.5 text-[#c1c3ca]" />
                  Audio placeholder architecture
                </div>
                <div className="mt-3 text-sm text-[#c1c3ca]">{term.audioStatus.en}</div>
                <div className="text-sm text-muted-foreground">{term.audioStatus.fr}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-md border border-border bg-muted p-4">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
