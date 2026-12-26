"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { CheckCircle2, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { QuizQuestion } from "@/lib/course-data";
import { readStorageItem, storageKeys, subscribeToStorageKey, writeStorageJson } from "@/lib/storage";
import { withBasePath } from "@/lib/base-path";
import { useLanguageMode } from "@/components/app/language-provider";

type AttemptSnapshot = { score: number; maxScore: number; answers: Record<string,string>; completed: boolean; updatedAt: string };
function readRecord(raw: string | null): Record<string, unknown> {
  try { const parsed = raw ? JSON.parse(raw) : {}; return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}; } catch { return {}; }
}
const subscribe = (callback: () => void) => subscribeToStorageKey(storageKeys.quizAttempts, callback);
const getSnapshot = () => readStorageItem(storageKeys.quizAttempts);
const getServerSnapshot = () => null;

export function ModuleQuiz({ moduleSlug, questions }: { moduleSlug: string; questions: QuizQuestion[] }) {
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const tr = (en: string, fr: string) => lang === "fr" ? fr : en;
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const stored = useMemo((): AttemptSnapshot | null => {
    const value = readRecord(raw)[moduleSlug] as AttemptSnapshot | undefined;
    if (!value || typeof value !== "object" || !value.answers || typeof value.answers !== "object" || typeof value.updatedAt !== "string") return null;
    const answers: Record<string,string> = {};
    for (const q of questions) if (q.options.some((option) => option.id === value.answers[q.id])) answers[q.id] = value.answers[q.id];
    if (Object.keys(answers).length !== questions.length) return null;
    const score = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    return {answers,score,maxScore:questions.length,completed:score/questions.length>=.6,updatedAt:value.updatedAt};
  }, [raw,moduleSlug,questions]);
  const [draft,setDraft] = useState<Record<string,string> | null>(null);
  const [isPending,startTransition] = useTransition();
  const result = draft === null ? stored : null;
  const answers = draft ?? stored?.answers ?? {};
  const answeredCount = questions.filter((q) => q.options.some((o) => o.id === answers[q.id])).length;
  const completionPercent = Math.round(answeredCount / questions.length * 100);

  function submit() {
    if (answeredCount !== questions.length) return;
    const score = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const completed = score / questions.length >= .6;
    const snapshot: AttemptSnapshot = { score, maxScore:questions.length, answers, completed, updatedAt:new Date().toISOString() };
    try {
      writeStorageJson(storageKeys.quizAttempts, {...readRecord(readStorageItem(storageKeys.quizAttempts)),[moduleSlug]:snapshot});
      writeStorageJson(storageKeys.moduleProgress, {...readRecord(readStorageItem(storageKeys.moduleProgress)),[moduleSlug]:{completed,progressPercent:completed ? 100 : Math.round(score/questions.length*100),updatedAt:snapshot.updatedAt}});
      setDraft(null);
      toast.success(tr("Checkpoint saved in this browser.","Quiz enregistré dans ce navigateur."));
    } catch { toast.error(tr("Unable to save progress in this browser.","Impossible d’enregistrer la progression dans ce navigateur.")); return; }
    startTransition(async () => { await Promise.allSettled([
      fetch(withBasePath("/api/quiz-attempts"), { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({moduleSlug,score:snapshot.score,maxScore:snapshot.maxScore,answers:snapshot.answers}) }),
      fetch(withBasePath("/api/progress"), { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({moduleSlug,progressPercent:completed ? 100 : Math.round(score/questions.length*100),completed,source:"module_quiz"}) }),
    ]); });
  }
  return <section className="lab-panel" aria-labelledby="module-checkpoint-heading">
    <div className="lab-panel-heading"><h2 id="module-checkpoint-heading">{tr("Module checkpoint","Quiz du module")}</h2><span className="lab-mono">{answeredCount}/{questions.length} {tr("answered","réponses")}</span></div>
    <div className="lab-quiz-content">
      <p className="text-sm text-muted-foreground">{tr("Choose one answer per question. A score of 60% or higher completes this module. Results are practice feedback, not certification.","Choisissez une réponse par question. Un score de 60 % ou plus valide ce module. Les résultats servent à l’entraînement, pas à une certification.")}</p>
      <div className="lab-progress-track mt-4" role="progressbar" aria-label={tr("Questions answered","Questions répondues")} aria-valuenow={completionPercent} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${completionPercent}%`}} /></div>
      {questions.map((question,index) => <fieldset className="lab-question" key={question.id}><legend><span className="lab-mono">Q{String(index+1).padStart(2,"0")}</span> {question.prompt[lang]}</legend>
        <div className="lab-options">{question.options.map((option) => <label key={option.id} className="lab-option" data-selected={answers[question.id]===option.id} data-result={result ? (option.id===question.correctOptionId ? "correct" : answers[question.id]===option.id ? "incorrect" : undefined) : undefined}><input type="radio" name={`${moduleSlug}-${question.id}`} value={option.id} checked={answers[question.id]===option.id} onChange={() => setDraft({...answers,[question.id]:option.id})} disabled={!!result || isPending}/><span>{option.label[lang]}</span>{result && option.id===question.correctOptionId && <CheckCircle2 size={17} aria-label={tr("Correct answer","Bonne réponse")} />}</label>)}</div>
        {result && <div className="lab-feedback" data-correct={answers[question.id]===question.correctOptionId}><strong>{answers[question.id]===question.correctOptionId ? tr("Correct","Correct") : tr("Review the reasoning","Revoir le raisonnement")}</strong><p>{question.explanation[lang]}</p></div>}
      </fieldset>)}
      <div className="lab-quiz-actions"><Button type="button" className="min-h-11" disabled={answeredCount!==questions.length || isPending || !!result} onClick={submit}>{tr("Submit quiz","Valider le quiz")}</Button><Button type="button" variant="outline" className="min-h-11" disabled={isPending} onClick={() => setDraft({})}><RefreshCcw size={15} aria-hidden />{tr("Retry","Réessayer")}</Button>
        {result && <p role="status" className={result.completed ? "lab-done" : "text-muted-foreground"}>{tr("Score","Score")} {result.score}/{result.maxScore} · {result.completed ? tr("Module completed","Module terminé") : tr("Review and try again","Révisez et réessayez")}</p>}
      </div>
    </div>
  </section>;
}
