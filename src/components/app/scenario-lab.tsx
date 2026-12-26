"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { riskLabScenarios } from "@/lib/platform-data";
import { BilingualCopy } from "@/components/app/bilingual-copy";
import { useLanguageMode } from "@/components/app/language-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export function ScenarioLab() {
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const [activeScenarioId, setActiveScenarioId] = useState(riskLabScenarios[0]?.id);

  const activeScenario =
    riskLabScenarios.find((scenario) => scenario.id === activeScenarioId) ?? riskLabScenarios[0];

  if (!activeScenario) {
    return null;
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="space-y-3">
        {riskLabScenarios.map((scenario) => {
          const isActive = scenario.id === activeScenario.id;

          return (
            <button
              key={scenario.id}
              type="button"
              className={`w-full rounded-md border p-4 text-left transition ${
                isActive
                  ? "border-primary bg-[#303449] text-white shadow-none"
                  : "border-border bg-card text-foreground hover:border-border hover:bg-card"
              }`}
              onClick={() => setActiveScenarioId(scenario.id)}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`rounded-md p-2.5 ${isActive ? "bg-card" : "bg-muted"}`}>
                    <Building2 className="size-4" />
                  </div>
                  <div>
                    <div className="font-semibold">{scenario.company}</div>
                    <div className={`text-sm ${isActive ? "text-white/70" : "text-muted-foreground"}`}>
                      {scenario.sector[lang]}
                    </div>
                  </div>
                </div>
                <ArrowRight className={`size-4 transition ${isActive ? "translate-x-1" : ""}`} />
              </div>
              <div className={`mt-3 text-sm leading-6 ${isActive ? "text-white/85" : "text-[#c1c3ca]"}`}>
                {scenario.title[lang]}
              </div>
            </button>
          );
        })}
      </div>

      <motion.div
        key={activeScenario.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-md border border-border bg-card p-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-md bg-[#303449] text-white">{activeScenario.company}</Badge>
          <Badge variant="outline" className="rounded-md border-border bg-muted">
            {activeScenario.sector[lang]}
          </Badge>
          <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-3 py-1 text-xs text-[#c1c3ca]">
            <MapPin className="size-3" />
            {activeScenario.location[lang]}
          </div>
        </div>

        <h3 className="mt-4 text-2xl font-bold text-foreground">{activeScenario.title[lang]}</h3>

        <div className="mt-4">
          <BilingualCopy value={activeScenario.context} />
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-md border border-[#547c65] bg-[#203329] p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a4d5ba]">
              {lang === "fr" ? "Axes pedagogiques" : "Teaching focus"}
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#a4d5ba]">
              {activeScenario.teachingFocus.map((focus) => (
                <li key={focus.en}>{focus[lang]}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border border-[#6675a9] bg-[#252c44] p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#bfc9fa]">
              {lang === "fr" ? "Exemples d'actifs" : "Example assets"}
            </div>
            <ul className="mt-3 space-y-2 text-sm text-[#bfc9fa]">
              {activeScenario.assets.slice(0, 3).map((asset) => (
                <li key={asset.en}>{asset[lang]}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5">
          <Link href="/risk-lab#soa-workbench" className={buttonVariants({ className: "rounded-md" })}>
            {lang === "fr" ? "Travailler ce scenario dans le lab SoA" : "Work this scenario in the SoA lab"}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
