import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LocalizedInline } from "@/components/app/localized-inline";
import { RiskTreatmentStudio } from "@/components/app/risk-treatment-studio";
import { LocalPractice } from "@/components/app/local-practice";

type RiskLabPageProps = { searchParams: Promise<{ scenario?: string }> };
export const metadata = publicPageMetadata("/risk-lab");

export default async function RiskLabPage({ searchParams }: RiskLabPageProps) {
  const { scenario } = await searchParams;
  return <main className="lab-page"><div className="lab-breadcrumb"><Link href="/practice"><LocalizedInline value={{en:"Practice",fr:"Pratique"}} /></Link><ChevronRight size={14} aria-hidden /><LocalizedInline value={{en:"Risk lab",fr:"Atelier risques"}} /></div><div className="lab-page-heading"><div><h1><LocalizedInline value={{en:"Build a risk register",fr:"Construire un registre des risques"}} /></h1><p><LocalizedInline value={{en:"Choose a fictional company, identify assets and threats, score likelihood and impact, decide treatment and map Annex A controls.",fr:"Choisissez une entreprise fictive, identifiez actifs et menaces, évaluez vraisemblance et impact, décidez du traitement et rattachez les mesures de l’Annexe A."}} /></p></div></div><LocalPractice><RiskTreatmentStudio initialScenarioId={scenario} /></LocalPractice></main>;
}
