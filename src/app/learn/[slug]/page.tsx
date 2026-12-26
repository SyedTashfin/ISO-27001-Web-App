import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { nonIndexableMetadata, publicPageMetadata } from "@/lib/seo";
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
    return nonIndexableMetadata("Module not found");
  }

  return publicPageMetadata(`/learn/${currentModule.slug}`);
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { slug } = await params;
  const currentModule = getModuleBySlug(slug);
  if (!currentModule) notFound();
  return <LessonWorkspace lesson={currentModule} />;
}
