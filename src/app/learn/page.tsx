"use client";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { learningModules } from "@/lib/platform-data";
import { ModuleGrid, useModuleProgress } from "@/components/app/module-grid";
import { useLanguageMode } from "@/components/app/language-provider";

export default function LearnPage() {
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const tr = (en:string,fr:string) => lang === "fr" ? fr : en;
  const progress = useModuleProgress();
  const completed = learningModules.filter((m) => progress[m.slug]?.completed).length;
  const next = learningModules.find((m) => !progress[m.slug]?.completed);
  return <main className="lab-page" id="main-content">
    <div className="lab-breadcrumb"><Link href="/">{tr("Workspace","Espace de travail")}</Link><ChevronRight size={14} aria-hidden />{tr("Curriculum","Programme")}</div>
    <div className="lab-page-heading"><div><div className="lab-kicker">{tr("Guided learning","Apprentissage guidé")}</div><h1>{tr("ISO 27001 curriculum","Programme ISO 27001")}</h1><p>{tr("Twelve modules: understand the ISMS, select controls, reason about risk and demonstrate evidence. Every module ends in a checkpoint.","Douze modules : comprendre le SMSI, choisir les mesures, raisonner sur les risques et démontrer les preuves. Chaque module se termine par un quiz.")}</p></div></div>
    <div className="lab-home-grid"><section className="lab-panel"><div className="lab-panel-heading"><h2>{tr("Modules","Modules")}</h2><span className="lab-mono">{completed}/{learningModules.length}</span></div><ModuleGrid /></section>
      <div className="grid gap-3"><section className="lab-panel"><div className="lab-panel-heading"><h2>{tr("Your progress","Votre progression")}</h2></div><div className="lab-resume-content"><p>{completed}/{learningModules.length} {tr("modules completed. A score of at least 60% completes a module; you can review or retry any checkpoint.","modules terminés. Un score d’au moins 60 % valide un module ; vous pouvez réviser ou refaire chaque quiz.")}</p>{next && <Link className="lab-primary" href={`/learn/${next.slug}`}>{tr("Continue learning","Continuer")}<ArrowRight size={15} aria-hidden /></Link>}</div><div className="lab-resume-progress"><div className="lab-progress-track" role="progressbar" aria-label={tr("Completed modules","Modules terminés")} aria-valuenow={Math.round(completed/learningModules.length*100)} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${completed/learningModules.length*100}%`}} /></div></div></section>
      <section className="lab-panel"><div className="lab-panel-heading"><h2>{tr("Reference and applied work","Références et pratique")}</h2></div>{[["/learn/clauses",tr("Clause explorer (4–10)","Explorateur des clauses (4–10)")],["/control-library",tr("Annex A controls","Mesures Annexe A")],["/compare",tr("Compare related standards","Comparer les normes associées")],["/case-studies",tr("Case studies","Études de cas")],["/implementation-journey",tr("Implementation journey","Parcours de mise en œuvre")]].map(([href,label]) => <Link className="lab-exercise-row" key={href} href={href}><span aria-hidden>↳</span><strong>{label}</strong><ArrowRight size={15} aria-hidden /></Link>)}</section></div>
    </div>
  </main>;
}
