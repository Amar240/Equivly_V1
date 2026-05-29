# Explaining Equivly's Architecture to a Non-Technical Person

A toolkit. Three diagrams, three scripts, one rule: never say a word like "Lambda" or "Postgres" unless they ask first.

---

## Choose your audience

Different non-technical people need different versions of this conversation. The diagrams stay the same; the script changes.

| Audience | Goal of the conversation | Time | Lead with |
|---|---|---|---|
| **Alec (co-founder)** | Make him fluent enough to handle "where does the data live, is the AI safe, is this scalable" without calling you | 30-45 min | Diagram 1 (system overview), then Diagram 2 (a real journey) |
| **Pilot school registrar (Lori, IT)** | Earn trust. Prove their data is safe and their IT department can approve us | 10-15 min | One sentence first, then Diagram 1 only. Don't show #2 or #3. |
| **Investor** | Prove this is a real engineering effort, not a Cursor toy | 15-20 min | Diagram 1, then Diagram 3 (use cases), then mention scaling math |
| **Future hire (sales/CS)** | Make them confident handling product questions | 30 min | All three diagrams in order |
| **Family/friend** | Help them describe what you do at Thanksgiving | 5 min | Diagram 1, just the four colored boxes |

I'd start with Alec. He's the person who most needs the fluency.

---

## Diagram 1 — The System Overview

**File:** `diagrams/01-system-overview.svg`

### What's on it

Four colored layers, top to bottom:
1. **Front Door (blue)** — the security and speed layer. Phone book, security guard, lock icon, global cache.
2. **Applications (green)** — three websites: marketing, student app, internal admin tool.
3. **The Brain (yellow/amber)** — database, file storage, workers, AI.
4. **Watchdogs (purple)** — logs, error tracking, audit log, backups.

### Script — what to say (5 minutes)

> "This is everything Equivly is, in four boxes. Read it top-to-bottom — that's the order data moves.
>
> **The blue box at the top is the front door.** When anyone visits equivly.com, they pass through here first. There's a phone book that turns the URL into an address, a security guard that blocks attacks, a lock that encrypts the connection, and a global cache that makes pages load fast even from Texas or California. We didn't build any of this — Amazon runs it for us. We just turn it on.
>
> **The green box is the applications.** Three different websites built from the same codebase: a marketing site for registrars to learn about us, a student app where students search and plan, and an internal admin tool that only we can log into. When you hear me say 'app.equivly.com,' that's the middle one.
>
> **The yellow box is where the actual work happens.** Four parts. The database — that's where we store every school, every course, every equivalency, every student account, every saved course. File storage is for things that aren't database rows: degree audit PDFs students upload, school CSV files we ingest, school logos. Workers are little programs that run on demand — when a student clicks search, a worker spins up, runs the search, and shuts down. We pay only for the milliseconds it ran. And AI is the smart part — it reads degree audit PDFs and pulls out the major, the remaining requirements, all that. **Important: the AI lives inside Amazon. Student data never leaves Amazon. That matters when an IT department asks where data goes.**
>
> **The purple box at the bottom is the watchdogs.** They run all the time, watching everything else. Logs (so we can debug), error tracking (so we know when something breaks), audit log (so we have a record of every AI suggestion and every admin action — which is what registrars want to see), and backups (so if something goes wrong, we restore).
>
> The whole thing scales by adding rows to the database. Adding a 10th school doesn't change any of the boxes. Adding the 100th school doesn't change any of the boxes. That's the whole magic — it's one platform with many configurations."

### Likely follow-up questions

- **"Where is the data physically stored?"** Amazon Web Services data centers in Virginia (us-east-1 region). Encrypted. Redundant. They host every major bank.
- **"What if the AI says something wrong?"** Three things. (1) The AI never makes a final decision — every AI suggestion is a suggestion, with a confidence score, and a human always approves. (2) Every AI output is logged in the audit log so we can review. (3) The AI is sandboxed to one school's data at a time — UD's data is never used for Penn State students.
- **"What if Equivly goes out of business?"** Schools own their data. We have it under a contract that says we return it on termination, and they can export anytime. The platform code is in our possession; if we're acquired or wind down, the school's data is portable.
- **"Are you HIPAA compliant?"** HIPAA is medical. We're not in healthcare. The relevant rule is FERPA, which is education. We're FERPA-compliant by being designated a "school official with a legitimate educational interest" in the contract — same legal status as Stellic and Transferology.

---

## Diagram 2 — One Student's Journey

**File:** `diagrams/02-student-journey.svg`

### What's on it

A sequence diagram. Time flows top to bottom. Five vertical "lanes": Sarah (the student), the Equivly App, the Database, the AI, and the Audit Log. Numbered steps 1-10 show what happens when Sarah opens the app and searches for a course.

### Script — what to say (3-5 minutes)

> "Let me show you what actually happens when a student uses Equivly. This is a real student named Sarah looking up MATH 241.
>
> Step 1, Sarah types 'MATH 241' into the search box. Step 2, the app asks the database 'do we have any courses called MATH 241 at her school?' Step 3, the database comes back in under 50 milliseconds with three matches. Step 4, the app shows her the results. Total time so far: under a tenth of a second.
>
> Step 5, Sarah clicks on Calculus I. Step 6, the app asks the database 'what community-college courses are approved equivalents for this UD course?' Step 7, the database returns five equivalents and calculates her savings — $1,200 per course at Delaware Tech vs UD. Step 8, Sarah clicks 'save.' Step 9, the app saves it and updates her checklist with the next thing she needs to do — book her UD advisor for pre-approval — and writes a record in the audit log. Step 10, Sarah sees the next step.
>
> Two things to notice. First, the AI lane on the right is empty in this whole flow — AI is only used for parsing degree audit PDFs, not for normal search. Most of what students do has nothing to do with AI; it's just fast database lookups. Second, every action gets logged in that purple audit log on the far right. Every search, every save, every step Sarah completes — recorded. That's what registrars and IT departments want to see when they're evaluating us."

### Likely follow-up questions

- **"How fast is it?"** Under a second for the whole flow. Most actions are 50-200ms.
- **"What if 1000 students hit it at once?"** The workers scale automatically. Amazon spins up more of them. The database is sized for thousands of concurrent students. We only start worrying about scaling at 50,000+ active users at one time.
- **"Why isn't the AI used here?"** Because it's not needed. Searching the database is fast and accurate. AI is for unstructured stuff — like reading a PDF a student uploads. We use AI where it adds value, not as a marketing word.

---

## Diagram 3 — Who Can Do What

**File:** `diagrams/03-who-can-do-what.svg`

### What's on it

A use-case diagram. Three actor figures on the left: Student (blue), Registrar (green, dashed = Phase 2), Us / Admins (yellow). The big dashed box in the middle is the Equivly Platform. Inside it are ovals showing what each user can do. Lines connect actors to the actions they're allowed to perform.

### Script — what to say (5 minutes)

> "This shows everyone who interacts with Equivly and what each of them is allowed to do.
>
> **Students can do six things.** Search for course equivalents. Save courses with savings shown. Look up AP/IB/CLEP credit. Upload a degree audit PDF. Plan their semesters. Track their checklist. That's what they get for free.
>
> **We — meaning you and me as admins — can do seven things.** Onboard new schools. Upload school CSV data. Configure school branding. Track our sales pipeline. View the audit log. Monitor system health. We're the only people who can log into the admin tool. It's behind an allowlist of email addresses.
>
> **Registrars** — that's the dashed green section — they're Phase 2. They'll be able to review pre-approval requests, evaluate new courses, see AI match suggestions, and pull an audit log of every decision. We're not building this until we have 2-3 schools live on the student platform giving us real feedback. The dashed lines mean 'planned, not yet built.'
>
> The thing to notice: students always have free access. Schools pay an annual license. Students never pay. That's the business model."

### Likely follow-up questions

- **"Why aren't registrars part of Phase 1?"** Because building registrar tools without their input wastes time. We need to live with their feedback for 6 months on the student side first. Then we build their tools from real conversations, not assumptions.
- **"Who's responsible if a registrar overrides an AI suggestion and is wrong?"** The school. Always. The AI never decides. The audit log shows the registrar made the call. The platform recommends; the human decides.
- **"How does a student log in?"** Email and password, or Google. We'll add school SSO (so they log in with their school credentials) in Phase 2 once schools start asking for it.

---

## The 60-Second Pitch (for elevator conversations)

If someone asks "what is Equivly?" and you have one minute:

> "Equivly is a course equivalency platform for U.S. colleges. Students figure out which community-college courses transfer to their school and save thousands of dollars on their degree. Schools license the platform and pay an annual fee; students always access it for free. We're piloting with the University of Delaware now — 200 students already use it — and we're targeting 10 schools by next year. The whole thing runs on Amazon Web Services with AI built in for parsing degree audits. We're competing against Transferology, which is the legacy player, and CourseWise, a Berkeley-Gates project that hasn't commercialized yet. We have a window."

---

## What NOT to say

A few words that immediately make non-technical eyes glaze. Avoid them or define them on first use.

| Don't say | Say instead |
|---|---|
| Lambda | Workers / on-demand programs |
| Postgres / RDS | Database |
| S3 | File storage |
| Bedrock | The AI |
| RAG / embeddings | Smart search |
| RLS / IAM | Access controls |
| CDN | Global cache |
| Microservices | (Don't mention. We don't have them anyway.) |
| Serverless | (Don't mention. Just say "scales automatically.") |
| Monorepo | (Don't mention.) |
| Migration | Changing the database |

---

## Print-friendly version

If you want to hand someone a printable PDF:

1. Open each `.svg` file in your browser
2. Print → Save as PDF
3. Attach to email or print physically

Each diagram is sized to print cleanly on a single landscape page.

---

End of explainer doc.
