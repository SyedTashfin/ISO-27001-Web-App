"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, ShieldCheck, ListChecks, FileText, ChevronRight } from "lucide-react";
import { useLanguageMode } from "@/components/app/language-provider";
import { learningModules } from "@/lib/platform-data";
import { useModuleProgress } from "@/components/app/module-grid";
import { ModuleGrid } from "@/components/app/module-grid";

const labs = [
  { href: "/risk-lab", icon: ShieldCheck, en: "Risk assessment", fr: "Évaluation des risques", details: { en: "Identify risks, assess impact and select treatment.", fr: "Identifier les risques, évaluer leur impact et choisir un traitement." } },
  { href: "/practice/soa-builder", icon: ListChecks, en: "Statement of Applicability", fr: "Déclaration d’applicabilité", details: { en: "Choose controls and defend inclusion or exclusion.", fr: "Choisir les mesures et justifier leur inclusion ou exclusion." } },
  { href: "/audit-lab", icon: ClipboardCheck, en: "Audit simulation", fr: "Simulation d’audit", details: { en: "Review evidence and classify findings.", fr: "Examiner les preuves et qualifier les constats." } },
  { href: "/practice/nonconformity-lab", icon: FileText, en: "Nonconformity lab", fr: "Atelier non-conformités", details: { en: "Distinguish observations from nonconformities.", fr: "Distinguer observations et non-conformités." } },
];
export function HomePageShell() {
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const progress = useModuleProgress();
  const completed = learningModules.filter((m) => progress[m.slug]?.completed).length;
  const next = learningModules.find((m) => !progress[m.slug]?.completed);
  const nextIndex = next ? learningModules.indexOf(next) + 1 : 0;
  const percent = Math.round(completed / learningModules.length * 100);
  return <main className="lab-page lab-home" id="main-content">
    <div className="lab-breadcrumb"><span>{lang === "fr" ? "Espace de travail" : "Workspace"}</span><ChevronRight size={14} aria-hidden /><span>{lang === "fr" ? "Accueil" : "Overview"}</span></div>
    <div className="lab-page-heading"><div><div className="lab-kicker">ISO/IEC 27001:2022</div><h1>{lang === "fr" ? "Apprendre la sécurité de l’information." : "Learn information security by doing."}</h1><p>{lang === "fr" ? "Comprenez le SMSI, prenez des décisions de traitement des risques et exercez votre jugement en audit." : "Understand the management system, make risk treatment decisions and practise evidence-based audit judgment."}</p></div></div>
    <div className="lab-home-grid">
      <section className="lab-panel lab-resume" aria-labelledby="resume-title"><div className="lab-panel-heading"><h2 id="resume-title">{lang === "fr" ? "Votre parcours" : "Your learning path"}</h2><span className="lab-mono">{completed}/{learningModules.length}</span></div>
        <div className="lab-resume-content"><div className="lab-kicker">{next ? `${lang === "fr" ? "Module suivant" : "Next module"} · ${String(nextIndex).padStart(2, "0")}` : (lang === "fr" ? "Parcours terminé" : "Curriculum completed")}</div><h3>{next ? next.title[lang] : (lang === "fr" ? "Passez à la pratique" : "Put your knowledge to work")}</h3><p>{next ? next.summary[lang] : (lang === "fr" ? "Révisez avec les ateliers ou l’examen blanc." : "Review with the practical labs or a timed mock exam.")}</p><Link className="lab-primary" href={next ? `/learn/${next.slug}` : "/practice"}>{next ? (completed > 0 || progress[next.slug]?.progressPercent ? (lang === "fr" ? "Reprendre" : "Resume learning") : (lang === "fr" ? "Commencer" : "Start learning")) : (lang === "fr" ? "Ouvrir les ateliers" : "Open labs")}<ArrowRight size={16} aria-hidden /></Link></div>
        <div className="lab-resume-progress"><div className="lab-progress-track" role="progressbar" aria-label={lang === "fr" ? "Modules terminés" : "Completed modules"} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${percent}%`}} /></div><p>{completed} {lang === "fr" ? "modules terminés" : "modules completed"} · {percent}%</p></div>
      </section>
      <section className="lab-panel lab-reference"><div className="lab-panel-heading"><h2>{lang === "fr" ? "Périmètre du laboratoire" : "Lab scope"}</h2><BookOpen size={16} aria-hidden /></div><dl><div><dt>{lang === "fr" ? "Modules guidés" : "Guided modules"}</dt><dd>{learningModules.length}</dd></div><div><dt>{lang === "fr" ? "Mesures Annexe A" : "Annex A controls"}</dt><dd>93</dd></div><div><dt>{lang === "fr" ? "Cas de non-conformité" : "Nonconformity cases"}</dt><dd>20</dd></div><div><dt>{lang === "fr" ? "Étapes de mise en œuvre" : "Implementation checkpoints"}</dt><dd>12</dd></div></dl><Link href="/implementation-journey" className="lab-quiet-link">{lang === "fr" ? "Voir le parcours" : "View implementation journey"}<ArrowRight size={15} aria-hidden /></Link></section>
      <section className="lab-panel lab-curriculum"><div className="lab-panel-heading"><h2>{lang === "fr" ? "Programme" : "Curriculum"}</h2><Link className="lab-quiet-link" href="/learn">{lang === "fr" ? "Tous les modules" : "All modules"}<ArrowRight size={15} aria-hidden /></Link></div><ModuleGrid modules={learningModules.slice(0,6)} /></section>
      <section className="lab-panel lab-practice"><div className="lab-panel-heading"><h2>{lang === "fr" ? "Ateliers pratiques" : "Practical exercises"}</h2></div>{labs.map((lab) => <Link className="lab-exercise-row" key={lab.href} href={lab.href}><lab.icon size={18} aria-hidden /><span><strong>{lab[lang]}</strong><small>{lab.details[lang]}</small></span><ChevronRight size={16} aria-hidden /></Link>)}<Link className="lab-quiet-link lab-practice-footer" href="/mock-exam">{lang === "fr" ? "Examen blanc" : "Timed mock exam"}<ArrowRight size={15} aria-hidden /></Link></section>
    </div>
  </main>;
}
