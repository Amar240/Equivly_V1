# School Onboarding Checklist

Use this checklist for every new school — pilot or paid. Same process, every time.

## Pre-call (before the demo)

- [ ] Pull school's College Scorecard data into `schools` table (already done for ~6,000 U.S. institutions)
- [ ] Configure `school_configurations` row with publicly known URLs:
  - [ ] Transfer matrix URL
  - [ ] Pre-approval form URL (if public)
  - [ ] Advisor booking URL (if public)
  - [ ] Transcript submission URL (if public)
  - [ ] Registrar email/phone (from school directory)
- [ ] Pre-load any publicly available equivalency data (e.g. UD's transfer matrix scrape)
- [ ] Add school logo to S3 `equivly-public-assets/school-logos/{school_id}.png`
- [ ] Set brand colors from school's website
- [ ] Verify the demo will work with their data — search a real course, see real results

## Demo call (20 minutes)

- [ ] 0-3 min: intro, why we built this
- [ ] 3-12 min: demo with their school's data
- [ ] 12-17 min: their questions, listen, take notes
- [ ] 17-20 min: the ask — pilot MOU, no cost, no contract, only feedback
- [ ] Capture every objection, every pain point in `institutional_leads.notes`

## Post-call (within 2 hours)

- [ ] Send pilot MOU + Calendly link in same email
- [ ] Update `institutional_leads.outreach_stage` to `demo_completed`

## MOU signed

- [ ] File MOU in shared drive
- [ ] Schedule 60-min "data session" with school's registrar
- [ ] Send the three CSV templates: equivalencies, exam-credits, guidance-content
- [ ] Send a one-page "what we need from you" doc

## Data session

- [ ] Walk school through each CSV column, explain
- [ ] Confirm refresh cadence (start of fall + spring semester)
- [ ] Confirm point of contact for data refreshes
- [ ] Get any clarifying questions answered live, not over email

## Data received

- [ ] Validate via admin tool
- [ ] Resolve unmatched courses or other issues with the school's contact
- [ ] Accept ingestion
- [ ] Verify configuration in production
- [ ] Smoke-test: can a student log in, search, see correct results, see school's branding?

## Live announcement

- [ ] Send confirmation email to school with platform URL
- [ ] Provide "share with your community" copy and graphics
- [ ] Announce internally in shared drive / Slack
- [ ] Update `institutional_leads.outreach_stage` to `pilot_active`

## 30-day follow-up

- [ ] Send usage report email: students signed up, searches run, savings shown, pre-approvals completed
- [ ] Schedule 30-min check-in call with school's contact
- [ ] Capture feedback in `institutional_leads.notes`

## 90-day follow-up

- [ ] Send detailed usage report
- [ ] Begin Phase 2 interview cadence: registrar interview + advisor interview
- [ ] If pilot is going well, begin paid-conversion conversation

## 6-month follow-up

- [ ] Detailed case study interview
- [ ] Co-write case study for marketing site (with school approval)
- [ ] If not yet on paid contract, schedule conversion meeting
