import type { Metadata } from "next";
import { appBasePath } from "@/lib/base-path";
import { clauseExplorerEntries, learningModules } from "@/lib/platform-data";

// The personal public demo has one canonical HTTPS origin. A self-hosted build
// can set its own site URL; its actual routing prefix comes from Next's basePath.
export const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://iso.syedtashfin.com").origin;

export function canonicalUrl(path: string) {
  return new URL(`${appBasePath}${appBasePath && path === "/" ? "" : path}`, siteOrigin).href;
}

type SeoEntry = { path: string; title: string; description: string };

// Only stable, public educational content belongs here. Neither local progress
// nor individual exam attempts or disabled internal routes are indexable.
// Language selection happens at the same URLs, so there is no hreflang variant.
export const publicLearningPages: SeoEntry[] = [
  { path: "/", title: "Practical information security training", description: "Learn ISO/IEC 27001:2022 with twelve guided modules, risk and audit practice, and English/French content in a free independent educational lab." },
  { path: "/learn", title: "ISO 27001 curriculum", description: "Follow twelve guided lessons on information security management, clauses, Annex A, risk treatment and audit evidence, with interactive checkpoints." },
  { path: "/learn/clauses", title: "ISO 27001 clauses 4–10 explained", description: "Explore the seven management-system clauses with business context, expected audit evidence, common mistakes and example nonconformities." },
  { path: "/implementation-journey", title: "ISO 27001 implementation journey", description: "Follow an educational implementation roadmap from context and scope through risk treatment, audit readiness, management review and improvement." },
  { path: "/case-studies", title: "ISO 27001 implementation case studies", description: "Explore realistic business scenarios, audit patterns and tradeoffs that explain why organizations implement an information security management system." },
  { path: "/control-library", title: "ISO 27001 Annex A control library", description: "Explore all 93 Annex A controls with original learning summaries, business meaning, risk connections, audit evidence and applicability considerations." },
  { path: "/compare", title: "ISO 27001 and related standards compared", description: "Distinguish ISO 27001, ISO 27002, ISO 19011, SOC 2, GDPR and HIPAA: their purpose, scope, certification and implementation guidance." },
  { path: "/glossary", title: "English–French information security glossary", description: "Learn ISO 27001, ISMS, risk, audit and controls vocabulary in English and French, with practical phrases for meetings and evidence reviews." },
  { path: "/practice", title: "ISO 27001 practice exercises", description: "Practise management-system clauses, controls, audit reasoning and scenario judgement with interactive educational exercises and original examples." },
  { path: "/risk-lab", title: "ISO 27001 risk assessment lab", description: "Build a fictional risk register, assess likelihood and impact, choose treatment decisions and map Annex A controls in a hands-on learning exercise." },
  { path: "/audit-lab", title: "ISO 27001 internal and external audit lab", description: "Practise audit planning, sampling, interviewing, verification of evidence and classification of findings in an independent educational simulator." },
  { path: "/practice/soa-builder", title: "Statement of Applicability practice builder", description: "Practise connecting applicability, treatment decisions, implementation rationale and expected evidence in a fictional ISO 27001 Statement of Applicability." },
  { path: "/practice/nonconformity-lab", title: "ISO 27001 nonconformity classification lab", description: "Classify twenty realistic learning scenarios as major, minor or observational findings, and evaluate evidence and corrective action." },
  { path: "/practice/audit-evidence", title: "ISO 27001 audit evidence practice", description: "Learn how to judge audit evidence quality, select samples and distinguish isolated gaps from systemic weaknesses using practical examples." },
  ...learningModules.map((module) => ({
    path: `/learn/${module.slug}`,
    title: module.title.en,
    description: module.summary.en,
  })),
  ...clauseExplorerEntries.map((entry) => ({
    path: `/learn/clauses/${entry.clause}`,
    title: `ISO 27001 clause ${entry.clause}: ${entry.title.en}`,
    description: entry.professional.en,
  })),
];

const publicPageByPath = new Map(publicLearningPages.map((entry) => [entry.path, entry]));

export function publicPageMetadata(path: string): Metadata {
  const entry = publicPageByPath.get(path);
  if (!entry) throw new Error(`Unknown public learning page: ${path}`);
  const url = canonicalUrl(path);
  return {
    title: entry.title,
    description: entry.description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "ISO 27001 Lab",
      title: `${entry.title} | ISO 27001 Lab`,
      description: entry.description,
      url,
    },
  };
}

export function nonIndexableMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: true } };
}
