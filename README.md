# Equivly Monorepo

Equivly is split into a public marketing site, an authenticated student app, a data ingestion pipeline, and shared workspace packages.

## Apps

- `apps/web`: public Next.js site at `http://localhost:3000`
- `apps/app`: authenticated Next.js app at `http://localhost:3001`
- `apps/ingestion`: TypeScript ingestion pipeline for school, course, and equivalency data
- `packages/ui`: shared UI primitives
- `packages/config`: shared config
- `supabase/migrations`: database schema, triggers, indexes, and RLS policies

## Requirements

- Node.js 20 LTS is recommended. Node 24 currently works, but Node 20 is the safer production baseline for local development.
- pnpm `9.15.4`
- Access to the Equivly Supabase project for cloud-backed local development

Enable pnpm with Corepack:

```bash
corepack enable
corepack prepare pnpm@9.15.4 --activate
pnpm -v
```

Install dependencies:

```bash
pnpm install
```

## Environment

Copy the example files and fill in real values:

```bash
cp apps/app/.env.example apps/app/.env.local
cp apps/web/.env.example apps/web/.env.local
cp apps/ingestion/.env.example apps/ingestion/.env.local
```

The two web apps need Supabase URL/anon keys and local URL values. Feature-specific services need their own keys:

- Supabase: auth, database, service-role server actions
- Stripe: checkout, customer portal, webhook handling
- Resend: email delivery from the public site
- Mapbox: school profile map display
- College Scorecard: ingestion enrichment
- OpenAI: optional ingestion enrichment

For local auth, make sure Supabase allows:

- `http://localhost:3001/auth/callback`
- `http://localhost:3001/auth/callback?next=/reset-password`

## Running Locally

Start the marketing site:

```bash
pnpm --filter web dev
```

Open `http://localhost:3000`.

Start the authenticated app:

```bash
pnpm --filter app dev
```

Open `http://localhost:3001`.

Expected app flow:

1. Register or log in.
2. Complete onboarding.
3. Confirm dashboard access.
4. Check explore, bookmarks, planner, settings, and a school profile page.

## Quality Gates

Run these before building new features:

```bash
pnpm lint
pnpm type-check
pnpm build
```

The production build may need network access because `next/font` fetches Google Fonts during build.

## Ingestion

The ingestion app reads `apps/ingestion/.env.local`.

```bash
pnpm --filter ingestion start
```

Use cloud Supabase only when you intentionally want to write to shared data. Prefer a local Supabase project for risky ingestion experiments.

## Ownership Checklist

- Both apps run locally.
- Auth redirects work.
- Supabase has schools, courses, aliases, and equivalencies.
- Stripe price IDs match the intended account.
- Mapbox renders on school profile pages.
- Resend is available for public-site email flows.
- `pnpm lint`, `pnpm type-check`, and `pnpm build` pass before larger changes.
