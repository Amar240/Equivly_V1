# EQUIVLY — MASTER BUILD PLAN

**Phase 1: Student Platform on AWS, B2B2C model, UD as first live school**

Author: Amarnath (technical co-founder), with engineering plan synthesis
Date: May 2026
Status: Authoritative. This document supersedes all prior implementation docs.

---

## 0. How To Read This Document

This is the single source of truth for what we are building, in what order, on what stack, with what data, on what timeline. Every decision in here is justified — when something later in the doc seems strange, look back at the principles in Section 2 and the stack decisions in Section 5.

Read it linearly the first time. After that, the table of contents below is the index.

**Sections**:
1. North Star — where this lands at end of Year 1, Year 2, Year 5
2. Operating principles — non-negotiables for the build
3. Code audit recap — what's there now, what's keepable, what's wrong
4. The target system (Phase 1 scope)
5. Tech stack — final decisions with rationale
6. AWS architecture — the system diagram in words
7. Data model — schema additions, deletions, new tables
8. Data required from each school — per-school onboarding bundle
9. Ingestion operating model — CSV → live in under an hour
10. AI architecture — every AI feature, model choice, prompt pattern, guardrails
11. Phase 1 roadmap — week-by-week, 16 weeks
12. The first 30 days — day-by-day
13. DevOps, CI/CD, observability
14. Security & compliance — FERPA, SOC 2 path, pilot MOU
15. Institutional sales — what the demo shows, what IT review needs
16. Phase 2 sketch — registrar + advisor dashboards
17. Phase 3 sketch — five-layer expansion
18. Open decisions that need your input
19. Success metrics & KPIs
20. Reading order for the team

---

## 1. The North Star

**6 months from now (Nov 2026):** UD is live with the full Phase 1 platform. 200+ active students. Two more pilot schools signed (free), at least one of them live. AP/IB/CLEP lookup is the proof point that closed the second pilot. Internal CSV admin tool is operational. We have one detailed UD case study with usage data and a measured staff-time reduction number.

**12 months from now (May 2027):** 5-10 paying contracts at $15K-$30K average. ARR in the $150K-$250K range. Phase 2 (advisor + registrar dashboards) is in active development, designed from real institutional interviews conducted during the pilots. CourseWise still hasn't built a commercial sales engine. We are the only end-to-end platform in the market.

**3 years from now (May 2029):** 50-100 paying schools. Phase 3 layered products (transcript delivery, enrollment intelligence) live at the largest 10-20 customers. Combined ARR $5M-$15M. Acquisition conversations starting at 5x-10x multiple. Or we keep going.

The wedge is course equivalency. The ceiling is the entire transfer-credit lifecycle plus enrollment intelligence and credential mobility infrastructure for U.S. higher education.

---

## 2. Strategic Operating Principles

These are the rules. Everything in the rest of this document conforms to them. When a decision is unclear, fall back to these.

**P1 — One platform, many configurations.** Equivly is one codebase. Adding a new school is data and config, not code. If a feature requires per-school code changes, redesign the feature.

**P2 — Build Phase 1 completely before touching Phase 2.** The institutional dashboards (advisor, registrar) are built only after 2-3 schools are live on the student platform and have given real feedback. Designing Phase 2 from imagination is the single biggest waste-of-time risk.

**P3 — Students are always free. Schools always pay.** No student-paying tier ever. No "freemium." No upsell. Stripe goes in the trash. The B2B contract is the only revenue source until Phase 3 layered products.

**P4 — AI recommends, humans decide.** Every AI feature has confidence scores, full reasoning shown, and an audit log. No net-new equivalency decision is made by AI alone. This is non-negotiable for institutional sales.

**P5 — Institution-scoped data only.** No cross-institution data leakage. UD's equivalency table is never shown to a Penn State student in their search results unless Penn State is also a partner with explicit data-sharing terms.

**P6 — The savings angle lives on the student side, never on the institutional pitch.** Registrars do not want to license a platform that "sends our students elsewhere." The institutional pitch is staff-time savings + credit loss prevention + retention. Two messages, one platform.

**P7 — Speed is the moat.** CourseWise has 12-18 months before a real commercial engine. We ship.

**P8 — Depth at 10 schools beats breadth at 50.** Don't onboard schools we can't serve well. Two CSV refreshes per year, real configuration support, real demos. This is what makes the second and third product sales nearly automatic.

**P9 — Every feature must work without internet to the school's SIS.** Phase 1 has zero SIS integrations. We are a website plus a CSV. IT departments cannot block us by saying "no integration approved."

**P10 — The codebase tells the truth.** No dead code paths, no commented-out features, no unused dependencies. Quality compounds; debt compounds faster.

---

## 3. What You Have Today — Code Audit Recap

You have a Next.js + Supabase monorepo with:

- **`apps/app`** — Next.js 16 student dashboard with auth, onboarding, dashboard, explore, bookmarks, planner, school profile, settings.
- **`apps/web`** — Next.js 16 marketing site.
- **`apps/ingestion`** — TypeScript pipeline scraping the UD transfer matrix and enriching with College Scorecard data. ~200 students currently using the platform.
- **`packages/ui`** — shared shadcn/Radix primitives.
- **`packages/config`** — shared eslint, tailwind, tsconfig.
- **Supabase** — 14 migrations, RLS policies, schools/courses/equivalencies/aliases data model.

**What survives the pivot (most of it):**
- Data model: `schools`, `school_aliases`, `school_sources`, `courses`, `course_equivalencies` are correctly shaped. Deterministic MD5 group_id idempotency in ingestion is well-engineered.
- Auth scaffolding (Supabase SSR + middleware).
- School search with alias matching.
- Course/equivalency search logic (after redaction is removed).
- Bookmarks (rename to "saved courses").
- Semester planner foundation.
- Profile + onboarding scaffolding (needs the new student-type router).
- UD scraping pipeline (continues to populate UD-only matrix; will graduate to "legacy" as we move to CSV-by-email).

**What gets deleted (B2C-only scaffolding):**
- All Stripe code: `apps/app/src/lib/stripe.ts`, `lib/pricing.ts`, `app/api/stripe/webhook/route.ts`, `app/actions/stripe.ts`, settings-page checkout-verification logic.
- `<ProGate>` component (already dead).
- `<PricingModal>` component and its sessionStorage trigger.
- `FREE_LIMIT = 3` redaction in `getCourseEquivalencies` and the `is_locked` plumbing.
- Marketing site: `/pricing` page, `PricingPlans`, `PricingHero`, `PricingROI`, `PricingFAQ`, `ComparisonTable`.
- Marketing site: `/affiliates` page, `PartnerForm`, `EarningsPotential`, `WhyJoin`, `PartnerModal`, `ModalContext`.
- Marketing site: commented-out waitlist provider.
- Database: `plan`, `stripe_customer_id`, `stripe_subscription_id` columns from `profiles` (migration writes to drop them).
- Database: `partner_waitlist` table (or repurposed for institutional contact leads — see §15).

**What's net-new for Phase 1:**
- Per-school configuration system (multi-tenant config, not multi-tenant infra).
- Step-by-step guidance state machine + auto-populating checklist.
- Pre-approval warning surfaced on every search result.
- In-state vs out-of-state filter on results.
- "Where are you coming from?" four-audience router on signup.
- AP/IB/CLEP data model + ingestion + lookup interface.
- AI degree audit parser (Stellic PDF first).
- Semester planner ↔ degree audit connection.
- College Scorecard estimator UI for unserved schools.
- Internal CSV admin ingestion tool.
- Audit log for every AI suggestion and every administrative action.
- Per-school branding (logo, colors, name in the UI).
- Institutional landing page for `apps/web` (the registrar pitch).

**What's broken or risky in the current code (separate from the pivot):**
- `apps/app/.env.local` is committed with real-looking secrets (rotate everything; untrack the file).
- `MAPBOX_API_KEY` is passed from server env to a client component on `/school/[id]` (token leaks in page payload).
- Free-tier gating lives only in server actions; underlying tables grant public read via RLS — a determined client with the anon key can bypass redaction. This goes away naturally when we delete the gating, but the *RLS posture* must still be correct for Phase 2 institutional features.
- `getCourseEquivalencies` filters/sorts/paginates 1000 rows in Node — this needs to become a Postgres view or RPC before the platform serves more than UD.
- Search actions interpolate user input into PostgREST `or(...ilike....)` strings without sanitization.
- `course_equivalencies` ingestion uses `ignoreDuplicates: true`, so changes to `equivalency_type` or `review_year` from a re-scrape are silently dropped. Switch to upsert-on-conflict with explicit column updates.
- README files in `apps/app` and `apps/web` are still create-next-app boilerplate.

These are all addressed in the Week 0/Week 1 cleanup section below.

---

## 4. The Target System — Phase 1

### 4.1 What Gets Built

The Phase 1 platform is a B2B2C web application where any U.S. college student can sign up at equivly.com, identify themselves as one of four student types, select their (loaded or unloaded) school, and use a configured-per-school experience that guides them end-to-end through the course equivalency and transfer credit process.

When a school is loaded, the experience is tailored — their courses, their equivalencies, their AP/IB/CLEP charts, their step-by-step guidance with their actual links, their cost per credit. When a school is not loaded, the student gets a College Scorecard-based estimator and a silent waitlist signup.

The platform serves four student audiences from one codebase:

1. **Currently enrolled students** — Find approved equivalents at community colleges. Get pre-approval. Track the credit through to posting.
2. **Incoming transfer students** (from CC or another four-year) — See how their completed credits will apply before they arrive.
3. **Community college students** — Plan which CC courses transfer to their target degree.
4. **High school students** — Look up AP/IB/CLEP equivalencies by admit year before they arrive.

### 4.2 What Does NOT Get Built (Phase 1 No-Go List)

If anyone proposes building any of these in Phase 1, the answer is no. Period.

- Registrar evaluation queue or intake workflow
- Advisor caseload dashboard or student visibility view
- AI-assisted matching for unarticulated courses (the registrar feature, not the student feature)
- Faculty reviewer routing or inbox
- Admin analytics dashboard for institutional staff
- Any form of SIS integration (Banner, Workday, Colleague, PeopleSoft)
- White-label deployments or per-school subdomains (`udel.equivly.com`)
- Single Sign-On (SAML, Shibboleth, Cognito federated) — not in Phase 1
- Native mobile apps
- Transcript delivery (Phase 3)
- Enrollment intelligence analytics (Phase 3)
- Financial aid optimization (Phase 3)
- Anything paid by students (deleted, not deferred)

### 4.3 The Four Student Audiences — Experience Matrix

| Audience | Onboarding | Primary feature | Output |
|---|---|---|---|
| Currently enrolled | School + year | Search + pre-approval + checklist | Take CC course, pre-approval done, transcript posted |
| Incoming transfer (CC → 4yr) | Source + destination + courses | Equivalency map + degree-fit | Knows what counts and what doesn't before arrival |
| Incoming transfer (4yr → 4yr) | Source + destination + courses | Equivalency map + degree-fit | Same as above |
| High school w/ exam credit | Destination + exam scores | AP/IB/CLEP lookup | Knows what credits they'll receive |

### 4.4 The Six Phase 1 Features (Build Order)

In order. Each one depends on the previous being stable.

1. **Complete the current student journey** — step-by-step guidance for each school, auto-populating checklist driven by user state, pre-approval warning on every result, in-state vs out-of-state filter
2. **AP/IB/CLEP lookup** — AI-parsed exam credit data by admit year; instant search interface
3. **Unified incoming student flow** — single entry point routing all four student types
4. **AI-powered degree audit upload and parser** — Stellic PDF first, then expandable to other systems
5. **Semester planner upgrade** — connected to degree audit, savings per planned course
6. **College Scorecard savings estimator** — for unserved schools

---

## 5. Tech Stack — Final Decisions

This section tells you exactly what we're using for every layer, and *why*. Every choice is explicit.

### 5.1 The Stack at a Glance

| Layer | Choice | Status |
|---|---|---|
| **Frontend framework** | Next.js 16 (App Router) | Already in place |
| **UI components** | Radix + shadcn-style (`@repo/ui`) + Tailwind v4 | Already in place |
| **Hosting (web + app)** | AWS Amplify Hosting (Next.js native) | New — migrate from current Supabase-adjacent hosting |
| **Compute (background)** | AWS Lambda + Step Functions | New |
| **PDF / document AI** | Amazon Bedrock + Amazon Textract | New |
| **LLM provider** | Amazon Bedrock — Claude Sonnet 4.6 + Claude Haiku 4.5 | New |
| **Embeddings** | Amazon Titan Text Embeddings V2 | New |
| **Vector search** | `pgvector` extension on Postgres (start), Amazon OpenSearch Serverless (scale) | New |
| **Database** | Supabase Postgres (Phase 1) → Amazon RDS Postgres (Phase 2 migration) | Hybrid |
| **Auth** | Supabase Auth (Phase 1) → add Amazon Cognito for SAML SSO (Phase 2) | Hybrid |
| **Storage (PDFs, CSVs, transcripts)** | Amazon S3 | New |
| **Email (transactional)** | Resend (keep for now) | Already in place |
| **Email (high-volume, eventually)** | Amazon SES | New, optional |
| **CDN** | Amazon CloudFront (in front of Amplify) | New |
| **Maps** | Mapbox GL JS (paid token, server-proxied) | Already in place, fix token leak |
| **Monitoring** | CloudWatch + Sentry | New |
| **Error tracking** | Sentry | New |
| **Analytics** | PostHog (self-hosted on AWS later) or Plausible | New |
| **CI/CD** | GitHub Actions → AWS deploy | New |
| **IaC** | AWS CDK (TypeScript) | New |
| **Secrets** | AWS Secrets Manager | New |
| **Package manager** | pnpm 9.15.4 | Already in place |
| **Build orchestration** | Turborepo | Already in place |
| **Language** | TypeScript everywhere | Already in place |
| **Validation** | Zod | Already in place |
| **Forms** | react-hook-form + Zod | Already in place |
| **State (client)** | React 19 + server actions, no Redux | Already in place |
| **Testing** | Vitest (unit) + Playwright (e2e) | New |
| **Lint/format** | ESLint 9 (flat config) + Prettier | Already in place |

### 5.2 Detailed Choices with Rationale

**Why keep Next.js 16 + Supabase for Phase 1 and migrate later, instead of going AWS-native from day one?**

Three reasons:

1. **Velocity.** You have a working app with auth, RLS, real users. Migrating to RDS + Cognito + a custom auth flow before you have your first paying contract is months of work that delivers zero customer value.
2. **Risk.** Supabase is hosted on AWS (Northern Virginia and other regions). The substrate is the same. The wrapper is what you're trading.
3. **Optionality.** When you have your first institutional buyer who insists on "vendor data residency under your AWS account" (this will happen at some point — large state systems care about this), you migrate then, with a real reason and a paying contract motivating the work. Not now.

The migration path is documented in §5.3.

**Why AWS Amplify Hosting and not Vercel?**

You said AWS. Amplify Hosting natively deploys Next.js with SSR, image optimization, ISR, edge functions, and previews. It runs on Lambda + CloudFront under the hood. It's the AWS-native equivalent of Vercel. The dev experience is 90% as good. The pricing is roughly comparable. You get one bill, one IAM model, one set of compliance docs for SOC 2 / FERPA conversations.

**Why Amazon Bedrock for LLMs?**

Three reasons that all matter for institutional sales:

1. **Data residency story.** Your institutional buyer's IT security team will ask "where does student data go when you call the LLM?" The answer "Amazon Bedrock, in your AWS account, in us-east-1, with no model training on your data" is dramatically easier to get past procurement than "OpenAI's API." Anthropic's models on Bedrock are functionally the same Claude you'd hit on api.anthropic.com but the contract terms and the data flow path are different.
2. **One vendor.** You're already on AWS. Adding Bedrock is an IAM policy. Adding OpenAI is a third-party vendor review for every customer.
3. **Model breadth.** Bedrock gives you Claude (Anthropic), Llama (Meta), Titan (AWS), Mistral, Cohere — all behind one API, with model-by-model pricing and quota controls. You can A/B different models for different features.

For Phase 1: **Claude Sonnet 4.6 for high-quality work** (degree audit parsing, course-description semantic matching) and **Claude Haiku 4.5 for cheap/fast operations** (CSV row classification, prompt-driven search refinement, summarization). Both via Bedrock.

**Why pgvector (start) instead of OpenSearch Serverless?**

You don't have enough vectors yet to justify OpenSearch's $700+/month minimum. UD's full course catalog is ~5,000 courses. Even at 100 schools that's 500K rows — well within pgvector's comfortable range with HNSW indexes. When you cross ~5M vectors or need sub-100ms p99 retrieval at scale, migrate to OpenSearch Serverless or Pinecone. Not before.

**Why Resend (keep) and not SES from day one?**

Resend's developer experience is dramatically better than SES, and you're already using it. Transactional volume in Phase 1 is low (maybe 100 emails/day). When you hit institutional notifications at scale (Phase 3 transcript delivery), add SES alongside Resend, route by email type.

**Why AWS CDK over Terraform?**

CDK lets you write infrastructure in TypeScript, the same language as the rest of the codebase. One language, one set of types, one PR review skillset. CDK has caught up to and in many cases exceeded Terraform's AWS coverage. For an AWS-only shop, it's the right choice.

**Why Sentry and not pure CloudWatch?**

CloudWatch is great for infra metrics and logs. It is bad for "user X hit error Y in component Z with this stack trace and this React component tree." Sentry is purpose-built for the second case. Use both.

**Why Vitest + Playwright?**

Vitest is the modern Jest replacement, faster and ESM-native. Playwright owns the e2e test space — Cypress is no longer the default choice. Both run in CI, both are TypeScript-native.

### 5.3 Stack Migration Plan (Supabase → AWS-native, when and how)

**Trigger to migrate:** First paying customer signing a contract worth ≥ $25K/year that includes a data residency clause specifying "vendor's AWS account, region us-east-1, with documented controls." Or, alternatively, when you're ready to start a SOC 2 Type II audit.

**The migration path:**

1. **DB**: Supabase Postgres → Amazon RDS Postgres (same major version). Use `pg_dump` + `pg_restore`, or Supabase's logical replication to RDS. Keep RLS policies identical. The application code changes are: connection string and the @supabase/supabase-js client → `pg` or `prisma` or keep PostgREST self-hosted.
2. **Auth**: Supabase Auth → Amazon Cognito. This is the hardest part. Cognito user pools support import via CSV with a forced-password-reset flow. Or, run both side-by-side during a transition window.
3. **Storage**: Supabase Storage → S3 directly. Already going to S3 for new uploads in Phase 1, so this is partial.
4. **Edge functions**: Supabase Edge Functions → Lambda. We're not relying on Edge Functions in Phase 1, so this is mostly free.
5. **Realtime**: Supabase Realtime → AWS AppSync (GraphQL subscriptions) or self-hosted Soketi. Probably not needed in Phase 1.

Estimated migration effort: 6-10 engineer-weeks. Schedule it for when there is a paying contract justifying the effort.

---

## 6. AWS Architecture (Phase 1)

### 6.1 The System in Words

Picture three layers:

**Edge layer**: Amazon CloudFront sits in front of everything. It serves static assets, caches HTML where appropriate, and forwards dynamic requests to the application origin. Custom domain `equivly.com` and `app.equivly.com` are CloudFront distributions backed by AWS Certificate Manager (ACM).

**Application layer**: AWS Amplify Hosting runs both Next.js apps (`apps/web` for the marketing/institutional site at `equivly.com`, `apps/app` for the authenticated student app at `app.equivly.com`). Amplify executes SSR via Lambda@Edge for instant routes and Lambda for longer-running server actions. Build pipelines are wired to GitHub: `main` deploys to production, `staging` deploys to staging, every PR gets a preview URL.

**Data and AI layer**:
- Postgres (Supabase in Phase 1; RDS in Phase 2) holds the relational data.
- Amazon S3 holds raw uploads — degree audit PDFs, school-supplied CSVs, exported transcripts.
- Amazon Bedrock provides all LLM and embedding inference. Used by:
  - Degree audit parser (Bedrock Claude Sonnet, called from a Lambda triggered by S3 PutObject)
  - AP/IB/CLEP CSV parser (Bedrock Claude Haiku, called from a Lambda triggered by the admin tool)
  - Semantic course matching (Bedrock Titan embeddings, computed at ingest time, stored in pgvector)
- Amazon Textract is the first pass on PDFs (extracts structured text and tables) before Bedrock parses semantics.
- AWS Step Functions orchestrate multi-step AI pipelines (e.g., degree audit upload → Textract → Bedrock → match-against-equivalencies → planner-population).
- AWS Secrets Manager holds API keys, third-party tokens, and DB credentials.
- AWS Systems Manager Parameter Store holds per-school configuration where needed.

**Observability**: CloudWatch logs all Lambda + Amplify execution. CloudWatch Metrics + alarms wire to SNS → email/Slack on incidents. Sentry captures application errors with stack traces and user context.

**Security**: AWS WAF in front of CloudFront with managed rule sets (OWASP Top 10, anonymous-IP, bot control). All S3 buckets are private. All Lambdas run in least-privilege IAM roles. PII in S3 is encrypted with SSE-KMS using a customer-managed key.

### 6.2 Compute & API Layer

| Component | Service | Why |
|---|---|---|
| Marketing site (SSR) | AWS Amplify Hosting (Next.js) | Native Next.js, easy CI/CD, integrated with CloudFront |
| Student app (SSR) | AWS Amplify Hosting (Next.js) | Same |
| Server actions | Lambda (via Amplify) | Serverless scaling, pay-per-use |
| Degree audit parser | Lambda + Step Functions | Long-running (up to 15 min), needs orchestration with Textract + Bedrock |
| CSV ingestion validator | Lambda (triggered by S3 PutObject) | Event-driven, atomic |
| Equivalency RPC (replaces in-Node filter/sort) | Postgres function or Supabase Edge Function | Push computation to the DB |
| Search RPC (sanitized) | Postgres function | Bound parameters, no string interpolation |
| Background batch jobs (e.g., re-embed all course descriptions) | Lambda + EventBridge schedule | Runs nightly, doesn't block users |

### 6.3 Data Layer

Three storage targets:

**Relational (Postgres)** — All structured business data:
- Schools, school_aliases, school_sources, school_configurations, school_branding
- Courses, course_equivalencies, ap_ib_clep_charts, ap_ib_clep_credits
- Profiles, user_semesters, user_planned_courses, saved_courses, user_notes
- Step-by-step guidance content per school, per audience
- Audit logs (with retention policy)
- Vectors via pgvector for semantic course matching

**Object (S3)** — Unstructured/large files:
- Bucket `equivly-school-data` — CSVs uploaded via the admin tool, with versioning enabled
- Bucket `equivly-student-uploads` — degree audit PDFs uploaded by students, encrypted with SSE-KMS, lifecycle policy to delete after 90 days unless flagged
- Bucket `equivly-public-assets` — school logos, marketing imagery, served via CloudFront
- Bucket `equivly-backups` — DB snapshots, log archives, with Glacier transition after 30 days

**In-memory (caching)** — for Phase 1, none needed. When traffic warrants it, add ElastiCache Redis for session-level caching of school configuration. Don't pre-optimize.

### 6.4 AI / ML Layer

See §10 for the full AI architecture. At the architecture level:

- All LLM calls go through Amazon Bedrock (no direct OpenAI/Anthropic API integration in production code).
- All embeddings via Bedrock (Titan Text Embeddings V2).
- All PDF text extraction via Amazon Textract.
- All AI pipelines orchestrated as Step Functions state machines so failures, retries, and timeouts are handled at the platform level, not in application code.
- Every AI inference is logged with: input hash, model used, output, confidence score, downstream human action (accepted / overridden / ignored). This is the audit trail for institutional review.

### 6.5 Storage Layer

S3 bucket structure:

```
equivly-school-data/
  raw/{school_id}/{yyyy-mm-dd}/equivalencies-{version}.csv
  raw/{school_id}/{yyyy-mm-dd}/ap-ib-clep-{version}.csv
  raw/{school_id}/{yyyy-mm-dd}/guidance-content-{version}.json
  validated/{school_id}/{yyyy-mm-dd}/equivalencies-{version}.json
  failed/{school_id}/{yyyy-mm-dd}/equivalencies-{version}.csv  # validation failures

equivly-student-uploads/
  degree-audits/{user_id}/{upload_id}.pdf
  parsed/{user_id}/{upload_id}.json

equivly-public-assets/
  school-logos/{school_id}.png
  brand/...

equivly-backups/
  postgres/{yyyy-mm-dd}/snapshot.dump
  logs/...
```

All buckets:
- Server-side encryption: SSE-KMS, customer-managed keys
- Versioning: enabled on `school-data` and `backups`
- Public access: blocked at bucket level
- Lifecycle: 90 days retention on `student-uploads/parsed`, 30 days transition to Glacier on `backups`

### 6.6 Auth Layer

Phase 1: Supabase Auth (kept as-is). Email/password + Google OAuth. Magic links optional.

Phase 2 additions when needed:
- Amazon Cognito for SAML SSO (so partner schools can have students log in with their school credentials)
- The two auth systems coexist via federated identity — Supabase as the home auth, Cognito as the SAML IdP integration

### 6.7 Networking & Edge

For Phase 1: no VPC. Lambdas reach Postgres over the public internet using mTLS-equivalent (TLS + connection-string credentials in Secrets Manager). This is fine for the volume and substantially simpler.

When the first SIS integration happens (Phase 2+), introduce a VPC with private subnets, NAT gateways, and PrivateLink to school networks where required.

### 6.8 Observability

**Logs:**
- All Lambda logs → CloudWatch Logs (auto)
- All Amplify build/deploy logs → CloudWatch Logs (auto)
- Application logs structured as JSON, includes `requestId`, `userId`, `schoolId`, `feature`
- Retention: 30 days hot, 1 year archived to S3

**Metrics:**
- CloudWatch Metrics: Lambda duration, errors, throttles; CloudFront cache hit rate; RDS/Postgres CPU, connections, replication lag; Bedrock invocation count, token usage, latency; Step Functions success rate
- Custom metrics: searches per school per day, equivalencies returned, degree audit uploads, AI confidence distribution, CSV ingestion latency

**Alarms (page on-call when triggered):**
- Lambda error rate > 1% over 5 min
- p95 server-action latency > 2s over 10 min
- Bedrock 4xx/5xx > 10/min
- Step Functions state-machine failure
- DB connection pool exhausted
- S3 PutObject failure
- Authentication failure spike (possible attack)

**Tracing:**
- AWS X-Ray on Lambda for distributed tracing
- Sentry for frontend + backend error tracing with sourcemaps

### 6.9 Security Posture

See §14 for full FERPA/SOC 2 plan. Architecture-level posture:

- **Identity:** All AWS access via SSO (AWS Identity Center). No long-lived IAM access keys for humans.
- **Secrets:** All in AWS Secrets Manager. Lambdas pull at cold start via execution role.
- **Encryption at rest:** RDS, S3, EBS, all KMS-encrypted. Customer-managed key for student PII buckets.
- **Encryption in transit:** TLS 1.2+ enforced everywhere. ACM-issued certs.
- **Network:** WAF managed rules + custom rules (rate limiting, IP allow/deny for admin endpoints).
- **Audit:** CloudTrail logs every API call across the AWS account. Stored in a separate "log archive" account.
- **Backups:** Automated daily snapshots. Tested restore quarterly.
- **Vulnerability scanning:** GitHub Dependabot + Snyk on the codebase. ECR image scanning where applicable.
- **Penetration testing:** Annual. Probably first one in Q1 2027 ahead of SOC 2 audit.

---

## 7. Data Model

### 7.1 Tables That Stay (with possible minor changes)

- `profiles` — drop Stripe columns; add fields per §7.3
- `schools` — keep all Scorecard columns; add `branding` and `is_partner_school` fields (see §7.3)
- `school_aliases` — keep
- `school_sources` — keep
- `courses` — keep
- `course_equivalencies` — keep; consider adding `effective_date_start` and `effective_date_end` (currently only `review_year`)
- `school_demand` — keep, this is now the unserved-school waitlist
- `user_bookmarks` — rename to `saved_courses` (or keep; cosmetic)
- `user_semesters` — keep
- `user_planned_courses` — keep
- `user_notes` — keep, repurpose as the auto-populating checklist driver
- `user_feedback` — keep

### 7.2 Tables That Go (B2C-only)

These get dropped in a migration:
- `partner_waitlist` — repurpose as `institutional_leads` if useful, otherwise drop
- (No other tables to drop; the marketing-side `general_waitlist` and `public_college_requests` can stay as low-volume institutional intake tables)

Columns dropped from `profiles`:
- `plan`
- `stripe_customer_id`
- `stripe_subscription_id`

### 7.3 New Tables for B2B2C

```sql
-- Per-school configuration: everything that varies between schools
create table public.school_configurations (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null unique references public.schools(id) on delete cascade,
  is_active boolean not null default false,        -- show in school search
  is_pilot boolean not null default false,         -- internal flag
  contract_starts_at date,
  contract_ends_at date,
  cost_per_credit_in_state numeric(10,2),
  cost_per_credit_out_of_state numeric(10,2),
  transfer_matrix_url text,
  pre_approval_form_url text,
  advisor_booking_url text,
  transcript_submission_url text,
  registrar_email text,
  registrar_phone text,
  degree_audit_system text,                       -- 'stellic', 'degreeworks', etc.
  notes_for_students text,
  brand_primary_color text,
  brand_secondary_color text,
  logo_url text,                                   -- points to S3 public asset
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Step-by-step guidance content, per school, per audience
create table public.guidance_steps (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  audience text not null,                          -- 'enrolled' | 'incoming_cc' | 'incoming_4yr' | 'highschool'
  step_order smallint not null,
  step_key text not null,                          -- 'find_equivalent' | 'pre_approval' | 'enroll_at_cc' | 'complete' | 'request_transcript' | 'submit_transcript' | 'confirm_posted'
  title text not null,
  description text not null,
  action_label text,                               -- 'Book advisor', 'Request pre-approval'
  action_url text,                                 -- school-specific link
  estimated_duration_text text,                    -- 'Usually 1-2 weeks'
  prerequisites text[],                            -- array of prior step_keys
  created_at timestamptz not null default now(),
  unique (school_id, audience, step_order)
);

-- Per-user state in the guidance state machine
create table public.user_guidance_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  saved_course_id uuid references public.user_bookmarks(id) on delete cascade,
  step_key text not null,
  status text not null,                            -- 'pending' | 'in_progress' | 'completed' | 'skipped'
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, saved_course_id, step_key)
);

-- AP/IB/CLEP equivalency charts
create table public.exam_credit_charts (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  exam_type text not null,                         -- 'AP' | 'IB' | 'CLEP'
  exam_name text not null,                         -- 'Calculus AB', 'Higher Level Mathematics', etc.
  admit_year_start smallint not null,              -- 2024 means 2024-2025 academic year
  admit_year_end smallint not null,
  minimum_score smallint not null,
  credit_hours numeric(4,1) not null,
  equivalent_course_id uuid references public.courses(id),
  equivalent_course_code_text text,                -- in case it's a generic equivalent ('GEN ELEC')
  equivalent_course_title text,
  requirement_satisfied text,                      -- 'MATH gen ed', 'ECON major requirement'
  notes text,
  created_at timestamptz not null default now(),
  unique (school_id, exam_type, exam_name, admit_year_start, minimum_score)
);

-- Degree audit upload + parser results
create table public.degree_audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  school_id uuid references public.schools(id),
  major text,
  catalog_year smallint,
  s3_key text not null,                            -- pointer to PDF in S3
  upload_status text not null default 'uploaded', -- 'uploaded' | 'parsing' | 'parsed' | 'failed'
  parse_status text,
  parse_started_at timestamptz,
  parse_completed_at timestamptz,
  parsed_at timestamptz,
  raw_textract_output jsonb,
  remaining_requirements jsonb,                    -- structured array
  ai_confidence numeric(3,2),
  ai_model text,                                   -- 'claude-sonnet-4-6'
  audit_log_id uuid,                               -- link to ai_inferences row
  created_at timestamptz not null default now()
);

-- Audit log for all AI inferences (P4 principle)
create table public.ai_inferences (
  id uuid primary key default gen_random_uuid(),
  feature text not null,                           -- 'degree_audit_parse' | 'exam_chart_extract' | 'semantic_course_match'
  user_id uuid references public.profiles(id),
  school_id uuid references public.schools(id),
  input_hash text not null,
  input_summary text,                              -- short human-readable
  model text not null,                             -- 'claude-sonnet-4-6' | 'titan-embed-v2' | etc.
  prompt_version text,                             -- internal versioning of prompts
  output jsonb not null,
  confidence numeric(3,2),
  rationale text,
  human_action text,                               -- 'accepted' | 'overridden' | 'ignored' | null
  human_user_id uuid references public.profiles(id),
  human_action_at timestamptz,
  cost_usd numeric(8,4),                           -- track Bedrock cost per inference
  duration_ms integer,
  created_at timestamptz not null default now()
);

create index ai_inferences_feature_created_at on public.ai_inferences (feature, created_at desc);
create index ai_inferences_school_id on public.ai_inferences (school_id);

-- Audit log for administrative actions (data ingestion, school config changes)
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.profiles(id),
  action text not null,                            -- 'csv_upload' | 'school_config_update' | 'school_activated'
  target_school_id uuid references public.schools(id),
  details jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

-- Embeddings for semantic course matching (pgvector)
create extension if not exists vector;

create table public.course_embeddings (
  course_id uuid primary key references public.courses(id) on delete cascade,
  embedding vector(1024),                          -- Titan Text Embeddings V2 default dim
  embedding_model text not null,
  embedding_input_text text,                       -- what we embedded ("MATH 241 Calculus I — Limits, derivatives...")
  created_at timestamptz not null default now()
);

create index on public.course_embeddings using hnsw (embedding vector_cosine_ops);

-- Institutional sales / pilot tracking (replaces partner_waitlist)
create table public.institutional_leads (
  id uuid primary key default gen_random_uuid(),
  school_name text not null,
  contact_name text,
  contact_title text,
  contact_email text,
  contact_phone text,
  outreach_stage text not null default 'cold',    -- 'cold' | 'replied' | 'demo_scheduled' | 'demo_completed' | 'pilot_active' | 'paid' | 'declined'
  notes text,
  source text,                                     -- 'cold_email' | 'inbound' | 'referral'
  outreached_at timestamptz,
  replied_at timestamptz,
  demoed_at timestamptz,
  pilot_started_at timestamptz,
  contract_signed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### 7.4 Per-School Configuration Schema

The `school_configurations` table above is the bulk of it. The "configuration" of a new school is:

1. A row in `schools` (probably already exists from Scorecard ingestion)
2. A row in `school_configurations` with all the URLs, costs, brand, contacts
3. Many rows in `school_aliases` (alternate names students might search for)
4. Many rows in `courses` (the school's catalog)
5. Many rows in `course_equivalencies` (transfer matrix to-and-from)
6. Many rows in `exam_credit_charts` (AP/IB/CLEP for relevant admit years)
7. Many rows in `guidance_steps` (per audience: enrolled, incoming_cc, incoming_4yr, highschool)
8. A logo asset in S3

This is all **data**, not code. Onboarding a school is filling in this data via the admin tool.

### 7.5 AP/IB/CLEP Schema

The `exam_credit_charts` table above. Indexed on `(school_id, exam_type, exam_name, admit_year_start)` for fast lookup. The student enters their school + exam + score + admit year and the search returns matching rows ordered by `minimum_score desc` (so they see the highest-credit option first).

### 7.6 Step-By-Step Guidance Schema

The `guidance_steps` + `user_guidance_state` tables above. Combined, these power the auto-populating dashboard checklist:

- For each `saved_course` a user has bookmarked, the platform looks up the appropriate `guidance_steps` for that user's audience at their school.
- It joins with `user_guidance_state` to determine which steps are pending, in progress, completed.
- The checklist shows the next pending step prominently with the school's actual link as the action.

This is the single feature most likely to convert a registrar in a demo.

### 7.7 Audit Log Schema

`ai_inferences` and `admin_audit_log` above. These are non-negotiable for institutional buyers. Every demo will include "show me an audit log" — even if they don't know to ask, you volunteer it.

---

---

## 8. Data Required From Each School

Every school you partner with — pilot or paid — provides the same bundle. Same template, same process, every time. This is what enables Principle P1 ("one platform, many configurations").

### 8.1 Equivalency Data CSV — Schema

File: `equivalencies-{school}-{yyyy-mm-dd}.csv`

| Column | Type | Required | Example | Notes |
|---|---|---|---|---|
| `source_school_name` | text | yes | `Delaware Technical Community College` | Free-text; we resolve to `school_id` via aliases or create a new row |
| `source_school_state` | char(2) | yes | `DE` | Helps disambiguation |
| `source_course_code` | text | yes | `ACC 105` | Normalized at ingest |
| `source_course_title` | text | yes | `Managerial Accounting` | |
| `target_course_code` | text | yes | `ACCT 208` | The home school's equivalent |
| `target_course_title` | text | yes | `Managerial Accounting` | |
| `credit_hours` | numeric | yes | `3` | |
| `equivalency_type` | text | no | `DIRECT` or `ELECTIVE` | Defaults to DIRECT |
| `effective_date_start` | date | yes | `2024-08-15` | When this equivalency took effect |
| `effective_date_end` | date | no | `2026-05-30` | Blank if still active |
| `notes` | text | no | `Requires C or better` | Optional |

### 8.2 Exam Credit (AP/IB/CLEP) CSV — Schema

File: `exam-credits-{school}-{yyyy-mm-dd}.csv`

| Column | Type | Required | Example |
|---|---|---|---|
| `exam_type` | text | yes | `AP` |
| `exam_name` | text | yes | `Calculus AB` |
| `admit_year_start` | int | yes | `2024` |
| `admit_year_end` | int | yes | `2025` |
| `minimum_score` | int | yes | `4` |
| `credit_hours` | numeric | yes | `4` |
| `equivalent_course_code` | text | yes | `MATH 241` |
| `equivalent_course_title` | text | yes | `Calculus I` |
| `requirement_satisfied` | text | no | `MATH gen ed` |
| `notes` | text | no | |

A school often has multiple charts: one for students admitted 2022-2023, one for 2024-2025, one for 2026-2027. Each chart is its own set of rows with the appropriate `admit_year_start`/`admit_year_end`.

### 8.3 Step-by-Step Guidance Content — JSON

For each audience (`enrolled`, `incoming_cc`, `incoming_4yr`, `highschool`), the school provides ordered steps. Phase 1 schools provide this as a Google Doc or text file; we transcribe into the `guidance_steps` table via the admin tool.

Example for `enrolled` audience at UD:

```json
{
  "school": "University of Delaware",
  "audience": "enrolled",
  "steps": [
    {
      "step_key": "find_equivalent",
      "title": "Find an approved equivalent",
      "description": "Use Equivly to search for community-college courses that transfer to your UD requirement.",
      "action_label": "Search equivalencies",
      "action_url": "https://app.equivly.com/explore",
      "estimated_duration_text": "5 minutes"
    },
    {
      "step_key": "pre_approval",
      "title": "Get advisor pre-approval",
      "description": "Book your advisor and request pre-approval for the course before enrolling.",
      "action_label": "Book your UD advisor",
      "action_url": "https://www.udel.edu/students/registrar/transfer-credit/preapproval",
      "estimated_duration_text": "1-2 weeks",
      "prerequisites": ["find_equivalent"]
    },
    {
      "step_key": "enroll_at_cc",
      "title": "Enroll at the community college",
      "description": "Once pre-approval is granted, register for the course at the source institution.",
      "action_label": "Find CC enrollment instructions",
      "action_url": "https://...",
      "prerequisites": ["pre_approval"]
    },
    { "step_key": "complete", "title": "Complete the course with a passing grade" },
    { "step_key": "request_transcript", "title": "Request an official transcript from the CC" },
    { "step_key": "submit_transcript", "title": "Send the transcript to UD's registrar", "action_url": "https://..." },
    { "step_key": "confirm_posted", "title": "Confirm credit posts to your degree audit" }
  ]
}
```

### 8.4 Branding & URLs

A short form filled out by the school's marketing or registrar contact:

- School name (display name)
- Logo (PNG or SVG, transparent background, ≥ 200x200)
- Primary brand color (hex)
- Secondary brand color (hex)
- Transfer matrix URL (current source of truth on the school's site, for "verify with the official source" link)
- Pre-approval form URL
- Advisor booking URL
- Transcript submission URL
- Registrar email and phone
- Notes for students (anything else)

### 8.5 Degree Requirements Mapping

For each major the school offers, a list of degree requirements and which courses satisfy each. This is a stretch goal for the initial pilot — Stellic exports cover this for UD. For non-Stellic schools, we collect via CSV.

| Column | Example |
|---|---|
| `major` | `Computer Science BS` |
| `catalog_year` | `2024` |
| `requirement_category` | `Major core` |
| `requirement_name` | `Calculus I` |
| `satisfying_course_codes` | `MATH 241; MATH 241H` |
| `credit_hours_required` | `4` |

### 8.6 Cost Per Credit Data

Two numbers from the school:
- `cost_per_credit_in_state`
- `cost_per_credit_out_of_state`

If the school doesn't readily provide these, we derive from the IPEDS tuition and an assumed 30 credits/year (see Scorecard fallback).

### 8.7 What Comes from Public APIs

For unserved schools and as a fallback for served schools, we pull:

- **College Scorecard API** (us-ed.gov) — `school.name`, `school.city`, `school.state`, `school.school_url`, `school.online_only`, `latest.cost.tuition.in_state`, `latest.cost.tuition.out_of_state`, `latest.student.size`, `latest.admissions.admission_rate.overall`, `school.locale`, `location.lat`, `location.lon`, `school.institutional_characteristics.level`. Already integrated.
- **IPEDS** (College Scorecard wraps it) — used for fallbacks.

We do NOT scrape transfer matrices from school websites going forward except for legacy UD ingestion. CSV-by-email is the model.

---

## 9. Ingestion Operating Model

### 9.1 The Standard Process

1. **Equivly emails the CSV template.** Same template every school receives. Empty file with column headers and a one-page README.
2. **The school's registrar exports their equivalency data from their SIS** (Banner, Workday, Colleague, PeopleSoft, or for some schools a maintained spreadsheet). They paste/save into the template format.
3. **The school emails the completed CSV** to a dedicated address (`data@equivly.com` — distinct from `support@equivly.com`).
4. **Amarnath uploads the file to the admin tool.** The tool runs validation (§9.3), shows a preview of changes vs. the current state, and allows accept/reject.
5. **On accept**, the file is normalized, written to `equivly-school-data/raw/...` in S3, parsed into the database, and the school's configuration is live.
6. **A confirmation email is sent to the school** ("your equivalency data is now live; here's the count of equivalencies loaded; here's the list of courses we couldn't match — please review").

### 9.2 Internal Admin Tool — Specs

A separate Next.js app (`apps/admin`) protected by an explicit allowlist of admin emails. Built in Phase 1 weeks 13-14.

**Pages:**
- `/admin/schools` — list of all schools with status (loaded, partial, not yet)
- `/admin/schools/{id}` — school configuration editor (fills `school_configurations` table)
- `/admin/schools/{id}/data` — upload page; CSV upload, validation results, preview, accept/reject
- `/admin/schools/{id}/guidance` — JSON editor for `guidance_steps` content
- `/admin/leads` — institutional sales pipeline (`institutional_leads` table)
- `/admin/audit` — searchable audit log viewer

**Validation flow on upload:**
1. File parsed in browser using PapaParse for instant feedback on formatting issues.
2. File uploaded to S3 (presigned URL).
3. Lambda triggered by S3 PutObject runs full validation against the schema.
4. Result returned to admin UI: counts, errors, warnings.
5. Admin reviews, clicks "Accept" → second Lambda runs the actual ingestion (transactional Postgres write).
6. Audit log row written for the upload.

### 9.3 Validation Rules

For equivalency CSVs:
- All required columns present
- Course codes match `[A-Z]{2,5}\s*\d{3,4}` pattern (with normalization)
- `credit_hours` between 0 and 8 (sanity)
- `effective_date_start` ≤ `effective_date_end` (if present)
- Source school name matches a known `schools` row OR `school_aliases` row OR triggers a "create new school" prompt
- No duplicate `(source_school_name, source_course_code, target_course_code, effective_date_start)` rows

For exam credit CSVs:
- `exam_type` ∈ {AP, IB, CLEP}
- `minimum_score` valid for the exam type (AP 1-5, IB 1-7, CLEP 20-80)
- `admit_year_start` ≤ `admit_year_end`

Failed rows are written to S3 `failed/...` and shown in the admin UI; admin can edit inline and re-validate.

### 9.4 Versioning & Rollback

- Every uploaded CSV is stored permanently in S3 with a version stamp.
- The `course_equivalencies` table includes `effective_date_start` and `effective_date_end` so historical equivalencies remain queryable.
- "Rollback to previous CSV" is a one-click admin operation that re-runs ingestion from the prior file. (This is a Phase 1 stretch feature; Phase 1 minimum is "we can manually replay if needed.")

### 9.5 Refresh Cadence

Per the contract: two CSV refreshes/year per school, included in the license. Schools email an updated CSV at the start of each semester.

Operationally: every August 1 and January 1, send the school a templated email asking for an updated CSV by the 15th. Track in `institutional_leads` or a dedicated table.

Beyond two refreshes is a contract negotiation, not an ops issue.

---

## 10. AI Architecture

### 10.1 AI Inventory (Phase 1)

Three AI features in Phase 1, all on Amazon Bedrock:

1. **Degree Audit Parser** — converts a student-uploaded Stellic PDF into a structured "remaining requirements" object.
2. **Exam Credit Chart Extraction** — converts a school-supplied AP/IB/CLEP file (often a non-standardized table) into structured rows for `exam_credit_charts`.
3. **Semantic Course Matching** — for unarticulated courses (Phase 1 minimum: surface "likely matches" with confidence; the human still decides). Embeddings stored in `course_embeddings`; queries use pgvector cosine similarity + LLM re-ranking.

A fourth AI feature (Savings Calculation) is *not* AI — it's a deterministic calculation using cost-per-credit data and the College Scorecard API. Don't AI-wash it.

### 10.2 AI Feature 1 — Degree Audit Parser (Stellic PDF)

**Pipeline (Step Functions state machine):**

1. Student uploads PDF → S3 PutObject in `equivly-student-uploads/degree-audits/{user_id}/{upload_id}.pdf`
2. S3 event triggers Step Functions execution
3. **Step A — Textract**: extract tables and text from the PDF
4. **Step B — Structure validation**: deterministic check that this looks like a Stellic export (presence of expected headers); if not, abort with a clear error message
5. **Step C — Bedrock Claude Sonnet**: prompt with the Textract output and a structured-output schema asking for `{major, catalog_year, completed_requirements: [...], remaining_requirements: [{requirement_name, requirement_category, credit_hours_remaining, satisfying_course_options: [...]}], confidence}`
6. **Step D — Validation**: schema-validate the LLM output; if any field fails, retry with corrective prompt (up to 2 retries)
7. **Step E — Persist**: write to `degree_audits.remaining_requirements` (as `jsonb`); write a row to `ai_inferences` with input hash, model, output, confidence, cost, duration
8. **Step F — Match equivalencies**: for each remaining requirement, search `course_equivalencies` for matches; surface in the planner
9. **Step G — Notify user**: server-sent event or polling-based UI updates

**Model**: `anthropic.claude-sonnet-4-6-v1:0` on Bedrock (the v1:0 is the Bedrock model ID for Claude Sonnet 4.6). Use Sonnet, not Haiku — quality matters here, latency is acceptable since this happens once per upload.

**Prompt structure** (the prompt is in `apps/app/src/lib/ai/prompts/degree-audit-stellic.ts`, versioned):

```
You are a degree audit parser. The user has uploaded a Stellic-formatted
degree audit. Below is the extracted text/tables from the PDF.

Extract the following structured information:
- Major and catalog year
- Completed requirements (list)
- Remaining requirements (list with credit hours)
- For each remaining requirement, list the courses that satisfy it

Return STRICT JSON matching this schema: {...}

If a field is unclear or missing, set it to null. Do NOT hallucinate
courses or requirements that aren't visible in the text.

Provide a confidence score 0.0-1.0 reflecting how cleanly the audit
parsed. Below 0.7 should trigger a manual review prompt to the user.

EXTRACTED TEXT:
{textract_output}
```

**Confidence handling:**
- ≥ 0.85 — show parsed result directly, "we parsed your degree audit"
- 0.70-0.85 — show with a "please review" banner + edit-inline button
- < 0.70 — show "we couldn't parse this audit confidently — please enter your remaining requirements manually" + the manual entry form

**Cost estimate:** Stellic PDFs are typically 5-15 pages. Sonnet 4.6 at ~$3/1M input tokens, ~$15/1M output tokens. Per audit: ~$0.05-$0.15. At 200 students each uploading once: ~$10-$30. Trivial.

### 10.3 AI Feature 2 — Exam Credit Chart Extraction

Schools provide AP/IB/CLEP charts in wildly different formats — some PDF, some Excel, some Google Sheets, some HTML pages. The admin tool accepts an upload of any of these and runs an extraction pipeline:

1. **File type detection**: PDF → Textract; Excel → `xlsx` parser; HTML → `cheerio` parser
2. **Bedrock Claude Haiku**: prompt to extract rows in the `exam_credit_charts` schema
3. **Validation** against the schema (types, ranges)
4. **Admin review**: extracted rows shown in the admin UI for accept/edit/reject before insertion

**Why Haiku, not Sonnet?** This is structured extraction from a small input. Haiku is 5x cheaper and accurate enough. Use Sonnet only if Haiku quality is insufficient (measure first).

**Cost**: $0.001-$0.01 per chart. Negligible.

### 10.4 AI Feature 3 — Semantic Course Matching (preview in Phase 1, full feature in Phase 2)

For an unarticulated course (a course at a school we don't have an explicit equivalency for), surface "likely matches" so the user has *something* rather than a dead end.

**Pipeline:**

1. **At ingest time**: for every course in `courses`, compute a Titan Text Embeddings V2 vector from `"{course_code} {title} {description}"` and store in `course_embeddings`.
2. **At query time**: when a user searches for a course at school X but no explicit equivalency exists for school Y (target), embed their query, run pgvector cosine similarity over school Y's courses, return top 10 candidates.
3. **Re-ranking**: send the top 10 to Claude Sonnet with both course descriptions and ask for "given a student wants to know if Course A transfers to satisfy Course B, what is your confidence (0-1) that these are equivalent? Justify briefly."
4. **UI**: results are clearly labeled "AI Suggestion — Not an Approved Equivalency" with the confidence score and rationale visible. The "Get Pre-Approval" button is the primary CTA on every AI-suggested row. **No AI suggestion is ever shown without the human-in-the-loop label.**

This is the "AI matching for unarticulated courses" feature in shadow form — Phase 1 surfaces it for *students* (with strong guardrails); Phase 2 builds the *registrar* version with full audit + faculty routing.

### 10.5 AWS Bedrock Setup

- Bedrock enabled in `us-east-1` region
- Models enabled: `anthropic.claude-sonnet-4-6-v1:0`, `anthropic.claude-haiku-4-5-v1:0`, `amazon.titan-embed-text-v2:0`
- Provisioned throughput: not initially. Pay-per-use is fine for Phase 1 volumes.
- All Bedrock calls from Lambda execution roles with least-privilege policies (one role per AI feature, not a shared role)
- All Bedrock calls go through a wrapper SDK in `packages/ai` that enforces logging to `ai_inferences`, attaches `school_id` and `user_id` context, applies retries, and emits CloudWatch metrics

### 10.6 AI Guardrails — The Non-Negotiables

These come straight from the business plan and they're correct. Every AI feature must satisfy all of them:

1. **Human approval for net-new equivalency decisions** — AI never creates a row in `course_equivalencies` directly. Only humans (registrars, eventually) write to that table. Phase 1 has zero new equivalencies created by AI; the existing UD matrix and CSV uploads are the source of truth.
2. **Confidence + rationale on every suggestion** — surfaced in the UI, persisted in `ai_inferences`.
3. **Full audit log** — every inference logged with input/output/confidence/human-action.
4. **Institution-scoped retrieval** — when running semantic matching for a User-Tied-To-School-X, retrieval is scoped to School-X courses only. No cross-institution leakage.
5. **Clear UI labeling** — "Approved Equivalency" (green badge) vs. "AI Suggestion — Not Approved" (yellow badge with confidence score) vs. "Likely Match — Pre-Approval Required" (orange). Three distinct visual treatments. Never blurred.
6. **No PII in prompts** — student names, emails, IDs, addresses are never sent to Bedrock. Inputs are course descriptions, exam scores, requirement strings. The wrapper SDK strips any field matching PII patterns.
7. **No prompt injection of student input into system prompts** — student-supplied free text (degree audit notes, search queries) is wrapped in `<user_input>` tags inside the user message, never concatenated into the system prompt.

### 10.7 Cost Modeling for AI

Phase 1 (UD only, ~200 students):
- Degree audits: 200 × $0.10 = $20
- Embeddings (one-time + occasional reindex): UD has ~5,000 courses × ~$0.0001 = $0.50
- Semantic matching queries: 1,000/day × $0.001 = $1/day = $30/month
- Exam chart extractions: ~5/year × $0.01 = $0.05

**Total Phase 1 AI spend: ~$30-$50/month.** Trivially within budget.

Phase 2 (10 paying schools, ~5,000 students):
- Linearly: ~$300-$500/month. Still trivial.

When to start worrying: when you cross 100 schools and 50K MAUs, AI spend will be in the $1K-$3K/month range. At that point, optimize: prompt caching (Anthropic supports it on Bedrock), batch inference for non-realtime work, model swap (Haiku where quality permits).

---

## 11. The Phase 1 Roadmap — Week by Week

16 weeks, May 2026 → August 2026. UD live by Week 17.

### Week 0 — Foundation (this week)

**Goal**: Clean slate, signed agreements, ready to build.

- [ ] Equity agreement signed
- [ ] Kshitij separation agreement signed
- [ ] Repo ownership transferred to you (GitHub)
- [ ] Domain ownership transferred (`equivly.com`)
- [ ] Supabase project ownership transferred
- [ ] Stripe account access verified (we'll be killing it but need access to cancel cleanly)
- [ ] Vercel/hosting accounts transferred or replaced
- [ ] AWS account created, AWS Identity Center configured, MFA enforced
- [ ] All committed `.env.local` secrets rotated
- [ ] `.env.local` files removed from git history (`git filter-repo`)

### Week 1 — Cleanup + AWS Setup

**Goal**: Code reflects the new model. AWS account is ready to host.

- [ ] Delete Stripe code: `lib/stripe.ts`, `lib/pricing.ts`, `app/api/stripe/webhook`, `app/actions/stripe.ts`
- [ ] Delete `<ProGate>`, `<PricingModal>`
- [ ] Delete `apps/web` `/pricing`, `/affiliates`, `PartnerForm`, `PartnerModal`, `ModalContext`, all the pricing components
- [ ] Migration `015_drop_b2c_columns.sql`: drop `plan`, `stripe_customer_id`, `stripe_subscription_id`
- [ ] Migration `016_drop_partner_waitlist.sql`: drop or rename `partner_waitlist`
- [ ] Remove `FREE_LIMIT` and `is_locked` from `getCourseEquivalencies`
- [ ] Fix `MAPBOX_API_KEY` leak (rename to `NEXT_PUBLIC_MAPBOX_TOKEN` or proxy)
- [ ] AWS CDK project initialized in `infra/`
- [ ] AWS Amplify Hosting set up for both `apps/web` and `apps/app`
- [ ] First successful deploy to staging
- [ ] CloudFront distributions configured
- [ ] S3 buckets created with correct policies
- [ ] Sentry account created, both apps integrated

### Week 2-3 — Step-by-Step Guidance + Pre-Approval Warning

**Goal**: The single most important conversion feature for the institutional pitch.

- [ ] Migration `017_guidance_tables.sql`: create `guidance_steps`, `user_guidance_state`, `school_configurations`
- [ ] Server actions: `getGuidanceForUser(userId, savedCourseId)`, `markStepComplete`, `getNextStep`
- [ ] Admin UI: editor for `guidance_steps` (will move to admin tool in week 13, for now just SQL)
- [ ] Populate UD's `guidance_steps` for `enrolled` audience
- [ ] Dashboard: replace the existing notes-checklist with the auto-populating guidance checklist
- [ ] Search results: pre-approval warning component on every row
- [ ] Search results: in-state vs out-of-state filter
- [ ] E2E test: user saves a course → checklist shows next step → marking step complete advances state

### Week 4-5 — AP/IB/CLEP Lookup

**Goal**: The demo feature for the UD partnership conversation. Build before scheduling demos.

- [ ] Migration `018_exam_credit.sql`: create `exam_credit_charts`
- [ ] Server actions: `searchExamCredit(schoolId, examType, examName, score, admitYear)`
- [ ] UI: new page `/exam-credit` with three-step search (exam type → exam name → score + admit year)
- [ ] Manually populate UD's AP/IB/CLEP charts for 2022-2027 admit years (CSV → SQL)
- [ ] Add AP/IB/CLEP lookup as a card on the dashboard for `highschool` audience users

### Week 6-8 — Unified Incoming Student Flow

**Goal**: Serve all four audiences from one codebase.

- [ ] Onboarding: add "Where are you coming from?" step with four options
- [ ] Migration `019_audience.sql`: add `audience` column to `profiles` (`enrolled`, `incoming_cc`, `incoming_4yr`, `highschool`)
- [ ] Replace the hard-coded `student_type="COLLEGE"` and `use_case="SAVE_MONEY"` from current onboarding with the actual audience routing
- [ ] Three new entry experiences:
  - `incoming_cc`: select source CC + target 4yr + courses → equivalency map
  - `incoming_4yr`: select source 4yr + target 4yr + courses → equivalency map
  - `highschool`: select target 4yr → AP/IB/CLEP lookup as primary feature
- [ ] Dashboard variants per audience (different cards, different "next steps")

### Week 9-12 — AI Degree Audit Parser + Planner Upgrade

**Goal**: The flagship AI feature. Most defensible in an institutional pitch.

- [ ] AWS Bedrock enabled in account; Claude Sonnet, Haiku, Titan models enabled
- [ ] `packages/ai` workspace created with the wrapper SDK (logging, retry, cost tracking)
- [ ] Step Functions state machine: degree-audit-parser
- [ ] Lambda: textract-extract
- [ ] Lambda: bedrock-parse-stellic
- [ ] Migration `020_degree_audit.sql`: create `degree_audits`, `ai_inferences`
- [ ] UI: degree audit upload page, progress indicator, results review
- [ ] Match remaining requirements to `course_equivalencies`
- [ ] Surface in planner: "from your degree audit, here are your remaining requirements + savings opportunities"
- [ ] Planner upgrade: connect to degree audit, show savings per planned course, running totals
- [ ] E2E test: upload UD Stellic sample → parse → 80%+ requirements correctly extracted

### Week 13-14 — College Scorecard Estimator + Admin Tool

**Goal**: Unserved-school flow + scalable school onboarding.

- [ ] UI: estimator page for users whose school is not yet loaded
  - Pulls Scorecard data, shows projected savings, adds to silent waitlist
- [ ] Migration `021_admin_audit.sql`: `admin_audit_log`, `institutional_leads`
- [ ] `apps/admin` Next.js app scaffolded
  - Allowlist auth (admin emails only)
  - `/admin/schools` list, `/admin/schools/{id}` editor
  - `/admin/schools/{id}/data` CSV upload + validate + preview + accept
  - `/admin/leads` pipeline view
- [ ] Lambda: `csv-validator` triggered by S3 PutObject
- [ ] Migration of UD's existing data into the new `school_configurations` and `guidance_steps` shape

### Week 15-16 — Hardening, Polish, Pre-Pilot

**Goal**: Everything works, demo-ready, ready to point at Lori's colleagues.

- [ ] Re-run all Phase 1 features end-to-end with UD data; fix every UX issue
- [ ] All pages mobile-responsive (registrars will demo on iPad)
- [ ] Replace all `any` types in server actions with real Supabase-generated types
- [ ] Sanitize all PostgREST `or(...ilike....)` queries (move to RPCs with bound params)
- [ ] Postgres view/RPC for paginated equivalency queries (kill in-Node filter/sort)
- [ ] Monitoring dashboards in CloudWatch
- [ ] Sentry alert rules
- [ ] Load test: 100 concurrent students searching → p95 < 1s
- [ ] Audit log viewer in `/admin/audit` works
- [ ] Per-school branding shows up correctly (logo, colors)
- [ ] Institutional landing page at `equivly.com/for-institutions`
- [ ] Demo script + UD demo data fully configured
- [ ] Pilot MOU document drafted (with attorney) for the first paid conversion

### Week 17+ — UD Pilot Goes Live

**Goal**: Real students using the new platform; first institutional demos scheduled.

- [ ] Migrate the existing 200+ users to the new audience model
- [ ] Communicate change to existing users (email + in-app banner)
- [ ] Schedule UD registrar demo (Lori's colleagues)
- [ ] Schedule demos for any of the 100-email outreach respondents
- [ ] First pilot MOU signed
- [ ] First Phase 2 interview conducted (registrar + advisor) — start collecting Phase 2 build intel

---

## 12. The First 30 Days — Day-by-Day

A more granular look at the first month, because Week 0-4 has the highest density of decisions.

### Days 1-3: Legal + ownership + AWS

- **Day 1** — Equity agreement reviewed by attorney, signed by all parties. Kshitij separation agreement signed. Platform IP transfer initiated.
- **Day 2** — GitHub repo, domain, Supabase, Vercel/hosting all transferred to your control. AWS account created. AWS Identity Center configured.
- **Day 3** — Rotate all leaked secrets. Add `.env.local` to `.gitignore`. Use `git filter-repo` to remove `.env.local` from history. Force-push to main with team coordination.

### Days 4-7: Code cleanup

- **Day 4** — Delete all Stripe files. Delete `<ProGate>`, `<PricingModal>`. Update Supabase migrations folder with two new migrations: `015_drop_b2c_columns.sql`, `016_repurpose_partner_waitlist.sql`.
- **Day 5** — Delete `apps/web/{pricing,affiliates}` pages and components. Delete partner-waitlist form. Update navbar.
- **Day 6** — Remove `FREE_LIMIT` and `is_locked` redaction from `getCourseEquivalencies`. Delete the dashboard pricing modal trigger. Run `pnpm lint && pnpm type-check && pnpm build` and fix everything.
- **Day 7** — Fix the Mapbox token leak. Decide: rename to `NEXT_PUBLIC_MAPBOX_TOKEN` (token is intended-public for Mapbox GL JS) and document its scope/quota in code. Done.

### Days 8-14: AWS infrastructure

- **Day 8** — Initialize CDK project: `infra/`. Stack scaffold for: Amplify Hosting, S3 buckets, Bedrock IAM, CloudFront, WAF.
- **Day 9** — Deploy the staging Amplify app for `apps/web` (the marketing site). Verify deploy via PR preview.
- **Day 10** — Deploy the staging Amplify app for `apps/app`. Configure custom domains via Route 53 + ACM (`staging.equivly.com`, `staging-app.equivly.com`).
- **Day 11** — S3 buckets created with correct policies, encryption, versioning. Lambda role for CSV ingestion created. KMS key for student PII created.
- **Day 12** — CloudFront WAF rules attached. Test that obvious attacks (SQL injection, XSS payloads in URL) are blocked.
- **Day 13** — Sentry SDK integrated in both apps. CloudWatch log groups for Lambda created. First sanity-check alarm configured (Lambda error rate > 1%).
- **Day 14** — Production Amplify deployment for `apps/web` (with the institutional landing page placeholder). DNS cutover from current host to AWS.

### Days 15-21: Step-by-Step Guidance feature

- **Day 15** — Migration `017_guidance_tables.sql` written + applied to staging.
- **Day 16** — Server actions `getGuidanceForUser`, `markStepComplete`, `getNextStep` written, unit-tested with Vitest.
- **Day 17** — UD's `guidance_steps` content drafted (with Alec's input on the actual UD URLs and process).
- **Day 18** — Dashboard checklist component refactored to use the new state machine.
- **Day 19** — Pre-approval warning component built and added to every search result row.
- **Day 20** — In-state/out-of-state filter built into search results.
- **Day 21** — E2E Playwright test: full happy path (user saves course → checklist updates → marking step complete advances). Deploy to staging. Demo internally.

### Days 22-30: AP/IB/CLEP

- **Day 22** — Migration `018_exam_credit.sql`.
- **Day 23-24** — Manually transcribe UD's AP/IB/CLEP charts for 2022-2027 admit years. (This is tedious but cheap; AI extraction comes in Week 4.)
- **Day 25-26** — Build the search UI: exam type picker → exam name picker → score + admit year → results.
- **Day 27** — Add AP/IB/CLEP discovery to dashboard for `highschool` audience users.
- **Day 28** — E2E test, polish, deploy to staging.
- **Day 29** — Demo to Alec. Schedule first UD-registrar demo conversation.
- **Day 30** — Reflection: what's slipping? what was easier than expected? Adjust Weeks 4-16 plan accordingly.

---

---

## 13. DevOps, CI/CD, Observability

### 13.1 Branching & PR Workflow

- `main` — production. Protected. No direct pushes. Every change is a PR with review.
- `staging` — staging. Auto-deploys to staging Amplify environment.
- Feature branches — `feat/...`, `fix/...`, `chore/...`. PRs target `staging`.

PR requirements (enforced by GitHub branch protection):
- All CI checks pass (lint, type-check, unit tests, build)
- At least one review approval (from Alec, while team is small; from another engineer once you hire)
- No `console.log` in production code (lint rule)
- No `any` types in new code (lint rule with `@typescript-eslint/no-explicit-any: error` for new files)

PR template (`.github/pull_request_template.md`) prompts for:
- What problem this solves
- How it was tested
- Risk assessment (data migration? user-facing? backwards-compatible?)
- Screenshots for UI changes
- Rollback plan if it goes wrong

### 13.2 CI/CD Pipeline

GitHub Actions workflows in `.github/workflows/`:

**`ci.yml`** — runs on every PR
- Install pnpm dependencies (cached)
- `pnpm lint` (turbo)
- `pnpm type-check` (turbo)
- `pnpm test` (Vitest, turbo)
- `pnpm build` (turbo, with `next build`)
- `pnpm test:e2e:smoke` (Playwright smoke tests against build output)

**`deploy-staging.yml`** — runs on push to `staging`
- Build artifacts
- Amplify deploys via webhook (Amplify watches the branch)
- Run smoke tests against staging URL
- Notify in Slack

**`deploy-prod.yml`** — runs on push to `main`
- Same as staging
- Run full Playwright e2e suite against production URL
- Run database migration if any (with manual approval gate)
- Notify in Slack
- Tag the commit with `release-{date}-{shortsha}`

**`scheduled.yml`** — runs nightly
- Re-run e2e suite against production
- Run `pnpm audit` and report
- Run Snyk scan
- Run cost report (Bedrock token usage, S3 storage, RDS hours, CloudFront bandwidth)

**Database migrations**:
- Stored in `supabase/migrations/{NNN}_{description}.sql`
- Applied to staging via `supabase db push --linked` after PR merges to `staging`
- Applied to production via the same command after merge to `main`, with a manual GH Actions approval gate
- Rollbacks documented per migration

### 13.3 Environments

| Environment | Domain | Purpose | Data |
|---|---|---|---|
| `dev` | `localhost` | Engineer-local | Local Supabase + LocalStack for AWS where possible |
| `preview` | `pr-{n}.equivly.com` (Amplify previews) | PR review | Read-only copy of staging data |
| `staging` | `staging.equivly.com`, `staging-app.equivly.com` | Pre-prod testing | Synthetic + small live shadow |
| `production` | `equivly.com`, `app.equivly.com` | Real users | Real data |

Each environment has its own AWS account (recommended for SOC 2 path) or at minimum its own VPC + IAM boundaries. Three accounts: `dev`, `staging`, `prod`.

### 13.4 Monitoring & Alerting

**Dashboards (CloudWatch):**

- **Platform health** — Lambda error rate, Amplify request rate, p50/p95/p99 latency, 4xx/5xx rate, DB CPU + connections
- **AI** — Bedrock invocations, token usage, p95 latency, model breakdown, cost-per-day, confidence distribution per feature
- **Ingestion** — CSVs ingested per week, validation failure rate, time-to-live (upload → live)
- **Business** — DAU/WAU/MAU, searches per day, equivalencies returned, degree audits parsed, sign-ups per day, school activations

**Alerts (PagerDuty or Opsgenie when team grows; Slack + email for now):**

| Alert | Condition | Severity |
|---|---|---|
| API down | 5xx > 5% for 5 min | P1 — wake up |
| DB down | Connection count = 0 for 2 min | P1 |
| Bedrock failures | Error rate > 5% for 10 min | P2 |
| Cost spike | Daily AWS spend > 2x rolling-7-day-avg | P2 |
| Auth failure spike | > 10 failures/min from same IP | P2 |
| CSV ingestion failure | Lambda error in csv-validator | P3 |
| Slow queries | DB query > 5s | P3 |

### 13.5 Incident Response

Document `RUNBOOKS.md` (you'll create it in the workspace) covers:

- Production is down — checklist
- DB at high CPU — checklist
- Bedrock 4xx — fallback to non-AI experience
- Bad deploy — rollback procedure
- Data corruption — restore from snapshot
- Security incident — who to call, what to log, when to disclose

For Phase 1, incident response is "you, Alec, and a Slack channel." That's fine. The runbook is so when something goes wrong at 2am you don't have to think.

---

## 14. Security & Compliance — FERPA, SOC 2 Path, Pilot MOU

### 14.1 FERPA Basics for an EdTech Vendor

FERPA (Family Educational Rights and Privacy Act) governs the protection of student education records at U.S. schools that receive federal funding. As a third-party platform that processes student data on behalf of a school, you are a "school official with a legitimate educational interest" under the "school official exception" — provided you meet specific contract terms.

**The school official exception requires:**

1. The school maintains direct control over the use and maintenance of education records
2. The vendor is performing a service the school would otherwise perform
3. The vendor is subject to FERPA's restrictions on re-disclosure
4. The vendor's contract with the school includes FERPA-required language

**Practical implications for Phase 1:**

- The pilot MOU (and every paid contract afterward) must include FERPA-compliant terms (template from §14.5)
- Student data (names, emails, school IDs, completed courses) is FERPA-protected when tied to a specific student at a specific school
- Aggregated/anonymized data is NOT FERPA-protected and can be used for analytics and product improvement
- Anything you ship to Bedrock must be PII-stripped (Principle: AI doesn't need to know names to match courses)
- Audit logs for who accessed what data — required

**What is NOT FERPA-protected:**
- Course catalog data (publicly available)
- Equivalency tables (treated as public by most schools, though some claim copyright)
- AP/IB/CLEP charts (publicly available)
- Cost per credit (publicly available via IPEDS)

**What IS FERPA-protected once you hold it:**
- Student name + email + school ID combo
- Degree audit contents (a student record)
- Completed courses + grades (student record)
- Saved courses + planner data (student record once tied to identity)

### 14.2 Data Classification

| Class | Examples | Storage rules |
|---|---|---|
| Public | School names, course catalogs, equivalency tables (per school terms), cost/credit | Standard storage, no special handling |
| Internal | Student usage analytics (aggregated), institutional sales pipeline | RDS/Postgres, encrypted at rest, internal access only |
| Confidential | Student profile data (name, email, school) | Encrypted at rest with KMS, RLS, audit logs |
| Restricted | Student degree audits, transcripts, completed-courses-with-grades | Encrypted with customer-managed KMS key, separate S3 bucket, lifecycle deletion, audit logs |

### 14.3 PII / Student Records Handling

Rules:
- Never log PII in application logs (Sentry config strips emails, names from breadcrumbs)
- Never include PII in URLs or query strings
- Never send PII to Bedrock (the wrapper SDK strips known-PII fields before send)
- Never email a third party with PII without explicit user consent
- Encryption in transit (TLS 1.2+) everywhere
- Encryption at rest with KMS for all data stores
- 90-day retention on parsed degree audit contents (the PDF itself is deleted; the structured `remaining_requirements` is kept while the user is active)
- Right to deletion: user-initiated account deletion cascades to all their records (FK ON DELETE CASCADE is already in place)

### 14.4 SOC 2 Roadmap

SOC 2 Type II is the gold standard for institutional procurement. You don't need it for the pilot. You will need it within 12-18 months when you're closing $50K+ contracts.

**The path:**

1. **Phase 1 (now-Aug 2026)**: foundational hygiene. AWS Identity Center for SSO. CloudTrail enabled. KMS encryption. MFA enforced. Logging in place. No formal certification yet.
2. **Pre-audit (Sep-Dec 2026)**: hire a SOC 2 readiness vendor (Drata, Vanta, Secureframe — these tools automate evidence collection). 6 months of clean evidence is required for Type II.
3. **Type I audit (Jan 2027)**: point-in-time attestation. Easier, gets you in the door.
4. **Type II audit (Jul-Dec 2027)**: 6-month observation period. The real one.

Budget: $25K-$50K for the audit vendor (Drata) + $15K-$30K for the auditor. Total ~$50K-$80K. Worth it once you have ARR > $200K.

Other certifications when relevant:
- **GDPR**: only if you have EU students, which a U.S. higher-ed platform mostly doesn't
- **HIPAA**: not relevant
- **State-specific** (NY SHIELD, CA CCPA): stay aware; not gating

### 14.5 Pilot MOU Terms

A one-page MOU you send every pilot school. Must include (consult attorney for actual language):

1. **Parties** — Equivly Inc. and the school
2. **Term** — 12 months, renewable
3. **Scope** — student platform access, configuration with school-provided data
4. **Cost** — $0 during pilot
5. **Data ownership** — school owns student records and equivalency data; Equivly owns the platform and aggregated/anonymized analytics
6. **FERPA designation** — Equivly is designated a "school official with a legitimate educational interest"
7. **Data use** — Equivly may use school-provided data only to operate the platform; may use aggregated, de-identified data to improve the product
8. **Confidentiality** — both parties protect non-public information
9. **Testimonial / case study rights** — Equivly may publicly reference the partnership and aggregate metrics with school approval
10. **Termination** — either party may terminate with 30 days written notice
11. **Data return / deletion** — on termination, school data is returned and/or deleted within 30 days
12. **No warranty** — pilot platform "as-is"
13. **Indemnification** — capped at amount paid (which is $0 for pilot)

**Signatures**: school's designated transfer credit officer + Equivly officer. One page front, one page back. Goal: minimize procurement friction.

### 14.6 Vendor & Subprocessor List

For institutional review, you need to disclose every third party that touches data:

| Vendor | Purpose | Data accessed | Contract type |
|---|---|---|---|
| Amazon Web Services | Hosting, AI, storage | All | AWS Customer Agreement (BAA on request) |
| Supabase | Auth + DB (Phase 1) | Student records | Supabase Pro DPA |
| Resend | Transactional email | Student email + name | DPA |
| Mapbox | Map tiles | School coords (no student data) | Mapbox DPA |
| Sentry | Error tracking | Stack traces (PII stripped) | Sentry DPA |
| GitHub | Source code | None (no student data) | GitHub Customer Agreement |

You publish this list at `equivly.com/legal/subprocessors` so institutional buyers can review without an email exchange.

### 14.7 Penetration Testing & Vulnerability Management

- **Dependabot**: auto-PRs for vulnerable dependencies, auto-merge for patch versions after CI passes
- **Snyk**: weekly scan in GH Actions, JIRA-equivalent (or GitHub Issues) ticket for findings
- **AWS Security Hub**: enabled in all accounts, monitors for misconfigurations
- **Annual pen test**: Q1 2027 (ahead of SOC 2 audit)

---

## 15. Institutional Sales — What the Demo Shows, What IT Review Needs

### 15.1 What the Demo Needs to Show (20-minute call)

Per the outreach doc the demo is structured as 0-3 intro / 3-12 demo / 12-17 their Qs / 17-20 ask. The demo segment must show:

1. **The student experience for a real student at their school.** Configure their school's data ahead of the call (this is critical — never demo with sample data when the registrar is present).
2. **Search → results with savings number.** "Your student types in MATH 241, sees the three approved CC equivalents, sees they save $1,200 per course, sees the pre-approval warning."
3. **The pre-approval warning + step-by-step guidance.** "Notice this — every result tells the student they MUST go through pre-approval before enrolling. The next step in their checklist is 'Book your advisor', which deep-links to your booking page. This is the feature that converts students-who-bypass-the-process into students-who-go-through-the-process."
4. **AP/IB/CLEP lookup.** "Your incoming students don't have to email the registrar to ask 'does my Calculus AP score count for MATH 241'."
5. **Audit log.** "Every AI suggestion is logged with confidence and rationale. Your registrar can pull a CSV of every recommendation we made."
6. **The unserved-school path.** "When a student from a school we haven't onboarded shows up, they get a Scorecard estimate and silently join your waitlist."

What the demo does NOT show:
- Student pricing (it doesn't exist)
- Affiliates / partner program (deleted)
- Phase 2/3 features as if they're built (don't pre-sell what you can't deliver)

### 15.2 What the IT Security Review Needs (paperwork)

When (not if) a school asks "send us your security questionnaire," you'll receive a SIG, CAIQ, or HECVAT form. Pre-fill these answers before the first review request:

- **HECVAT** (Higher Education Community Vendor Assessment Tool) — the most common in higher ed. ~250 questions. Pre-fill in advance; Drata/Vanta can auto-populate.
- **Architecture diagram** — the one we'll generate as a separate artifact
- **Subprocessor list** — §14.6
- **DPA** (Data Processing Agreement) — your attorney drafts this
- **Privacy policy** — already exists in `apps/web/privacy`, update for the new model
- **Terms of service** — needed for pilot
- **Security overview** — one-page PDF: hosting (AWS us-east-1), encryption (KMS, TLS 1.2+), authentication (Supabase Auth, optional SSO), audit (CloudTrail), backup (daily snapshots, 30-day retention), incident response (24-hour notification commitment)
- **Insurance certificate** — cyber insurance ($1M-$2M coverage; ~$1K-$3K/year for early-stage SaaS)

### 15.3 Configuring a New School (the runbook)

This is the per-school onboarding playbook. Write this as a `RUNBOOKS.md` document; for now in summary:

1. **Pre-call** — pull the school's College Scorecard data (already in `schools` table for most schools). Configure their `school_configurations` row with publicly-known URLs and contact info. Pre-load any publicly available equivalency data.
2. **On the demo call** — demo with their real data. Capture every objection and pain point in `institutional_leads.notes`.
3. **Post-call** — send the pilot MOU + Calendly link for kickoff call.
4. **MOU signed** — schedule a 60-minute "data session" where you walk their registrar through the CSV templates.
5. **CSV received** — upload via admin tool, validate, accept. ~1 hour of your time per school per upload.
6. **Live announcement** — send confirmation email with student-platform URL and "share with your community" copy.
7. **30 days post-launch** — usage report email with student-engagement metrics.
8. **6 months post-launch** — case study interview for Phase 2 (which is now their pitch from pilot to paid).

---

## 16. Phase 2 Sketch — Advisor + Registrar Dashboards

**Do not build Phase 2 until 2-3 schools are live on Phase 1 and have given real feedback.** This is one of the most important rules in the master plan.

When you do build it, the shape is roughly:

### 16.1 Advisor Dashboard (built first because simpler)

Visibility into what advisees are planning + ability to respond to pre-approval requests.

- Caseload view — list of assigned students, their declared major, year, audience, and current status
- Per-student view — what they've saved, where they are in the checklist, any pending requests
- Pre-approval queue — students who have requested pre-approval; advisor approves or declines with reason
- Status aggregation — which students are stuck on which step (advisor can intervene)
- AI-suggested next steps per student (low confidence in Phase 2; high quality requires institutional knowledge captured during pilots)

### 16.2 Registrar Dashboard (built second; richer)

The registrar's actual workflow tool. Per the business doc:

- Evaluation intake queue
- Prior decision library (searchable, filterable)
- New course evaluation workspace (side-by-side course descriptions, AI suggestions, equivalency-recommendation form)
- AI match suggestions (with confidence + rationale + audit log; the registrar approves/overrides)
- Faculty routing
- Audit trail (FERPA-compliant)
- SLA / queue aging dashboard

### 16.3 What You Need from the Pilots Before Phase 2

8-10 registrar interviews + 8-10 advisor interviews from the live pilot schools. Capture:

- What is your current workflow for evaluating a new course?
- What systems do you use today (Banner, Workday, email, spreadsheet)?
- What's the most painful part of the workflow?
- What are the top 5 questions students ask you most often?
- What metrics does your boss measure you on?
- If we built one feature for you, what would it be?

These interviews are conducted *during* the Phase 1 pilot, not after. Schedule them in Weeks 18-26.

---

## 17. Phase 3 Sketch — Five-Layer Expansion

When you have 10+ paying schools and your Phase 1+2 platform is mature, Phase 3 begins. Per the business doc:

| Layer | Product | Revenue model | Effort |
|---|---|---|---|
| 1 — Wedge | Course equivalency platform (Phase 1+2) | $8K-$50K/yr per school | DONE |
| 2 — Transcript delivery | Student-pays-per-transcript via your platform | $8-$15/transcript + small platform fee | 6-9 months engineering; partnership with eTranscript provider or build |
| 3 — Enrollment intelligence | Analytics for VPs of Enrollment showing real-time student demand | $50K-$200K/yr | 9-12 months; requires real student traffic across many schools |
| 4 — CC placement marketplace | Demand analytics for community colleges showing what their students search for | $500-$1.5K/mo per CC | 3-6 months once Layer 3 is live |
| 5 — Financial aid optimization | Personalized 4-year cost modeling integrating transfer + aid eligibility | $5K-$15K/yr add-on | 6-9 months; requires aid-data integration |

Combined ARR at 100 partners across all five layers: $12M-$35M. Acquisition-worthy at 5-10x multiple.

**The single most important strategic principle for Phase 3**: don't try to build all five layers at once. Get deeply embedded at the first 3-5 schools across Layers 1+2. Depth makes the second and third product sales nearly automatic.

---

## 18. Open Decisions That Need Your Input

These are choices I can't make for you. Each one is gated; we can't proceed past a certain point until you decide.

1. **Hosting decision: Amplify Hosting vs. SST vs. Vercel-with-AWS-backend.** I recommended Amplify above. Confirm or argue.
2. **Database migration timing.** Stay on Supabase for Phase 1, migrate to RDS at first $25K+ contract with data residency clause. Confirm.
3. **Admin tool scope.** Is Phase 1's admin tool a separate Next.js app (`apps/admin`), or a route group within `apps/app` gated by role? I recommended separate. Confirm.
4. **Pilot MOU signed by attorney.** Who's the attorney? Cost? Timeline?
5. **Cyber insurance.** Recommended carrier, recommended coverage amount. Get quotes from Embroker or Vouch.
6. **First three pilot targets after UD.** From the 100-email outreach, which schools are the priority follow-ups?
7. **Hiring.** Do you stay solo through Phase 1, or hire one engineer in Week 8? What's the budget?
8. **Brand identity.** Logo, colors, voice — is the current brand keeping or refreshing? Affects per-school config and the institutional landing page.
9. **Deletion of marketing-site features.** Confirm: kill `/pricing`, `/affiliates`, partner waitlist, partner modal. Repurpose marketing site for institutional pitch.
10. **Domain strategy.** Keep `equivly.com` for marketing; `app.equivly.com` for the student app; `admin.equivly.com` for the admin tool? Or different naming?

---

## 19. Success Metrics & KPIs

What you measure is what you optimize. Phase 1 KPIs:

### Engineering KPIs

- **Deploy frequency** — target: 5+ deploys/week to staging, 1-3/week to production
- **Lead time for changes** — PR opened → in production. Target: < 2 days for non-trivial work
- **Change failure rate** — % of deploys that need a rollback or hotfix. Target: < 10%
- **Mean time to recovery** — production incident → resolved. Target: < 60 min
- **Test coverage** — Vitest unit coverage > 60% for `packages/ai` and server actions; full Playwright e2e for the 5 critical user flows

### Product KPIs (during Phase 1 pilot)

- **Active students** — DAU/WAU/MAU at UD; target trajectory: 200 → 500 → 1000 by month 6
- **Search-to-save rate** — % of searches that result in a saved course; target > 30%
- **Save-to-pre-approval-completed rate** — % of saved courses where the user completes the pre-approval step; target > 40% (this is the institutional value proof)
- **Degree audit upload rate** — % of users who upload a degree audit; target > 25%
- **AP/IB/CLEP lookup usage** — % of `highschool` audience who use the lookup; target > 70%
- **AI confidence distribution** — % of AI inferences with confidence > 0.8; target > 60% on degree audit, > 80% on exam chart extraction

### Business KPIs

- **Pilot schools live** — target: 1 (UD) by Week 17, 3 by Week 26
- **Demos completed** — target: 8 by Week 17, 25 by Week 26
- **Demo-to-pilot conversion** — % of demos that result in pilot MOU. Target > 40%
- **Pilot-to-paid conversion** — % of pilots that convert to paid contract. Target > 50% by month 12
- **Median sales cycle** — first contact to pilot live. Target < 90 days

### Cost KPIs (early-stage discipline)

- **AWS spend / month** — Phase 1 budget: $300-$800. Alert if > $1500
- **Cost per active student / month** — target < $0.50 (incl. AWS, AI, third parties)
- **Cost per CSV ingested** — target < $0.25 (mostly Lambda)

---

## 20. Reading Order for the Team

When someone joins the team (engineer, designer, sales hire), give them this reading order:

1. **`README.md`** at the repo root — set up dev environment, run apps locally
2. **This document** (`MASTER_PLAN.md`) — what we're building and why
3. **`Equivly_Business_Plan.docx`** — the strategic context (still a useful reference)
4. **`Equivly_Platform_Build_Plan.docx`** — the tactical build doc
5. **`PROJECT_SUMMARY.md`** — current code audit (also at repo root)
6. **`RUNBOOKS.md`** (when written) — operational procedures
7. **The `infra/` CDK stack** — read it to understand the AWS deployment
8. **`packages/ai/README.md`** (when written) — the AI wrapper SDK and its conventions

Onboarding new engineer goal: productive PR in week 1, owning a feature by month 1.

---

## Appendix A — Engineering Rules of Thumb

A few principles I'd commit to memory:

- **A migration without a documented rollback is not a migration.** Every SQL migration in `supabase/migrations/` ships with a `-- ROLLBACK:` comment block at the top.
- **A feature without a Playwright e2e test is half-shipped.** If you can't write a test that exercises it from the user's perspective, the feature isn't real.
- **A PR over 800 lines is a code smell.** Split it.
- **No `any` in new code.** Configure ESLint to error.
- **Logs must be JSON in production.** With `requestId`, `userId`, `schoolId`, `feature` fields. CloudWatch Logs Insights queries depend on it.
- **No one-off scripts in production code.** If it ran once and shouldn't run again, delete it.
- **Bedrock calls go through `packages/ai`.** Always. No exceptions. The wrapper enforces logging, retry, cost tracking, PII stripping.
- **Every Lambda has a least-privilege IAM role.** No `*` actions ever.
- **Database queries return typed results.** Use `supabase-js` type generation; ban `any`-cast on query results.

## Appendix B — Decisions Already Made (don't relitigate)

- B2B2C model. Schools pay, students free. Final.
- Phase 1 is the student platform. No Phase 2 features built until Phase 1 is live at 2-3 schools.
- AWS as the cloud provider.
- AWS Bedrock for LLMs (no direct OpenAI in production code).
- Supabase Postgres for Phase 1; migrate to RDS at first contract with data residency clause.
- pgvector for vectors (start); OpenSearch when scale demands it.
- Next.js 16 App Router; no migration to a different framework.
- pnpm + Turborepo monorepo.
- TypeScript everywhere.
- Source code single-repo (no microservices in Phase 1).

If anyone proposes relitigating a decision in this appendix, the burden of proof is on them. Show that the world has changed, not that they prefer something else.

---

**End of Master Plan.**

Equivly Inc. — Confidential — May 2026


