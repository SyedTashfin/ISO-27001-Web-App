"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import {
  controlCategoryOverview,
  controlLibraryEntries,
  type ControlLibraryEntry,
} from "@/lib/platform-data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { cn } from "@/lib/utils";

const categoryFilters = ["All", "Organizational", "People", "Physical", "Technological"] as const;

export function ControlExplorer({ initialControlCode }: { initialControlCode?: string }) {
  const [activeCategory, setActiveCategory] = useState<(typeof categoryFilters)[number]>("All");
  const [query, setQuery] = useState("");
  const [activeTheme, setActiveTheme] = useState("All themes");
  const [activeType, setActiveType] = useState("All types");
  const deferredQuery = useDeferredValue(query);
  const [selectedCode, setSelectedCode] = useState(
    initialControlCode ?? controlLibraryEntries[0]?.code,
  );

  const themes = useMemo(
    () => ["All themes", ...new Set(controlLibraryEntries.map((control) => control.businessTheme.en))],
    [],
  );
  const types = useMemo(
    () => ["All types", ...new Set(controlLibraryEntries.map((control) => control.controlType))],
    [],
  );

  const filteredControls = useMemo(() => {
    return controlLibraryEntries.filter((control) => {
      const matchesCategory =
        activeCategory === "All" || control.category === activeCategory;
      const matchesTheme =
        activeTheme === "All themes" || control.businessTheme.en === activeTheme;
      const matchesType = activeType === "All types" || control.controlType === activeType;
      const matchesQuery = deferredQuery
        ? control.keywords.some((keyword) => keyword.includes(deferredQuery.toLowerCase()))
        : true;

      return matchesCategory && matchesTheme && matchesType && matchesQuery;
    });
  }, [activeCategory, activeTheme, activeType, deferredQuery]);

  const selectedControl =
    filteredControls.find((control) => control.code === selectedCode) ?? filteredControls[0];
  const categorySummary = useMemo(
    () =>
      activeCategory === "All"
        ? null
        : controlCategoryOverview.find((summary) => summary.category === activeCategory),
    [activeCategory],
  );

  return (
    <section className="grid gap-6 xl:grid-cols-[0.84fr_1.16fr]">
      <div className="space-y-5 rounded-md border border-border bg-card p-5 shadow-none">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-[#303449] text-white">
            <Search className="size-4" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Search controls
            </div>
            <div className="text-sm text-[#c1c3ca]">
              Filter by category, business theme, control type, or control wording.
            </div>
          </div>
        </div>

        <Input
          value={query}
          placeholder="Try supplier, journalisation, identity, 8.15..."
          onChange={(event) => setQuery(event.target.value)}
        />

        <div className="flex flex-wrap gap-2">
          {categoryFilters.map((category) => (
            <button
              key={category}
              type="button"
              className={cn(
                "rounded-md border px-3 py-2 text-sm transition",
                activeCategory === category
                  ? "border-primary bg-[#303449] text-white"
                  : "border-border bg-muted text-[#c1c3ca] hover:border-border hover:bg-card",
              )}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Business theme
            </span>
            <select
              className="h-11 w-full rounded-md border border-border bg-card px-3 text-sm text-[#c1c3ca] outline-none transition focus:border-border"
              value={activeTheme}
              onChange={(event) => setActiveTheme(event.target.value)}
            >
              {themes.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Control type
            </span>
            <select
              className="h-11 w-full rounded-md border border-border bg-card px-3 text-sm text-[#c1c3ca] outline-none transition focus:border-border"
              value={activeType}
              onChange={(event) => setActiveType(event.target.value)}
            >
              {types.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="rounded-md border border-border bg-muted p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            <Filter className="size-3.5" />
            Filter result
          </div>
          <div className="mt-3 text-3xl font-semibold text-foreground">{filteredControls.length}</div>
          <div className="text-sm text-[#c1c3ca]">controls visible</div>
          {categorySummary ? (
            <BilingualCopy
              value={categorySummary.businessLens}
              compact
              containerClassName="mt-4 rounded-md border border-border bg-card p-4"
            />
          ) : null}
        </div>

        <div className="max-h-[30rem] space-y-2 overflow-y-auto pr-1">
          {filteredControls.map((control) => (
            <button
              key={control.code}
              type="button"
              className={cn(
                "w-full rounded-md border p-4 text-left transition",
                selectedControl?.code === control.code
                  ? "border-primary bg-[#303449] text-white"
                  : "border-border bg-card hover:border-border hover:bg-muted",
              )}
              onClick={() => setSelectedCode(control.code)}
            >
              <div className="flex items-center justify-between gap-3">
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-md",
                    selectedControl?.code === control.code
                      ? "border-border bg-card text-white"
                      : "border-border bg-muted text-[#c1c3ca]",
                  )}
                >
                  {control.code}
                </Badge>
                <span className="text-xs uppercase tracking-normal opacity-70">
                  {control.controlType}
                </span>
              </div>
              <div className="mt-3 text-base font-semibold">{control.name.en}</div>
              <div className="text-sm opacity-80">{control.name.fr}</div>
              <div className="mt-2 text-xs opacity-70">{control.businessTheme.en}</div>
            </button>
          ))}
        </div>
      </div>

      <ControlDetailPanel control={selectedControl} />
    </section>
  );
}

function ControlDetailPanel({ control }: { control?: ControlLibraryEntry }) {
  if (!control) {
    return (
      <div className="rounded-md border border-dashed border-border bg-muted p-8 text-sm text-muted-foreground">
        No control matches the current filter.
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-md border border-border bg-card p-6 shadow-none">
      <div className="flex flex-wrap items-center gap-3">
        <Badge className="rounded-md bg-[#303449] text-white">{control.code}</Badge>
        <Badge variant="outline" className="rounded-md border-border bg-muted">
          {control.category}
        </Badge>
        <Badge variant="outline" className="rounded-md border-border bg-muted">
          {control.businessTheme.en}
        </Badge>
        <Badge variant="outline" className="rounded-md border-border bg-muted">
          {control.controlType}
        </Badge>
      </div>

      <div>
        <h3 className="text-3xl font-semibold text-foreground">{control.name.en}</h3>
        <p className="mt-2 text-lg text-muted-foreground">{control.name.fr}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-md border border-border bg-muted p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Short explanation
          </div>
          <BilingualCopy
            value={control.shortExplanation}
            compact
            containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
          />
        </article>
        <article className="rounded-md border border-border bg-muted p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Business meaning
          </div>
          <BilingualCopy
            value={control.businessMeaning}
            compact
            containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
          />
        </article>
      </div>

      <article className="rounded-md border border-border bg-card p-4">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Example implementation
        </div>
        <BilingualCopy
          value={control.exampleImplementation}
          compact
          containerClassName="mt-4 border-0 bg-transparent p-0 shadow-none"
        />
      </article>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-md border border-border bg-muted p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Related risks
          </div>
          <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
            {control.relatedRisks.map((risk) => (
              <li key={risk.en}>
                <span className="font-medium text-foreground">{risk.en}</span>
                <span className="text-muted-foreground"> / {risk.fr}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-md border border-border bg-muted p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Related evidence
          </div>
          <ul className="mt-4 space-y-3 text-sm text-[#c1c3ca]">
            {control.relatedEvidence.map((evidence) => (
              <li key={evidence.en}>
                <span className="font-medium text-foreground">{evidence.en}</span>
                <span className="text-muted-foreground"> / {evidence.fr}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <article className="rounded-md border border-border bg-muted p-4">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Related practice links
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {control.relatedQuizLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md border border-border bg-card px-3 py-2 text-sm text-[#c1c3ca] transition hover:border-border hover:bg-muted"
            >
              {link.label.en}
            </Link>
          ))}
        </div>
      </article>
    </div>
  );
}
