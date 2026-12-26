import { nonIndexableMetadata } from "@/lib/seo";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LocalPractice } from "@/components/app/local-practice";
import { LocalizedInline } from "@/components/app/localized-inline";
import { MockExamStudio } from "@/components/app/mock-exam-studio";
export const metadata = nonIndexableMetadata("Mock exam");

export default function MockExamPage() {
  return <main className="lab-page"><div className="lab-breadcrumb"><Link href="/practice"><LocalizedInline value={{en:"Practice",fr:"Pratique"}} /></Link><ChevronRight size={14} aria-hidden /><LocalizedInline value={{en:"Mock exam",fr:"Examen blanc"}} /></div><LocalPractice><MockExamStudio /></LocalPractice></main>;
}
