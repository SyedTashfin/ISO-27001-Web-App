"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Clock3 } from "lucide-react";
import { learningModules, type LearningModule } from "@/lib/platform-data";
import { useLanguageMode } from "@/components/app/language-provider";
import { ModuleQuiz } from "@/components/app/module-quiz";
import { useModuleProgress } from "@/components/app/module-grid";

export function LessonWorkspace({ lesson }: { lesson: LearningModule }) {
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const tr = (en: string, fr: string) => lang === "fr" ? fr : en;
  const index = learningModules.findIndex((entry) => entry.slug === lesson.slug);
  const previous = learningModules[index-1], next = learningModules[index+1];
  const progress = useModuleProgress();
  return <main className="lab-page" id="main-content">
    <div className="lab-breadcrumb"><Link href="/learn">{tr("Curriculum","Programme")}</Link><ChevronRight size={14} aria-hidden /><span>{tr("Module","Module")} {String(index+1).padStart(2,"0")}/{learningModules.length}</span></div>
    <div className="lab-page-heading lab-lesson-header"><div><div className="lab-kicker">{lesson.eyebrow[lang]}</div><h1>{lesson.title[lang]}</h1><p>{lesson.summary[lang]}</p><div className="lab-lesson-meta"><Clock3 size={15} aria-hidden />{lesson.durationMinutes} min · {lesson.level[lang]}{progress[lesson.slug]?.completed && <span className="lab-done inline-flex items-center gap-1"><CheckCircle2 size={15} aria-hidden />{tr("Completed","Terminé")}</span>}</div></div><a className="lab-primary" href="#checkpoint">{tr("Go to checkpoint","Aller au quiz")}<ArrowRight size={15} aria-hidden /></a></div>
    <div className="lab-lesson-grid">
      <div className="lab-panel lab-lesson-reading">
        <section id="overview"><h2>{tr("The concept","Le concept")}</h2><p>{lesson.simple[lang]}</p></section>
        <section id="professional"><h2>{tr("Professional explanation","Explication professionnelle")}</h2><p>{lesson.professional[lang]}</p></section>
        <section id="example"><h2>{tr("In practice","En pratique")}</h2><p>{lesson.practical[lang]}</p></section>
        <section id="details"><h2>{tr("Working knowledge","Connaissances opérationnelles")}</h2>{lesson.contentBlocks.map((block) => <div key={block.title.en}><h3>{block.title[lang]}</h3><p>{block.body[lang]}</p></div>)}</section>
        <section id="examples"><h2>{tr("Examples and guidance","Exemples et conseils")}</h2>{lesson.examples.map((example) => <p className="mt-3" key={example.en}>{example[lang]}</p>)}{lesson.callouts.map((callout) => <div className="lab-lesson-task" key={callout.title.en}><strong>{callout.title[lang]}</strong><p>{callout.body[lang]}</p></div>)}</section>
        <section id="exercise"><h2>{tr("Apply your judgment","Exercez votre jugement")}</h2><p>{lesson.exercise[lang]}</p></section>
        <section id="recap"><h2>{tr("Recap","À retenir")}</h2><ul className="list-disc space-y-2 pl-5 text-sm text-foreground/90">{lesson.recap.map((item) => <li key={item.en}>{item[lang]}</li>)}</ul></section>
      </div>
      <aside className="lab-lesson-aside">
        <div className="lab-panel"><div className="lab-panel-heading"><h2>{tr("On this page","Sur cette page")}</h2></div><section aria-label={tr("Lesson sections","Sections du cours")}>
          {[['overview',tr('The concept','Le concept')],['professional',tr('Professional explanation','Explication professionnelle')],['example',tr('In practice','En pratique')],['details',tr('Working knowledge','Connaissances opérationnelles')],['examples',tr('Examples and guidance','Exemples et conseils')],['exercise',tr('Apply your judgment','Exercez votre jugement')],['recap',tr('Recap','À retenir')],['checkpoint',tr('Module checkpoint','Quiz du module')]].map(([id,label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </section><section><h3>{tr("Learning objectives","Objectifs pédagogiques")}</h3><ul>{lesson.learningObjectives.map((value) => <li key={value.en}>{value[lang]}</li>)}</ul></section><section><h3>{tr("Key artifacts","Livrables clés")}</h3><ul>{lesson.keyArtifacts.map((value) => <li key={value.en}>{value[lang]}</li>)}</ul></section></div>
        <div className="lab-panel"><section><h3>{tr("By the end","À la fin du module")}</h3><ul>{lesson.outcomes.map((item) => <li key={item.en}>{item[lang]}</li>)}</ul></section><section><h3>{tr("Related exercises","Exercices associés")}</h3>{lesson.relatedLinks.map((link) => <Link key={link.href} href={link.href}>{link.label[lang]}</Link>)}</section></div>
      </aside>
    </div>
    <div className="lab-checkpoint lab-module-checkpoint" id="checkpoint"><ModuleQuiz key={lesson.slug} moduleSlug={lesson.slug} questions={lesson.quiz} /></div>
    <nav className="lab-lesson-links" aria-label={tr("Module navigation","Navigation des modules")}>
      {previous ? <Link href={`/learn/${previous.slug}`}><ArrowLeft size={15} aria-hidden />{previous.title[lang]}</Link> : <Link href="/learn"><ArrowLeft size={15} aria-hidden />{tr("All modules","Tous les modules")}</Link>}
      {next ? <Link href={`/learn/${next.slug}`}>{next.title[lang]}<ArrowRight size={15} aria-hidden /></Link> : <Link href="/practice">{tr("Continue to practice","Passer à la pratique")}<ArrowRight size={15} aria-hidden /></Link>}
    </nav>
  </main>;
}
