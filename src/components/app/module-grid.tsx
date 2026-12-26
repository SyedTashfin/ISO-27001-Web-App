"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Circle } from "lucide-react";
import { learningModules, type LearningModule } from "@/lib/platform-data";
import { readStorageItem, storageKeys, subscribeToStorageKey } from "@/lib/storage";
import { useMemo, useSyncExternalStore } from "react";
import { useLanguageMode } from "@/components/app/language-provider";
import { cn } from "@/lib/utils";

type ProgressRecord = Record<string, { completed?: boolean; progressPercent?: number }>;
const subscribe = (callback: () => void) => subscribeToStorageKey(storageKeys.moduleProgress, callback);
const getSnapshot = () => readStorageItem(storageKeys.moduleProgress);
const getServerSnapshot = () => null;

export function useModuleProgress(): ProgressRecord {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    try {
      const parsed = raw ? JSON.parse(raw) : {};
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      const entries: ProgressRecord = {};
      for (const entry of learningModules) {
        const value = parsed[entry.slug];
        if (!value || typeof value !== "object") continue;
        const progress = value.progressPercent;
        entries[entry.slug] = {
          completed: value.completed === true,
          progressPercent: typeof progress === "number" && Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0,
        };
      }
      return entries;
    } catch { return {}; }
  }, [raw]);
}

export function ModuleGrid({ modules = learningModules, className }: { modules?: LearningModule[]; className?: string }) {
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const progress = useModuleProgress();
  return <ol className={cn("lab-module-list", className)}>{modules.map((module) => {
    const completed = progress[module.slug]?.completed === true;
    const percent = progress[module.slug]?.progressPercent ?? 0;
    const index = learningModules.findIndex((entry) => entry.slug === module.slug) + 1;
    return <li key={module.slug}><Link className="lab-module-row" href={`/learn/${module.slug}`}><span className="lab-mono lab-module-index">{String(index).padStart(2,"0")}</span><span className="lab-module-name"><strong>{module.title[lang]}</strong><small>{module.summary[lang]}</small></span><span className="lab-module-meta"><span>{module.durationMinutes} min</span><span className={completed ? "lab-done" : ""}>{completed ? <CheckCircle2 size={15} aria-hidden /> : <Circle size={14} aria-hidden />}{completed ? (lang === "fr" ? "Terminé" : "Completed") : percent > 0 ? `${percent}%` : (lang === "fr" ? "À faire" : "Not started")}</span></span><ChevronRight size={16} aria-hidden /></Link></li>;
  })}</ol>;
}
