"use client";

import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import { CheckCircle2, Clock3, Gauge } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { storageKeys, subscribeToStorageKey } from "@/lib/storage";

type ModuleProgressRecord = Record<
  string,
  {
    completed?: boolean;
    progressPercent?: number;
  }
>;

const emptyProgress: ModuleProgressRecord = {};

export function ProgressOverview({ totalModules }: { totalModules: number }) {
  const cachedRef = useRef<{ raw: string | null; parsed: ModuleProgressRecord }>({
    raw: null,
    parsed: emptyProgress,
  });

  const getSnapshot = useCallback((): ModuleProgressRecord => {
    const raw =
      typeof window === "undefined"
        ? null
        : window.localStorage.getItem(storageKeys.moduleProgress);
    if (raw === cachedRef.current.raw) return cachedRef.current.parsed;
    const parsed = raw ? (() => { try { return JSON.parse(raw) as ModuleProgressRecord; } catch { return emptyProgress; } })() : emptyProgress;
    cachedRef.current = { raw, parsed };
    return parsed;
  }, []);

  const progress = useSyncExternalStore<ModuleProgressRecord>(
    (callback) => subscribeToStorageKey(storageKeys.moduleProgress, callback),
    getSnapshot,
    () => emptyProgress,
  );

  const stats = useMemo(() => {
    const values = Object.values(progress);
    const completed = values.filter((entry) => entry.completed).length;
    const average =
      values.length > 0
        ? Math.round(
            values.reduce((sum, entry) => sum + (entry.progressPercent ?? 0), 0) / values.length,
          )
        : 0;

    return {
      completed,
      inFlight: values.filter((entry) => !entry.completed && (entry.progressPercent ?? 0) > 0).length,
      overallPercent: totalModules > 0 ? Math.round((completed / totalModules) * 100) : 0,
      average,
    };
  }, [progress, totalModules]);

  return (
    <Card className="border-border bg-card shadow-none">
      <CardContent className="space-y-5 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Learning Pulse
            </p>
            <h3 className="mt-2 text-lg font-semibold text-foreground">
              Progress across the lab
            </h3>
          </div>
          <Gauge className="size-5 text-[#bfc9fa]" />
        </div>
        <Progress value={stats.overallPercent} className="h-2.5 bg-[#34363f]" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-border/70 bg-muted p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <CheckCircle2 className="size-3.5 text-[#a4d5ba]" />
              Completed
            </div>
            <div className="mt-2 text-2xl font-semibold text-foreground">{stats.completed}</div>
          </div>
          <div className="rounded-md border border-border/70 bg-muted p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Clock3 className="size-3.5 text-[#e4d3ae]" />
              In progress
            </div>
            <div className="mt-2 text-2xl font-semibold text-foreground">{stats.inFlight}</div>
          </div>
          <div className="rounded-md border border-border/70 bg-muted p-3">
            <div className="text-xs font-medium text-muted-foreground">Average module readiness</div>
            <div className="mt-2 text-2xl font-semibold text-foreground">{stats.average}%</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
