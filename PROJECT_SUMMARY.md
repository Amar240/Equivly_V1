# Equivly — Full Project Summary

A read of the entire monorepo as of 2026-05-03. Covers what the system is, how it's structured, every app and package, the data model, and the notable patterns and code smells found along the way.

---

## 1. What Equivly Is

Equivly helps US college students figure out which courses at one institution will transfer in as which courses at another, so they can save tuition money by taking equivalents at cheaper schools (community colleges, in-state schools, online programs) and bringing them back. The product is split into a public marketing site, an authenticated student dashboard, and an offline data-ingestion pipeline that scrapes transfer-credit matrices from registrars and enriches them with US Department of Education College Scorecard data.

The first (and currently only) target institution is the **University of Delaware** — the ingestion pipeline is hard-coded to UD's transfer matrix, and the marketing site's college map only lists Delaware as supported.

---

## 2. Repository Layout

A pnpm + Turborepo monorepo (`pnpm@9.15.4`, `turbo ^2.3.3`) with the following top-level structure:

```
apps/
  app/         Next.js 16 authenticated dashboard, port 3001
  web/         Next.js 16 public marketing site, port 3000
  ingestion/   TypeScript ingestion + enrichment pipeline (ts-node)
packages/
  ui/          Shared shadcn/Radix UI primitives (@repo/ui)
  config/      Shared eslint, tailwind, typescript config (@repo/config)
supabase/
  config.toml          Local Supabase CLI config
  migrations/*.sql     14 migration files (full schema + RLS)
turbo.json
pnpm-workspace.yaml
```

`turbo.json` defines four pipelined tasks: `build`, `lint`, `type-check`, `dev`. Apps and packages are picked up via `pnpm-workspace.yaml` (`apps/*` and `packages/*`).

The root README is project-specific and decent (env setup, local URLs, ownership checklist). Per-app READMEs (`apps/app`, `apps/web`) are still the unmodified `create-next-app` template.

---

## 3. Database Schema (Supabase / Postgres 17)

14 SQL migrations describe the data model. Row-Level Security (RLS) is enabled on every table; access patterns are summarized below.

### Identity & onboarding
- **`profiles`** (mig 003, 010, 011, 013) — keyed to `auth.users.id` via FK + trigger `on_auth_user_created` that runs `handle_new_user()` (security definer) to create a profile row at sign-up. Columns include `full_name`, `email` (unique), `username`, `home_state` (`CHAR(2)` regex-checked, used for in-state pricing logic), `student_type` (enum `HIGH_SCHOOL | COLLEGE`), `current_school_id` / `target_school_id` (FK → `schools`), `unmatched_current_school_name` / `unmatched_target_school_name` (free-text fallback when a user requests a school we don't have), `major`, `graduation_date`, `intents text[]`, `onboarding_step`, `onboarding_completed`, `onboarding_completed_at`, `use_case` (mig 007), `academic_system` (`'semester' | 'quarter'`, mig 009), `plan` (`'free' | 'pro'`, mig 011), `stripe_customer_id` (unique), `stripe_subscription_id` (mig 013). RLS: users can only `select`/`insert`/`update` rows where `id = auth.uid()`.

### Schools, courses, equivalencies (the core matrix)
- **`schools`** (mig 004) — `id`, `name`, `state`, `city`, `system`, `is_supported`, `is_active`, plus a normalized lookup column `name_normalized` (`lower(regexp_replace(name, '\s+', '', 'g'))`). Unique index on `(state, name_normalized)`. Scorecard-derived columns are added: `tuition_in_state`, `tuition_out_of_state`, `cost_per_credit_in_state`, `cost_per_credit_out_of_state`, `latitude`, `longitude`, `ipeds_unit_id`, `scorecard_updated_at`, `website`, `online_only`, `institution_level`, `student_size`, `admission_rate`, `locale`. RLS: public read.
- **`school_aliases`** (mig 004) — alternate names (e.g. "Del Tech" → "Delaware Technical Community College"). Unique on `(school_id, normalized_alias)`. RLS: public read. Used by the dashboard's school-search action and by ingestion's enrichment pass when Scorecard returns a different canonical name.
- **`school_sources`** (mig 004) — provenance: which external system gave us this school (e.g. `source = 'ud_transfer_matrix'`, `external_id = '<UD institutionCode>'`). Unique on `(source, external_id)`. RLS: service role only.
- **`courses`** (mig 005) — `school_id` (FK), `course_code_raw` (`'MATH 241'`), `course_code_normalized` (`'MATH241'`), `title`, `title_normalized`, `school_name` denormalized for convenience. Unique on `(school_id, course_code_normalized)`. RLS: public read; service-role write.
- **`course_equivalencies`** (mig 006) — `source_course_id`, `target_course_id`, `target_school_id`, `review_year`, `equivalency_type` (`'DIRECT' | 'ELECTIVE'`), `source` (e.g. `'ud_transfer_matrix'`), and a `group_id` UUID that ties together rows representing N:M AND-style requirements. Unique on `(source_course_id, target_course_id, group_id)`. RLS: public read; service-role write.

### User-generated tables
- **`school_demand`** (mig 007) — when a user requests support for a school we don't have. Unique per `(user_id, COALESCE(school_id, '00000000-...'))`. RLS: own rows only.
- **`user_bookmarks`** (mig 008) — saved equivalencies. Unique per `(user_id, equivalency_id)`. RLS: own rows.
- **`user_semesters`** (mig 009) — planner terms (`label`, `term_type`, `year`, `sort_order`). RLS: own rows.
- **`user_planned_courses`** (mig 009, 012) — courses inside a semester. Can be a real `course_id`, a free-text `custom_code` + `custom_title` + `credits`, marked `is_transfer` (with `source_school_name`), and optionally tied to a chosen `equivalency_id`. `has_equivalencies boolean` (mig 012) is auto-flagged when a custom code matches a known course in the user's schools. RLS: own rows.
- **`user_notes`** (mig 010) — checklist items on the dashboard. RLS: own rows.
- **`user_feedback`** (mig 010) — bug/suggestion/etc. submissions. RLS: own rows for insert/select.

### Public intake tables (marketing site)
- **`general_waitlist`** (mig 001) — unrestricted public insert. Currently no UI is wired to this (provider commented out in `apps/web/src/app/layout.tsx`).
- **`partner_waitlist`** (mig 002) — unrestricted public insert. Wired to `/affiliates` → `PartnerModal`.
- **`public_college_requests`** (mig 014) — fully blocked from public access; the marketing app uses a separate **service-role client** to insert from the "request a college" form on `/colleges`.

### Triggers and helpers
- `set_updated_at()` is reused on `profiles` and `schools`.
- `handle_new_user()` auto-creates a profile on `auth.users` insert; a backfill statement at the bottom of mig 003 catches any pre-existing users.

### Migration nits
- Two files share the prefix `010_` (`010_drop_first_name.sql` and `010_notes_and_feedback.sql`) — Supabase's CLI orders by full filename so this works in practice but is fragile; bump one of them.
- A few migrations (`004_university.sql` especially) `add column if not exists` a long list of fields that were originally added in later passes — fine for re-runnability but the file no longer reads as a single point-in-time schema.

---

## 4. Ingestion Pipeline (`apps/ingestion`)

A standalone TypeScript program (`ts-node`, no build step) that scrapes UD's transfer matrix and enriches the database with Scorecard data.

### Stack
`axios` + `axios-cookiejar-support` + `tough-cookie` for session-aware HTTP, `cheerio` for HTML parsing, `@supabase/supabase-js` (service-role key, no session persistence) for DB writes, `openai` (`gpt-4o-mini`) for LLM-based school-name disambiguation as a Scorecard-search fallback. `@google/genai` is in `package.json` but never imported — dead dep.

### Entry point — `src/ud/index.ts`
1. Upserts University of Delaware as the canonical target school and runs Scorecard enrichment on it.
2. Fetches the list of US states from UD's matrix.
3. For each state (concurrency 2), for each school (concurrency 10) calls `processSchool(...)`.
4. Aggregates `processedGroups` per state, prints an Enrichment Summary Report from `getEnrichmentStats()`.

Concurrency is implemented via a hand-rolled `pLimit`-style queue at the bottom of the file (no library).

### UD scraping module (`src/ud/`)
- `fetchStates.ts` — `GET /transfercredit/`, parse `<select id="stateCode">`.
- `fetchSchools.ts` — `POST /transfercredit/schools` form-encoded with `countryCode=USA&stateCode=<X>`, parse `<select id="institutionCode">`.
- `fetchCourses.ts` — three-step session-bound flow per school (GET landing → POST `/schools` → POST `/courses` with `submitAction=submit`).
- `parseSchools.ts` / `parseCourses.ts` — cheerio extraction. `parseCourses` walks `table.js-dataTable-courses tbody tr`, building N:N source/target groupings. `equivalency_type = 'ELECTIVE'` if the target code ends in `'DE'`, else `'DIRECT'`.
- `session.ts` — fresh `axios` instance + `tough-cookie` jar per call, Chrome 120 UA. Sessions are **not** reused between fetch helpers, so every `processSchool` re-warms its own cookie jar (3× more requests than necessary).
- `processSchool.ts` — orchestration with a 3-attempt retry loop with exponential backoff. Builds dedup `Map`s keyed by normalized course code, batch-upserts `courses` (chunks of 1000), then computes a **deterministic `group_id`** by `MD5(schoolId:sortedSourceCodes:sortedTargetCodes)` sliced into a UUID — this is what makes equivalency rows idempotent across runs. Cartesian product of source × target IDs feeds `insertEquivalenciesBatch`.
- `upsert.ts` — wraps `schools`, `school_aliases`, `school_sources`, `courses`, `course_equivalencies` writes. `upsertSchool` first checks `school_aliases.normalized_alias` for a remap before inserting. Equivalencies use `ignoreDuplicates: true` on `(source_course_id, target_course_id, group_id)`.

### Manual enrichment CLI (`src/manual_enrichment.ts`)
Three subcommands for fixing schools the auto-pipeline failed to enrich: `list`, `enrich --name "X" --ipeds 123456`, `retry`.

### Scorecard helpers (`src/utils/scorecard.ts`)
- Round-robin rotation over `COLLEGE_SCORECARD_API_KEYS` (comma-split env).
- `fetchScorecardById(ipedsId)` exact lookup; `fetchScorecardData(name, state)` does a `school.search` + custom name scorer (expands abbreviations, strips stop words, weights forward and reverse word matches).
- 3 retries with exponential backoff at every layer.
- `enrichSchoolWithScorecard` skips schools enriched within the past year, divides tuition by `config.scorecardCreditsPerYear = 30` to compute per-credit cost, and skips writes when `matchScore < 40`.
- OpenAI fallback `resolveSchoolNameWithAI` (`gpt-4o-mini`, temp 0) tries to map weird user/UD names to canonical Scorecard names. If still no match, sets a sentinel `ipeds_unit_id = 'AI_RESOLUTION_FAILED'` so future runs skip it.
- Logs aliases into `school_aliases` whenever the Scorecard or AI rename differs from the original input name.

### Notable smells
No global rate limit on the UD scraper (20 in-flight × 3 sequential POSTs each, no jitter). Cookie jars not reused between `fetchSchools` and `fetchCourses`. Retries only fire on `40P01` deadlocks and HTTP 500 — connection resets, 429, 502/503 fall through. `course_equivalencies` upsert uses `ignoreDuplicates: true`, so a change to `equivalency_type` or `review_year` in the source matrix is silently ignored. `config.timeoutMs` and `config.retryLimits` are declared but never wired in. `logger.ts` truncates `../../ingestion.log` on every module load — running `manual_enrichment.ts` in parallel will wipe the main pipeline's log.

---

## 5. Authenticated App (`apps/app`, port 3001)

Next.js 16.1.4, React 19, App Router, Tailwind v4, Supabase SSR, Stripe.

### Routing
- **Root** `src/app/page.tsx` — server-side router: unauth → `/login`, not-onboarded → `/onboarding`, otherwise → `/dashboard`.
- **`(auth)`** group — `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`. All use server actions in `src/app/(auth)/actions.ts`.
- **`(dashboard)`** group, gated by layout — `/dashboard`, `/explore`, `/bookmarks`, `/planner`, `/school/[id]`, `/settings`. Each page is a server component that fetches data and hands it to a colocated `*-client.tsx`.
- **`/onboarding`** — two-step wizard rendered with `dynamic(... { ssr: false })`.
- **`/auth/callback`** — exchanges OAuth/email-confirm code for session, then either honors `?next=` or redirects to `/onboarding` if needed.
- **`/api/stripe/webhook`** — POST-only Stripe webhook, **excluded from middleware auth check**.

### Server actions (`src/app/actions/`)
- **`bookmarks.ts`** — `toggleBookmark`, `getUserBookmarks` (joined to courses + schools).
- **`demand.ts`** — `requestSchoolSupport` (insert into `school_demand`, swallow duplicate-key 23505).
- **`equivalencies.ts`** — `searchSchoolCourses` (step 1 of explorer) and `getCourseEquivalencies` (step 2: paginated, filtered, sorted in JS, **redacts school identity for free users** and limits to `FREE_LIMIT = 3`).
- **`notes.ts`** — `getNotes`, `addNote`, `toggleNote`, `deleteNote` (dashboard checklist) plus `submitFeedback`.
- **`planner.ts`** — `getSemesters`, `addSemester`, `deleteSemester`, `addPlannedCourse` (auto-flags `has_equivalencies` by normalizing `custom_code` and looking up matches in the user's schools), `removePlannedCourse`.
- **`profile.ts`** — `getProfile`, `updateProfile`.
- **`school-profile.ts`** — `getSchoolProfile`, `searchSchoolEquivalencies`, `getSchoolEquivalenciesPaginated`.
- **`schools.ts`** — `searchSchools` (parallel queries on `schools.name` and `school_aliases.alias`, ranked in JS as exact_alias / prefix / contains, top 15).
- **`stripe.ts`** — `createCheckoutSession(tierId)`, `verifyCheckoutSession` (defined but unused), `createPortalSession`.

### Auth flow
- Two Supabase clients: `src/lib/supabase/server.ts` (`createServerClient` with `next/headers` cookies) and `src/lib/supabase/client.ts` (`createBrowserClient`). Both use the public anon key.
- A **service-role client** is constructed inline only inside the Stripe webhook.
- `src/middleware.ts` runs on every request (excluding static assets), calls `supabase.auth.getUser()`, and redirects unauth requests to `/login` unless the path is in the public allow-list (`/login`, `/register`, `/auth`, `/verify-email`, `/forgot-password`, `/reset-password`, `/api/stripe/webhook`).
- The `(dashboard)` layout *also* re-checks the session and onboarding status server-side (defense in depth).
- Sign-out happens client-side via `supabase.auth.signOut()` in the nav components — the existing `signout()` server action is unused.

### Onboarding
A two-step wizard:
1. **Step 1**: `full_name` + `home_state` (50 states + DC + `INTL` "International").
2. **Step 2**: school via `<SchoolSearch>` (debounced, falls back to `requestSchoolSupport` for unmatched names) + `major` (optional) + graduation month/year.

`updateOnboardingProfile` writes to `profiles`. **It hard-codes** `student_type="COLLEGE"` and `use_case="SAVE_MONEY"`, even though the rest of the codebase branches on other `use_case` values like `"TRANSFER"` and `"EXPLORE"` (currently behind commented-out UI). It also writes the same school into both `current_school_id` and `target_school_id` on completion.

### Stripe
- Three subscription tiers in `src/lib/pricing.ts`: `monthly` ($4.99/mo), `semester` ($14.99, "Popular"), `annual` ($39.99, "Best value"). Price IDs come from `NEXT_PUBLIC_STRIPE_PRICE_*` env vars. (Note: the marketing site quotes different prices — see §10.)
- Checkout returns to `/settings?session_id=...`, where the page **inline retrieves the session, verifies `metadata.user_id`, and writes `plan="pro"` itself**. The webhook *also* writes `plan="pro"` for `checkout.session.completed`. These two paths can race.
- Webhook handles `checkout.session.completed`, `customer.subscription.deleted`, `customer.subscription.updated`. No event-ID dedup.
- `<ProGate>` exists in `components/dashboard/` but is **dead code** — every gated UI inlines its own blur/overlay pattern instead.
- Free-tier gating: `getCourseEquivalencies` returns at most 3 results with school identity nullified (`is_locked=true`); explorer disables school-name search; planner-add and bookmarking are blocked with toasts; pagination is hidden; dashboard "Potential savings" tile shows "Upgrade to find out".
- `<PricingModal>` auto-opens once per browser session for free users (gated by `sessionStorage.pricing_modal_shown`).

### Components
- `auth/google-auth-button.tsx` — Google OAuth button.
- `dashboard/TopNav.tsx`, `MobileNav.tsx`, `FeedbackButton.tsx`, `pricing-modal.tsx`, `ProGate.tsx` (unused).
- `onboarding/client-onboarding-form.tsx` (dynamic-ssr-false wrapper) + `onboarding-form.tsx`.
- `shared/school-search.tsx` — Combobox built on `cmdk` + Radix Popover, with "request support" fallback.

---

## 6. Marketing Site (`apps/web`, port 3000)

Next.js 16.1.3 with `reactCompiler: true`, React 19, App Router, Tailwind v4, `react-simple-maps` for the US college map, Resend for transactional email.

### Pages
- `/` Hero + benefits + capabilities + use cases + CTA.
- `/about` Why Equivly exists, importance, approach, mission.
- `/colleges` Available colleges + interactive US state map + request-college form.
- `/how-it-works` Four-phase walkthrough.
- `/pricing` Free vs Pro plans, comparison table, ROI math, FAQ.
- `/student-paths` Use-case scenarios.
- `/affiliates` Partner program landing; CTA opens the partner modal.
- `/privacy` Static privacy policy (last updated 2026-03-19).
- `/not-found` 404 page.

### Server actions
- `src/app/actions.ts` — `submitPartnerApplication(prevState, formData)`. Zod-validated, inserts into `partner_waitlist`, swallows 23505, fires `sendPartnerWelcomeEmail` via `next/server`'s `after()`.
- `src/app/actions/colleges.ts` — `requestCollegeAction(formData)`. Builds a **service-role Supabase client at module top level** to bypass RLS on `public_college_requests`. Honeypot field `middle_name` enforced via `z.string().max(0)`.

### Email
- `src/lib/resend.ts` exports a Resend client (no key-presence check).
- `src/lib/emails.ts` — `sendWelcomeEmail` (general waitlist; **no callers** since the waitlist provider is commented out) and `sendPartnerWelcomeEmail` (called from `submitPartnerApplication`).

### Components (one-line each)
- **landing/**: `Navbar`, `Hero`, `RealityProblemSolution`, `PlatformCapabilities`, `WhyEquivalencyMatters`, `Benefits`, `WhyStudentsUseEquivly`, `StudentPathsSection`, `CtaSection`, `Footer`.
- **about/**: `AboutHero`, `AboutWhyExists`, `AboutImportance`, `AboutApproach`, `AboutMission`, `AboutCta`.
- **colleges/**: `CollegesHero`, `AvailableColleges` (hard-coded single-entry array for UD), `CollegeMap` (`react-simple-maps` choropleth, only DE marked supported), `RequestCollegeForm`, `WhyItMatters`, `CollegesCta`.
- **how-it-works/**: `HowItWorksHero`, `HowItWorksSteps` (4-step timeline), `HowItWorksCta`.
- **pricing/**: `PricingHero` (defined but unused), `PricingPlans` (Free + Pro with Monthly $9.99 / Semester $29.99 / Annual $69.99 — diverges from `apps/app/src/lib/pricing.ts`), `ComparisonTable`, `PricingROI` ($3,700 savings / 635× ROI hard-coded), `PricingFAQ`.
- **student-paths/**: `StudentPathsHero`, `StudentPathsProblem`, `StudentPathsHelp`, `StudentPathsScenarios`, `StudentPathsCta`.
- **partners/**: `EarningsPotential`, `WhyJoin`, `PartnerForm` (`useActionState` + sonner toasts).
- **privacy/**: `PrivacyHero`, `PrivacyContent`.
- **common/**: `FAQSection` reusable accordion.
- **layout/**: `PageLayout`, `PageHero`, `PartnerModal` (driven by `ModalContext`).

### Notable
- `Navbar` is rendered by `RootLayout`, *and* by `PageLayout`, *and* by some pages directly (`app/page.tsx`, `app/pricing/page.tsx`) — **two Navbars stack on most routes**.
- Every leaf component uses `"use client"` even when there's no interactivity, defeating most of `reactCompiler: true`'s benefit.
- `top-schools.json` exists in `src/lib/` but is never imported.
- All "available colleges" data is hard-coded in components — there's no read from Supabase on the marketing site.

---

## 7. Shared Packages

### `packages/ui` (`@repo/ui`)
Source-only (no build step) shadcn-style primitives over Radix, exported from `src/index.ts`:
`Button`/`buttonVariants` (CVA, distinctive `border-b-4` "stacked" look that collapses on `:active`), `Card` family, `Checkbox`, `Command` (cmdk), `Dialog`, `Input`, `Label`, `Popover`, `RadioGroup`, `Select`, `Separator`, `Sonner` `Toaster`, `Table`, `Tabs`. Plus `cn` in `src/lib/utils.ts` (`clsx` + `tailwind-merge`).

`package.json` has additional Radix and helper deps installed (`accordion`, `dropdown-menu`, `tooltip`, `recharts`, `embla-carousel`, `react-day-picker`, `vaul`, `input-otp`, `zod`) but they're not yet wired into `src/index.ts`. Apps consume the package via `transpilePackages: ["@repo/ui", "@repo/config"]` in their Next config.

### `packages/config` (`@repo/config`)
- **eslint/** — `base.js` (ignores + tseslint recommended), `next.js` (eslint-config-next core-web-vitals + typescript; **does not extend base**), `react.js` (base + `react.version: "detect"`).
- **tailwind/preset.js** — CommonJS preset. Container, `font-sans → var(--font-nunito)`, full shadcn HSL-variable token palette plus custom `warning` and `success` tokens, animations (`accordion-down/up`, custom `fade-in-up`), and `tailwindcss-animate` plugin (variable name typo: `talwindcssAnimate`).
- **typescript/** — `base.json` (strict, bundler resolution, no `noUnused*`) and `nextjs.json` (extends base, adds `next` plugin, `target: es5`, `noEmit`).
- `package.json#exports` advertises `./typescript/react-library` → `./typescript/react-library.json`, but **that file does not exist** — broken export.
- `packages/ui/eslint.config.mjs` re-derives the base config inline rather than importing from `@repo/config/eslint/base` — a missed opportunity for DRY.

---

## 8. Environment, Config, and Quality Gates

- `pnpm install` from the root, then `pnpm --filter web dev` (port 3000) and `pnpm --filter app dev` (port 3001).
- `pnpm --filter ingestion start` runs the ingestion pipeline (uses cloud Supabase by default — be careful).
- Quality gates: `pnpm lint`, `pnpm type-check`, `pnpm build` (the last may need network access because `next/font` fetches Google Fonts at build time).
- `apps/app/.env.local` is **tracked in the repo** with what look like real Supabase service-role, Stripe, Mapbox, Resend, Viral Loops, and College Scorecard keys. See §10 for the full list of issues — this is the most urgent.

Required env vars across the workspaces include: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_API_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PRICE_*`, `MAPBOX_API_KEY` (currently leaked client-side), `RESEND_KEY`, `COLLEGE_SCORECARD_API_KEYS` (comma-split), `OPENAI_API_KEY`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL`.

---

## 9. End-to-End Flows (How the Pieces Fit)

**New student arrives →** lands on marketing `/` → clicks Sign Up → bounces to `apps/app` `/register` → email verification → `/auth/callback` → `/onboarding` → 2-step wizard writes `profiles` → `/dashboard`.

**Student searches for a transfer course →** `/explore` (server) loads profile + supports → client `explorer-client.tsx` debounces query → `searchSchoolCourses(currentSchoolId, q, 'replacement')` → user picks a course → `getCourseEquivalencies(courseId, mode, filters, page)` returns paginated, filtered, sorted equivalencies (free users get redacted top-3). Each row shows the source school, computed savings (`(targetCost - sourceCost) * 3`), and Bookmark / Add-to-Planner actions.

**Student adds an equivalency to their plan →** `/planner` → `addPlannedCourse(semesterId, course)` writes `user_planned_courses` with `equivalency_id` → planner client computes total/transfer/courses tallies.

**Student upgrades to Pro →** Pricing modal or Settings → `createCheckoutSession(tierId)` → Stripe Checkout → returns to `/settings?session_id=...` → settings page **inline writes `plan="pro"`** → Stripe webhook *also* writes `plan="pro"` (potential race). Going forward, free-tier gating disappears in `getCourseEquivalencies`, explorer, planner, and dashboard.

**Behind the scenes, ingestion populates the matrix →** `apps/ingestion/src/ud/index.ts` scrapes UD for every state, builds source-school + UD course rows, batch-inserts deterministic equivalency groups, and (in parallel) enriches each school via College Scorecard + an OpenAI fallback for fuzzy name matching.

**Marketing intake →** `/colleges` "request college" form → service-role insert into `public_college_requests`. `/affiliates` "partner program" form → SSR-cookie insert into `partner_waitlist` + Resend welcome email via `after()`.

---

## 10. Notable Patterns and Code Smells (consolidated)

**Security / secrets**
- `apps/app/.env.local` is committed and contains live-looking secrets (Supabase service-role, Stripe, Mapbox, Resend, etc.). Add to `.gitignore` and **rotate every key immediately**.
- `apps/app/src/app/(dashboard)/school/[id]/page.tsx` passes `process.env.MAPBOX_API_KEY` (a server-only var name) as a prop into a `"use client"` component, so it ships in the page payload. Rename to `NEXT_PUBLIC_MAPBOX_API_KEY` (acknowledging it's public) or proxy tile requests server-side.
- Free-tier gating lives only in server actions (`getCourseEquivalencies` redacts rows). The underlying `course_equivalencies`, `courses`, and `schools` tables grant **public read** via RLS. A motivated client with the anon key (which is in the bundle) can call PostgREST directly and bypass the redaction. Either move plan-tier enforcement into RLS row/column rules, or move sensitive joins into a security-definer RPC.
- Two Stripe activation paths (settings inline + webhook) can race and write inconsistent `stripe_customer_id` values. Pick one source of truth — recommend the webhook + Realtime polling on the settings page.
- Webhook does not verify event idempotency (no event-ID dedup table) and does not consider `cancel_at_period_end` for `customer.subscription.updated`.

**Data model / app-server boundary**
- `getCourseEquivalencies` fetches up to 1000 rows and filters/sorts/paginates **in Node**. For popular courses this is wasteful and not deterministic across requests — replace with a Postgres view or RPC.
- `searchSchoolCourses` and `searchSchoolEquivalencies` interpolate user input into PostgREST `or(...ilike....)` strings. `,` and `)` characters can break the filter or alter parsing — sanitize or move to RPCs with bound params.
- Same school-name + `is_supported` lookup runs on `dashboard`, `bookmarks`, `explore`, `planner`, `getProfile`, plus the `(dashboard)` layout. Consolidate into one query or a view.
- The savings formula `(targetCost - sourceCost) * 3` is duplicated across `dashboard/page.tsx`, `bookmarks-client.tsx`, `explorer-client.tsx`, and the equivalencies sort. Extract a shared util.
- `course_equivalencies` upsert in ingestion uses `ignoreDuplicates: true` on `(source, target, group_id)`, so changes to `equivalency_type` or `review_year` from the source matrix are silently dropped on re-runs.

**Pricing inconsistency**
- `apps/app/src/lib/pricing.ts` lists Pro at **$4.99/$14.99/$39.99**.
- `apps/web/src/components/pricing/PricingPlans.tsx` shows Pro at **$9.99/$29.99/$69.99** and `PricingROI.tsx` quotes "$3,700 savings" / "635× ROI". The marketing site and the dashboard advertise different prices.

**Type safety**
- Pervasive `any` in dashboard server-action consumers — Supabase joined responses are repeatedly cast as `any`. The benefits of zod and Supabase types are largely thrown away.
- All auth pages declare their `useActionState` callback as `(prevState: any, formData: FormData) => …`.

**Onboarding**
- `student_type` and `use_case` are hard-coded to `COLLEGE` / `SAVE_MONEY`, but the rest of the codebase has commented-out UI that branches on `TRANSFER` / `EXPLORE` / etc. Either remove the dead branches or expose the choice in onboarding.

**Dead / unused code**
- `<ProGate>` component (`apps/app/src/components/dashboard/ProGate.tsx`) is never imported.
- `verifyCheckoutSession` server action (`apps/app/src/app/actions/stripe.ts`) is never called.
- `signout()` server action is never called — UI signs out via the browser client.
- `WaitlistProvider` / `WaitlistModal` and the affiliates + pricing nav links are commented out in `apps/web/src/app/layout.tsx`, `Navbar.tsx`, `Footer.tsx`.
- `sendWelcomeEmail` (general waitlist) has no callers.
- `top-schools.json` in `apps/web/src/lib/` is never imported.
- `PricingHero.tsx` is defined but unused (the page re-creates it via `PageHero`).
- `@google/genai` is in `apps/ingestion/package.json` but never imported.
- `legacy` `insertEquivalencyGroup` and single-row `upsertCourse` in `apps/ingestion/src/ud/upsert.ts` are unused.
- `parseSchools.ts` duplicates parsing logic from `fetchSchools.ts` and imports `normalizeSchoolName` without using it.
- `ingestion/src/config.ts` declares `timeoutMs` and `retryLimits` that are never wired in.

**Ingestion robustness**
- No global rate limit on the UD scraper; cookie sessions not reused across helpers.
- Retries only fire on Postgres `40P01` and HTTP 500 — connection resets, 429, 502/503 fall through.
- `logger.ts` truncates the log file on every module load — running `manual_enrichment.ts` while the main pipeline runs will wipe its log.

**Marketing UX / accessibility**
- `Navbar` mounts twice (sometimes three times) per page.
- Most "client components" on the marketing site have no interactivity and could be RSC.
- `FAQSection` lacks `aria-expanded`/`aria-controls`. `CollegeMap` regions aren't keyboard-focusable and have no `aria-label` — unusable without a mouse.
- Honeypot fields use Zod `max(0)` which surfaces a generic validation error rather than silently 200-OK; consider returning success regardless.
- Mobile-menu button label says "Open menu" even when menu is open.

**Monorepo / config nits**
- `packages/config/typescript/react-library.json` exported but missing.
- `packages/config/tailwind/preset.js` variable typo `talwindcssAnimate`.
- Two migrations share the `010_` prefix.
- Per-app READMEs are still the unmodified `create-next-app` template.
- `packages/ui/eslint.config.mjs` re-derives the base config rather than importing from `@repo/config`.

---

## 11. Suggested Next Steps (Punch List, Priority Order)

1. **Today**: Remove `apps/app/.env.local` from git, add to `.gitignore`, create `.env.example`, **rotate every leaked secret** (Supabase service role, Stripe live, Resend, Mapbox, Viral Loops, Scorecard).
2. Move free-tier enforcement into Postgres (RLS row/column rules or security-definer RPCs) so the anon key + bundle can't bypass it.
3. Reconcile the two pricing tables (`apps/app/src/lib/pricing.ts` vs `apps/web/src/components/pricing/`).
4. Pick a single Stripe activation path (recommend webhook), and add event-ID idempotency.
5. Replace in-Node filter/sort/paginate in `getCourseEquivalencies` with a Postgres view or RPC; sanitize PostgREST `or(...ilike...)` user input.
6. Decide what `student_type` / `use_case` mean — either expose them in onboarding or delete the dead branches.
7. Fix the Mapbox token leak (rename to `NEXT_PUBLIC_*` or proxy tiles).
8. Delete dead code (`ProGate`, `verifyCheckoutSession`, `signout`, `WaitlistProvider`, `top-schools.json`, `PricingHero`, `@google/genai`, parse-school dup, legacy upsert helpers).
9. Extract the savings math + the school-name+`is_supported` lookup into shared utils.
10. Tighten ingestion robustness: per-host rate limit, reuse cookie sessions per state, broaden retry triggers, switch equivalency upsert to `onConflict` with explicit column updates so re-runs reflect matrix changes.
11. Fix double-mounted `Navbar` and unnecessary `"use client"` markers on the marketing site.
12. Write per-app READMEs and expand the root README with architecture notes (or keep this file as the architecture doc).
