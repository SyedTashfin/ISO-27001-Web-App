"use client";

import Image from "next/image";
import Link from "next/link";
import brandMark from "../../../public/favicon.svg";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ClipboardCheck, FileText, FolderOpen, Gauge, House, Library, Menu, ShieldCheck, X, type LucideIcon } from "lucide-react";
import { siteNavigation } from "@/lib/platform-data";
import { LanguageToggle } from "@/components/app/language-toggle";
import { AuthPanel } from "@/components/app/auth-panel";
import { LocalizedInline } from "@/components/app/localized-inline";
import { useLanguageMode } from "@/components/app/language-provider";

const groups = [
  { en: "Workspace", fr: "Espace de travail", routes: ["/", "/dashboard"] },
  { en: "Learn", fr: "Apprendre", routes: ["/learn", "/implementation-journey", "/case-studies"] },
  { en: "Practice", fr: "Pratiquer", routes: ["/practice", "/risk-lab", "/audit-lab", "/mock-exam"] },
  { en: "Reference", fr: "Références", routes: ["/control-library", "/glossary"] },
];
const icons: Record<string, LucideIcon> = { "/": House, "/dashboard": Gauge, "/learn": BookOpen, "/implementation-journey": FolderOpen, "/case-studies": FileText, "/practice": ClipboardCheck, "/risk-lab": ShieldCheck, "/audit-lab": ClipboardCheck, "/mock-exam": FileText, "/control-library": Library, "/glossary": BookOpen };

export function SiteHeader({ initialEmail }: { initialEmail?: string | null }) {
  const pathname = usePathname();
  const { mode } = useLanguageMode();
  const lang = mode === "fr" ? "fr" : "en";
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); menuRef.current?.focus(); } };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  return (
    <>
      <header className="lab-topbar">
        <button type="button" ref={menuRef} className="lab-menu-toggle" aria-label={open ? (lang === "fr" ? "Fermer le menu" : "Close navigation") : (lang === "fr" ? "Ouvrir le menu" : "Open navigation")} aria-expanded={open} aria-controls="lab-navigation" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        <Link href="/" className="lab-brand" onClick={() => setOpen(false)}><Image src={brandMark} alt="" width={27} height={27} className="lab-brand-mark" loading="eager" unoptimized /><span>ISO 27001 <span className="lab-brand-qualifier">Lab</span></span></Link>
        <span className="lab-workspace-label"><LocalizedInline value={{en:"Information security / Training workspace",fr:"Sécurité de l'information / Espace d'apprentissage"}} /></span>
        <div className="lab-top-actions"><LanguageToggle /><AuthPanel initialEmail={initialEmail} /></div>
      </header>
      <aside className="lab-sidebar" id="lab-navigation" data-open={open}>
        <nav aria-label={lang === "fr" ? "Navigation principale" : "Main navigation"}>
          {groups.map((group) => <div key={group.en} className="lab-nav-group"><p>{group[lang]}</p>{group.routes.map((href) => {
            const item = siteNavigation.find((entry) => entry.href === href)!;
            const Icon = icons[href];
            const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}><Icon size={16} aria-hidden /><span>{item.label[lang]}</span></Link>;
          })}</div>)}
        </nav>
        <div className="lab-sidebar-note"><span>ISO/IEC 27001:2022</span><small>{lang === "fr" ? "Entraînement indépendant" : "Independent practice"}</small></div>
      </aside>
    </>
  );
}
