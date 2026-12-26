"use client";

import { useCallback, useRef, useSyncExternalStore, type ReactNode } from "react";
import { BookCheck, Brain, FileCheck2, Languages, Radar, Trophy } from "lucide-react";
import { buildDashboardSnapshot, type DashboardSnapshot } from "@/lib/learning-insights";
import { learningModules, practiceTopicLabels } from "@/lib/platform-data";
import { storageKeys, subscribeToStorageKey } from "@/lib/storage";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const emptySnapshot: DashboardSnapshot = {
  completedModules:0,inProgressModules:0,averageModuleProgress:0,quizHistoryCount:0,
  weakTopics:[],strengths:[],savedScenarioWorkspaces:0,vocabularyProgress:0,readinessScore:0,
  mockExamAttempts:0,latestMockExamScore:null,bestMockExamScore:null,
};

export function DashboardOverview() {
  const cachedRef = useRef<{ serialized: string; snapshot: DashboardSnapshot } | null>(null);

  const getSnapshot = useCallback((): DashboardSnapshot => {
    const next = buildDashboardSnapshot();
    const serialized = JSON.stringify(next);
    if (cachedRef.current && cachedRef.current.serialized === serialized) {
      return cachedRef.current.snapshot;
    }
    cachedRef.current = { serialized, snapshot: next };
    return next;
  }, []);

  const snapshot = useSyncExternalStore(
    subscribeToDashboardStorage,
    getSnapshot,
    () => emptySnapshot,
  );

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <StatCard
          icon={<BookCheck className="size-5 text-[#bfc9fa]" />}
          label="Completed modules"
          value={String(snapshot.completedModules)}
          helper={`${snapshot.inProgressModules} in progress`}
        />
        <StatCard
          icon={<Trophy className="size-5 text-[#e4d3ae]" />}
          label="Recorded checks"
          value={String(snapshot.quizHistoryCount)}
          helper="module and practice attempts"
        />
        <StatCard
          icon={<Radar className="size-5 text-[#a4d5ba]" />}
          label="Saved workspaces"
          value={String(snapshot.savedScenarioWorkspaces)}
          helper="drafts or submitted exercises"
        />
        <StatCard
          icon={<Languages className="size-5 text-[#c1c3ca]" />}
          label="Vocabulary progress"
          value={`${snapshot.vocabularyProgress}%`}
          helper="bilingual terminology growth"
        />
        <StatCard
          icon={<FileCheck2 className="size-5 text-[#d4c3f1]" />}
          label="Mock exams"
          value={String(snapshot.mockExamAttempts)}
          helper={
            snapshot.bestMockExamScore !== null
              ? `best score ${snapshot.bestMockExamScore}%`
              : "no mock exam completed yet"
          }
        />
        <StatCard
          icon={<Brain className="size-5 text-[#efb3ad]" />}
          label="Practice indicator"
          value={`${snapshot.readinessScore}%`}
          helper="heuristic, not certification"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="rounded-md border border-border bg-card p-6 shadow-none">
          <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
            Readiness pulse
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-foreground">
            Learning momentum across modules and drills
          </h3>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <ProgressPanel
              label="Module completion"
              value={Math.round(snapshot.completedModules / learningModules.length * 100)}
              helper={`${snapshot.completedModules} modules completed`}
            />
            <ProgressPanel
              label="Average module progress"
              value={snapshot.averageModuleProgress}
              helper="readiness inside the guided path"
            />
            <ProgressPanel
              label="Vocabulary growth"
              value={snapshot.vocabularyProgress}
              helper="glossary and bilingual terminology"
            />
            <ProgressPanel
              label="Practice indicator"
              value={snapshot.readinessScore}
              helper="combined module, drill, and vocab signal"
            />
          </div>
        </article>

        <div className="space-y-6">
          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Weak areas
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-foreground">
              Where to focus next
            </h3>
            <div className="mt-5 space-y-3">
              {snapshot.weakTopics.length > 0 ? (
                snapshot.weakTopics.map((topic) => (
                  <TopicCard
                    key={topic.topic}
                    label={practiceTopicLabels[topic.topic]}
                    accuracy={topic.accuracy}
                    attempts={topic.attempts}
                    tone="weak"
                  />
                ))
              ) : (
                <p className="text-sm leading-6 text-[#c1c3ca]">
                  Start modules and practice drills to surface weak-topic recommendations here.
                </p>
              )}
            </div>
          </article>

          <article className="rounded-md border border-border bg-card p-6 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Strengths
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-foreground">
              Areas that are sticking
            </h3>
            <div className="mt-5 space-y-3">
              {snapshot.strengths.length > 0 ? (
                snapshot.strengths.map((topic) => (
                  <TopicCard
                    key={topic.topic}
                    label={practiceTopicLabels[topic.topic]}
                    accuracy={topic.accuracy}
                    attempts={topic.attempts}
                    tone="strong"
                  />
                ))
              ) : (
                <p className="text-sm leading-6 text-[#c1c3ca]">
                  Strength indicators appear after repeated correct practice answers.
                </p>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function subscribeToDashboardStorage(callback: () => void) {
  const unsubscribeModule = subscribeToStorageKey(storageKeys.moduleProgress, callback);
  const unsubscribeQuiz = subscribeToStorageKey(storageKeys.quizAttempts, callback);
  const unsubscribePractice = subscribeToStorageKey(storageKeys.practiceAttempts, callback);
  const unsubscribeSimulation = subscribeToStorageKey(storageKeys.simulations, callback);

  return () => {
    unsubscribeModule();
    unsubscribeQuiz();
    unsubscribePractice();
    unsubscribeSimulation();
  };
}

function StatCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <article className="rounded-md border border-border bg-card p-5 shadow-none">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </div>
        {icon}
      </div>
      <div className="mt-3 text-3xl font-semibold text-foreground">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{helper}</div>
    </article>
  );
}

function ProgressPanel({
  label,
  value,
  helper,
}: {
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <div className="rounded-md border border-border bg-muted p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-medium text-foreground">{label}</div>
        <Badge variant="outline" className="rounded-md border-border bg-card">
          {value}%
        </Badge>
      </div>
      <Progress value={value} className="mt-4 h-2.5 bg-[#34363f]" />
      <div className="mt-2 text-sm text-muted-foreground">{helper}</div>
    </div>
  );
}

function TopicCard({
  label,
  accuracy,
  attempts,
  tone,
}: {
  label: { en: string; fr: string };
  accuracy: number;
  attempts: number;
  tone: "weak" | "strong";
}) {
  return (
    <div className="rounded-md border border-border bg-muted p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-medium text-foreground">{label.en}</div>
          <div className="text-sm text-muted-foreground">{label.fr}</div>
        </div>
        <Badge
          className={
            tone === "weak"
              ? "rounded-md bg-[#322b20] text-[#e4d3ae]"
              : "rounded-md bg-[#203329] text-[#a4d5ba]"
          }
        >
          {accuracy}%
        </Badge>
      </div>
      <div className="mt-3 text-sm text-muted-foreground">{attempts} attempts</div>
    </div>
  );
}
