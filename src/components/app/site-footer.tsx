import Link from "next/link";
import { LocalizedInline } from "@/components/app/localized-inline";

export function SiteFooter() {
  return <footer className="lab-footer"><span><LocalizedInline value={{en:"Independent educational resource · Not accredited certification or a compliance audit.",fr:"Ressource pédagogique indépendante · Ni certification accréditée ni audit de conformité."}} /></span><div className="lab-footer-links"><Link href="/glossary"><LocalizedInline value={{en:"Glossary",fr:"Glossaire"}} /></Link><a href="https://syedtashfin.com/">Syed Mohammad Shah Mostafa</a></div></footer>;
}
