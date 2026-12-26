import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getModuleBySlug, learningModules } from "@/lib/platform-data";
import { LessonWorkspace } from "@/components/app/lesson-workspace";

type ModulePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return learningModules.map((module) => ({
    slug: module.slug,
  }));
}

export async function generateMetadata({ params }: ModulePageProps): Promise<Metadata> {
  const { slug } = await params;
  const currentModule = getModuleBySlug(slug);

  if (!currentModule) {
    return {
      title: "Module not found | ISO 27001 Lab",
    };
  }

  return {
    title: currentModule.title.en,
    description: currentModule.summary.en,
  };
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { slug } = await params;
  const currentModule = getModuleBySlug(slug);
  if (!currentModule) notFound();
  return <LessonWorkspace lesson={currentModule} />;
}
