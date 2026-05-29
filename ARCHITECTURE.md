# Equivly — AWS Architecture (Phase 1)

Visual reference for the Phase 1 AWS deployment. Read this alongside §6 of `MASTER_PLAN.md`.

---

## High-Level System Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              END USERS                                       │
│   Students (web)        Registrars (admin)        Public visitors (web)      │
└──────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│  AWS Route 53  →  AWS Certificate Manager  →  AWS WAF  →  Amazon CloudFront  │
│                                                                              │
│  Domains:  equivly.com (marketing) │ app.equivly.com (student) │ admin.*     │
└──────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                      AWS AMPLIFY HOSTING (Next.js 16 SSR)                    │
│                                                                              │
│   apps/web                  apps/app                   apps/admin            │
│   Marketing + institutional Student dashboard          Internal admin tool   │
│   landing                    Auth, search, planner,    CSV ingestion, school │
│                              degree audit, AP/IB/CLEP  config, audit viewer  │
└──────────────────────────────────────────────────────────────────────────────┘
                │                       │                         │
                │                       │                         │
                │              ┌────────┴────────┐                │
                │              │                 │                │
                ▼              ▼                 ▼                ▼
      ┌──────────────┐  ┌─────────────────┐  ┌──────────────────────────────┐
      │  Postgres    │  │  AWS Lambda     │  │  Amazon S3                   │
      │  (Supabase   │  │  Server actions │  │                              │
      │   Phase 1 →  │  │  Background     │  │  equivly-school-data         │
      │   RDS later) │  │   workers       │  │  equivly-student-uploads     │
      │              │  │                 │  │  equivly-public-assets       │
      │  pgvector    │  │  Triggered by:  │  │  equivly-backups             │
      │  RLS         │  │   - HTTP        │  │                              │
      │  Audit logs  │  │   - S3 events   │  │  KMS encrypted (CMK for PII) │
      │              │  │   - EventBridge │  │  Versioned                   │
      └──────────────┘  └────────┬────────┘  └──────────────────────────────┘
                                 │
                                 ▼
                ┌────────────────────────────────────┐
                │  AWS Step Functions                │
                │                                    │
                │  • degree-audit-parser             │
                │  • exam-chart-extractor            │
                │  • semantic-course-matcher         │
                └────────────┬───────────────────────┘
                             │
                             ▼
                ┌─────────────────────────────────────────────────────────────┐
                │                       AI / ML LAYER                         │
                │                                                             │
                │  Amazon Textract            Amazon Bedrock                  │
                │  • PDF extraction           • Claude Sonnet 4.6 (parser)    │
                │  • Form parsing             • Claude Haiku 4.5 (extract)    │
                │                             • Titan Embed V2 (embeddings)   │
                │                                                             │
                │  All inferences logged → ai_inferences table                │
                └─────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────┐
│                        OBSERVABILITY (cross-cutting)                         │
│                                                                              │
│  CloudWatch Logs   CloudWatch Metrics+Alarms   AWS X-Ray   Sentry            │
│                                                                              │
│  CloudTrail (audit)        AWS Security Hub        Cost Explorer + Budget    │
└──────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────┐
│                        SECURITY (cross-cutting)                              │
│                                                                              │
│  AWS Identity Center (SSO)    AWS Secrets Manager     KMS (CMKs for PII)     │
│  IAM (least privilege)        AWS WAF (managed rules)   GuardDuty            │
└──────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────┐
│                        EXTERNAL SERVICES                                     │
│                                                                              │
│  Resend (transactional email)         Mapbox (maps, server-proxied token)    │
│  College Scorecard API (public)       Sentry (error tracking)                │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: Student searches for a course equivalency

```
1. Student lands on app.equivly.com
   → CloudFront serves cached HTML (or routes to Amplify SSR)
   → WAF inspects, allows

2. Student types in search box
   → React debounces (300ms)
   → POST to server action `searchSchoolCourses(schoolId, query)`
   → Amplify routes to Next.js Lambda

3. Lambda calls Postgres
   → RPC `search_school_courses(school_id, query_text, audience)` runs in DB
   → Bound parameters, no string interpolation
   → Returns matching courses with equivalency counts

4. Student picks a course
   → POST to `getCourseEquivalencies(courseId, mode, filters, page)`
   → RPC paginates in Postgres (no in-Node filter/sort)
   → Joins courses → equivalencies → schools, applies in-state filter
   → Returns 20 rows + total count

5. UI renders
   → Pre-approval warning component on every row
   → Savings calculation deterministic (cost_in_state vs out_of_state)
   → "Save course" button writes to user_bookmarks
```

---

## Data Flow: Student uploads degree audit (Stellic PDF)

```
1. Student clicks "Upload degree audit"
   → Browser requests presigned S3 PUT URL via server action
   → Lambda generates URL, scoped to user's prefix
   → Returns URL to browser

2. Browser PUTs PDF directly to S3
   → equivly-student-uploads/degree-audits/{user_id}/{upload_id}.pdf
   → Encrypted with KMS CMK
   → S3 PutObject event → EventBridge → Step Functions

3. Step Functions: degree-audit-parser
   ├─ Step A: Lambda invokes Amazon Textract on the PDF
   │  → Returns structured text + tables
   │
   ├─ Step B: Lambda validates structure (looks like Stellic?)
   │  → If not: write failure to degree_audits.parse_status, exit
   │
   ├─ Step C: Lambda calls Bedrock (Claude Sonnet 4.6)
   │  → Wrapped via packages/ai SDK (logs, retries, strips PII)
   │  → Prompt asks for {major, catalog_year, completed[], remaining[]}
   │  → JSON-mode response
   │
   ├─ Step D: Validate JSON schema, retry up to 2x on failure
   │
   ├─ Step E: Persist results
   │  → degree_audits.remaining_requirements (jsonb)
   │  → ai_inferences row (input hash, model, output, confidence, cost)
   │
   ├─ Step F: For each remaining requirement, search course_equivalencies
   │  → Surface in user_planned_courses suggestions
   │
   └─ Step G: Notify user via WebSocket / poll → UI updates

4. Student reviews extracted requirements
   → Confidence < 0.70: show "manual entry" form
   → Confidence 0.70-0.85: show with "please review" banner
   → Confidence ≥ 0.85: show parsed result directly
```

---

## Data Flow: Admin uploads school CSV

```
1. Amarnath logs into admin.equivly.com
   → Allowlisted email check
   → Authorized

2. Admin selects "Upload equivalency CSV" for {school_id}
   → Browser parses CSV with PapaParse (instant validation)
   → Browser shows preview + count + obvious format errors

3. Admin clicks "Upload to S3"
   → Server action returns presigned PUT URL
   → Browser PUTs to: equivly-school-data/raw/{school_id}/{date}/equivalencies-{v}.csv

4. S3 PutObject event → Lambda: csv-validator
   ├─ Reads CSV from S3
   ├─ Validates schema (column presence, types, ranges, refs)
   ├─ Resolves source_school_name → school_id via aliases / fuzzy match
   ├─ Diffs against existing course_equivalencies for this school
   ├─ Writes report to equivly-school-data/validated/...
   └─ Updates admin UI via Supabase Realtime

5. Admin reviews:
   → Counts: X rows valid, Y rows warning, Z rows error
   → Inline diff: this many added, this many updated, this many deleted
   → Inline editing for failed rows

6. Admin clicks "Accept and ingest"
   → Server action calls csv-ingester Lambda
   → Lambda runs single transactional Postgres write
   → admin_audit_log row created

7. School configuration goes live
   → Cache busted
   → Student searches immediately reflect new data
   → Confirmation email sent to school's data contact
```

---

## CDK Stack Layout (Infrastructure as Code)

```
infra/
  bin/
    equivly.ts                    # entry point, instantiates stacks
  lib/
    network-stack.ts              # VPC if needed, future Phase 2
    storage-stack.ts              # S3 buckets, KMS keys, lifecycle
    compute-stack.ts              # Lambda functions, layers
    pipelines-stack.ts            # Step Functions state machines
    auth-stack.ts                 # Cognito (Phase 2)
    monitoring-stack.ts           # CloudWatch dashboards, alarms, SNS
    security-stack.ts             # WAF rules, GuardDuty, Security Hub
    amplify-stack.ts              # Amplify Hosting apps + custom domains
    bedrock-stack.ts              # IAM roles for Bedrock access
  package.json
  cdk.json
  tsconfig.json
```

Three deployments:
- `dev` account → developer sandboxes
- `staging` account → pre-prod
- `prod` account → real users

---

## Network & Security Posture (Phase 1)

- No VPC. Lambdas connect to Postgres over the public internet via TLS + connection-string credentials in Secrets Manager.
- All S3 buckets have "Block all public access" enabled.
- Public assets (school logos) served via CloudFront with signed URLs where appropriate; otherwise via OAC (Origin Access Control) from CloudFront → S3.
- WAF managed rule sets:
  - AWSManagedRulesCommonRuleSet (OWASP Top 10)
  - AWSManagedRulesAmazonIpReputationList
  - AWSManagedRulesAnonymousIpList
  - AWSManagedRulesBotControlRuleSet (when traffic warrants)
- Custom WAF rules:
  - Rate limit: 1000 req / 5 min / IP for non-auth endpoints
  - Rate limit: 100 req / 5 min / IP for auth endpoints
  - Block known-bad IPs (manually curated list)
- IAM:
  - Identity Center for human SSO
  - Per-Lambda execution role, least privilege
  - No long-lived access keys
- Secrets Manager:
  - Database connection strings
  - Resend API key
  - Mapbox token
  - Bedrock not needed (uses execution role)

---

## Cost Estimate (Phase 1, monthly)

Assuming UD only with 200-500 active students:

| Service | Estimate |
|---|---|
| Amplify Hosting | $20-40 |
| CloudFront + Route 53 | $10-20 |
| Lambda | $5-15 |
| Step Functions | $1-5 |
| S3 (storage + requests) | $5-15 |
| Bedrock (Claude + Titan) | $30-50 |
| Textract | $5-15 |
| CloudWatch | $5-15 |
| Secrets Manager | $5 |
| KMS | $1-3 |
| WAF | $20 (fixed) |
| Sentry | $26 (Team plan) |
| Resend | $20 (Pro plan) |
| Mapbox | $0-50 (free tier likely sufficient) |
| Supabase | $25 (Pro) |
| **Subtotal** | **~$200-340** |

Phase 2 (10 paying schools, 5K active students): ~$800-$1500/month.
Phase 3 (100 schools, 50K students): ~$5K-$10K/month.

Set up AWS Budgets with alarm at $500/month for Phase 1.

---

## Disaster Recovery

- **RTO** (Recovery Time Objective): 4 hours for production
- **RPO** (Recovery Point Objective): 24 hours of data loss maximum (daily snapshots)

Backup strategy:
- Postgres: Supabase automated daily backups (7-day retention on Pro plan); push to S3 weekly
- S3 buckets: cross-region replication to us-west-2 for `equivly-school-data` and `equivly-backups`
- Code: GitHub itself + AWS CodeCommit mirror (free)

Failover plan (when needed in Phase 2+):
- DB read replica in second AZ
- Amplify multi-region
- Documented in RUNBOOKS.md

---

End of architecture document.
