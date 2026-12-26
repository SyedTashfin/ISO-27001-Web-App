# ISO 27001 Lab

ISO 27001 Lab helps cybersecurity and governance learners practise turning security requirements into risk-treatment decisions, a Statement of Applicability, and audit evidence. The bilingual English/French interface makes the same practical scenarios accessible to learners working across both languages.

Use the local guest mode to explore the learning modules, risk lab, control catalogue, audit drills and progress dashboard without an account or external database.

**Status:** educational application; no currently verified public deployment. The previous employer-site route is not confirmed available. This is not a certification course, compliance audit or production ISMS, and it does not replace the official ISO/IEC standards.

## Top-level information architecture

- Home
- Learn
- Practice
- Risk Lab
- Audit Lab
- Control Library
- Glossary
- Compare
- Dashboard
- Admin / Content Studio

## Product features

- Three language modes:
  - English only
  - French only
  - Dual side-by-side mode
- Twelve guided learning modules from foundations through capstone simulation
- Clause Explorer for clauses 4 to 10
- Annex A control library with the full 93-control catalog in typed application seed data
- Risk Lab with educational risk scoring and treatment mapping
- SoA Builder that teaches applicability, justification, and implementation status
- Audit Lab for internal and external audit thinking
- Nonconformity Lab for major, minor, and observation classification
- Compare page for ISO 27001, ISO 27002, ISO 19011, SOC 2, GDPR, and HIPAA
- Glossary with bilingual terminology and audio-placeholder architecture
- Dashboard with progress, strengths, weak areas, scenario completions, and readiness signals
- Admin / Content Studio for local draft-based bilingual content editing

## Routes

- `/` home and guided entry point
- `/learn` full learning path
- `/learn/[slug]` module detail pages
- `/learn/clauses` clause explorer index
- `/learn/clauses/[clause]` clause detail pages for clauses 4 to 10
- `/practice` practice hub
- `/practice/soa-builder` Statement of Applicability simulator
- `/practice/nonconformity-lab` nonconformity classification lab
- `/risk-lab` scenario-driven risk analysis lab
- `/audit-lab` internal/external audit workbench
- `/control-library` Annex A control library
- `/compare` standards and framework comparison
- `/glossary` glossary and bilingual terminology explorer
- `/dashboard` learner dashboard
- `/admin` content studio, disabled by default in public deployments
- `/content-studio` alias for `/admin`, disabled by default in public deployments
- `/annex-a` compatibility redirect to `/control-library`

## Stack

- Next.js `16.5.3` with the App Router
- React `19.2.4`
- TypeScript `5.9.3`
- Tailwind CSS `4.2.2`
- shadcn/ui primitives
- Framer Motion `12.38.0`
- Lucide React `1.7.0`
- Supabase SSR `0.9.0`
- Supabase JS `2.100.1`

## Architecture summary

- `src/app`
  Next.js App Router pages, route handlers, auth callback, and product routes.
- `src/components/app`
  Product-facing UI for language mode, lessons, practice engine, clause explorer, control explorer, risk lab, audit lab, dashboard, and content studio.
- `src/components/ui`
  Reusable shadcn/ui building blocks.
- `src/lib/course-data.ts`
  Base typed bilingual course data and the full 93-control Annex A seed catalog.
- `src/lib/platform-data.ts`
  Product IA content model for modules, glossary entries, comparisons, scenarios, nonconformity cases, and practice questions.
- `src/lib/learning-insights.ts`
  Local learner analytics and dashboard snapshot generation.
- `src/lib/storage.ts`
  Browser persistence helpers and same-tab storage subscriptions.
- `src/lib/supabase`
  Browser, server, proxy, and typed database helpers.
- `supabase/migrations`
  PostgreSQL schema and RLS policies for content tables and learner state.
- `supabase/seed.sql`
  Relational starter content for modules, clauses, controls, glossary, scenarios, comparisons, quizzes, and nonconformity cases.

## Engineering decisions and trade-offs

| Decision | Why | Limitation |
| --- | --- | --- |
| Typed bilingual content in TypeScript | Lessons, scenarios and controls can be validated at build time and used without a network or account. | Updating canonical lessons requires a code release; the content editor is draft-only. |
| Browser-local learner state, optional Supabase sync | A new learner can practise immediately; authenticated flows can persist state across devices when configured. | Clearing browser storage can lose guest progress; authenticated sync and database policies need independent integration testing. |
| Next.js App Router with root and base-path builds | One codebase supports standalone hosting and a prefixed deployment; tests exercise both. | The base path is fixed at build time and changing it requires a rebuild. |
| Content Studio disabled by default | A public guest deployment has no content editing surface. | Enabling it is a local/trusted-environment feature, not a fully authenticated publishing workflow. |
| Same-origin auth return paths and schema-validated APIs | Untrusted requests cannot select external callback destinations; malformed JSON gets a controlled response. | These are bounded checks, not a comprehensive application security assessment. |

## Content model

The app uses a bilingual content-first design. Core records are modeled for English and French rather than treating French as a shallow label translation.

Current content entities:

- learning modules
- clause summaries
- Annex A controls
- glossary terms
- scenario templates
- quiz sets
- framework comparisons
- nonconformity cases
- user module progress
- quiz attempts
- saved simulation states

In the current implementation, the canonical runtime content lives in typed TypeScript seed data for immediate app performance and maintainability, while Supabase provides a relational content foundation for future migration and editor workflows.

## Local setup

Prerequisites: Node.js 24 and pnpm 11.25.0 (the versions used for verification).

1. Install dependencies:

   ```bash
   pnpm install --frozen-lockfile
   ```

2. Start the development server (no environment file required):

   ```bash
   pnpm dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

The app works in guest mode without Supabase credentials. Language mode, progress, practice attempts, and lab state will still work locally in the browser.

## Environment variables

Set these in `.env.local` when enabling Supabase:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_BASE_PATH=
ENABLE_CONTENT_STUDIO=false
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

`NEXT_PUBLIC_SUPABASE_ANON_KEY` is supported as a compatibility alias.

Set `ENABLE_CONTENT_STUDIO=true` only in a trusted local or access-controlled environment. Public deployments return `404` for `/admin` and `/content-studio` by default.

## Supabase setup

1. Create a Supabase project.
2. Review both SQL migrations in version order for your new, disposable database; the authenticated database path has not been validated by the guest smoke suite.
3. Apply `supabase/seed.sql`.
4. Configure email or magic-link auth if you want authenticated progress sync.
5. Add your local and production callback URLs in Supabase Auth for `/auth/callback`.

Supabase currently covers:

- authentication
- module progress persistence
- quiz attempt persistence
- simulation state persistence
- starter relational content tables for future content migration

## Validation

[![Guest-mode CI](https://github.com/SyedTashfin/ISO-27001-Web-App/actions/workflows/ci.yml/badge.svg)](https://github.com/SyedTashfin/ISO-27001-Web-App/actions/workflows/ci.yml)

Run:

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

The smoke suite starts the production build on loopback only. It checks learner routes, disabled content studio, guest-mode API responses, malformed requests and auth redirect confinement. It does not validate remote Supabase policies, authenticated sync or an external deployment.

## Deployment configuration

The application can run at a domain root or below a configured subpath. For a subpath build, set:

```bash
NEXT_PUBLIC_BASE_PATH=/iso-27001-lab
NEXT_PUBLIC_SITE_URL=https://your-domain.example/iso-27001-lab
```

Build with the final base path and use the same configuration at runtime. Client-side API requests and auth callbacks use `withBasePath()`. When enabling Supabase, configure its public credentials and add the exact callback path to the auth allowlist. No hosted database or deployment is required for guest-mode verification.

## Fully implemented

- App shell, navigation, and responsive bilingual UX
- Home page with hero, CTA paths, module preview, and product positioning
- Twelve guided learning modules
- Clause Explorer for clauses 4 to 10
- Control Library UI backed by the full 93-control typed catalog
- Risk Lab
- SoA Builder
- Audit Lab
- Nonconformity Lab
- Compare page
- Glossary explorer
- Practice engine
- Dashboard
- Local-first Content Studio
- Guest-mode persistence
- Supabase-backed auth and learner-state sync for supported flows

## Scaffolded / next layer

- Content Studio publishing workflow into Supabase content tables
- Supabase read path for all product content instead of typed seed data
- Audio pronunciation assets for glossary terms
- Rich export formats for SoA and learner reports
- More adaptive practice recommendations and server-side mastery analytics

## Future improvements

- Replace local-only content drafting with authenticated admin publishing
- Add richer analytics by topic, clause, and control category
- Sync practice-engine attempts to Supabase in addition to local storage
- Add scenario authoring workflows and moderation states
- Add downloadable audit packs, SoA summaries, and revision sheets
