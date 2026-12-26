import { nonIndexableMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { DashboardOverview } from "@/components/app/dashboard-overview";
import { LocalizedInline } from "@/components/app/localized-inline";
export const metadata = nonIndexableMetadata("Learning progress");

export default function DashboardPage() {
  return <main className="lab-page"><div className="lab-breadcrumb"><Link href="/"><LocalizedInline value={{en:"Workspace",fr:"Espace de travail"}} /></Link><ChevronRight size={14} aria-hidden /><LocalizedInline value={{en:"Progress",fr:"Progression"}} /></div><div className="lab-page-heading"><div><h1><LocalizedInline value={{en:"Learning progress",fr:"Progression pédagogique"}} /></h1><p><LocalizedInline value={{en:"Your saved module checkpoints and practice results. The combined practice indicator is a heuristic, not a measure of certification or compliance.",fr:"Vos quiz et résultats d’exercices enregistrés. L’indicateur de pratique est indicatif, et ne mesure ni certification ni conformité."}} /></p></div><Link href="/learn" className="lab-primary"><LocalizedInline value={{en:"Continue learning",fr:"Continuer"}} /><ArrowRight size={15} aria-hidden /></Link></div><DashboardOverview /></main>;
}
