# Launch checklist, November 2026

Orbit checked against the "Vibe-Coded" launch checklist the owner uploaded on 21 Nov 2026 (launch blockers, then security, data, testing, deployment and user experience). Checked on 30 Nov 2026. It overlaps with the earlier lists in `docs/security-checklists-2026-11.md` and `docs/PERFORMANCE_CHECKLIST.md`; this file points to them rather than repeating them.

**Marks:** **Held** = already true, with where. **Fixed** = done in the pull request that added this file. **Partly** = done in places. **Owner** = needs the owner's account, decision or hands.

## Launch blockers

| Item | Mark | Where, or what is left |
| --- | --- | --- |
| Secrets are private | Held, **Owner** | No secrets in browser code or Git (`npm run security:secrets` in CI). Left: the office `.env` was pasted into a chat on 2 Nov, so change the database password, session secret and admin password (steps in the update pack). |
| Users can only access their own data | Held | Every page and action checks the role on the server (`requireUser`, `tests/page-access.test.ts`, `tests/permissions.test.ts`). Every query stays in one company (`src/lib/company-scope.ts`, `tests/company-scope.test.ts`). `npm run test:roles` tries it as each role. |
| Login and sessions are secure | Held | Own sign-in with lockout, expiring sessions, device list, http-only cookies, optional authenticator codes (`docs/security-and-launch.md`). |
| Inputs are checked on the server | Held | Forms and API bodies go through zod; uploads are checked by type and size (`tests/file-security.test.ts`). |
| Database and storage private by default | Held, **Owner** | The office database port isn't published; tables have row-level security on; files sit inside the database behind sign-in. Left: check access settings in the Neon and Vercel dashboards. |
| The site uses HTTPS | **Owner** | Vercel is https. The office copy is still http on office Wi-Fi; the steps are in `docs/office-https.md`. Error pages show a reference, never the error itself. |
| You can recover | Held, **Fixed** | Daily checked backups, 30 days plus monthly for a year (`docs/backups.md`). Rollback steps in `docs/production-launch.md`. New: how much could be lost and how long a restore takes (`docs/backups.md`). Left (owner): practise one restore. |
| You know when it breaks | Partly, **Owner** | Admin > Health (errors and, new, page speed), backup warnings on Home. Left: an outside uptime alert to a phone (for example Better Stack or UptimeRobot, free), which needs an account. |
| Core journeys work | Held | `npm run test:acceptance` (all roles, payroll, payslips, payments) and `npm run test:workflows`, against a test database. |

## 1. Security and access

| Item | Mark | Where, or what is left |
| --- | --- | --- |
| Validate inputs; limit upload types and sizes | Held | As above. |
| No SQL injection; escape untrusted content | Held | Prisma everywhere; the few raw queries use parameters. React escapes text; a nonce-based Content Security Policy blocks injected scripts (`src/proxy.ts`). |
| Check authorization on every API, record, file and admin action; test cross-user and cross-company | Held | Enforced by tests (`tests/session-access.test.ts`, `tests/company-scope.test.ts`, `npm run test:security` in CI). |
| Established authentication; MFA for admins | Held, **Owner** | bcrypt passwords, optional authenticator codes. Left: turn on codes for the owner's own Orbit login, and two-step sign-in on GitHub, Vercel, Neon, Google and Cloudflare. |
| Session expiry, secure cookies, CSRF | Held | Idle and absolute session limits; writes from another site are refused (`src/proxy.ts`, `tests/http-security.test.ts`). |
| Secrets in environment variables; separate dev and production | Held, **Owner** | `.env` only, never committed; demo, Vercel and office each have their own. Left: the rotation above. |
| HTTPS, security headers, restricted CORS | Held, **Owner** | CSP, HSTS on https, no-referrer, frame blocking; no CORS headers sent. Left: https for the office copy. |
| Rate-limit sign-in and sensitive endpoints; webhook signatures | Held | Per-address and per-person limits (`src/lib/rate-limit.ts`); no inbound webhooks; the cron call uses a timing-safe secret. |
| Scan dependencies; secret scanning | **Fixed**, **Owner** | `npm run security:dependencies` and Dependabot. New: a high advisory in `effect` (used by the Prisma tool) was failing the gate; it is now pinned to the fixed version. Left: switch on GitHub secret scanning in the repository settings (free for private repos with GitHub's secret protection, if the plan allows). |

## 2. Data and privacy

| Item | Mark | Where, or what is left |
| --- | --- | --- |
| Store only what you need; document what, who and how long | Held, **Owner** | See "What Orbit keeps" below. Left: decide how long messages and files are kept (now: forever). |
| Restrict database access; test row-level security with real roles | Held | Row-level security on every table; the app's own company filter is tested; `npm run test:roles`. |
| Back up on a schedule, test a restore, write down recovery time and data loss | Held, **Fixed** | As above; recovery time and data loss are now in `docs/backups.md`. |
| Export and delete a person's data | Held, **Owner** | Close login in My account anonymises it; CSV exports in each module. Left: decide who handles a request to erase HR records. |
| Review privacy notice, consent and legal duties with a professional | **Owner** | `/privacy`, `/terms`, `/careers/privacy` exist. Left: a DPDP Act review, and parental consent for under-18 students. |
| Useful activity logs without secrets | Held | Activity log and sign-in events; logs and Admin > Health never keep passwords, tokens or error text (`tests/telemetry.test.ts`). |

### What Orbit keeps

| What | Who can see it | How long |
| --- | --- | --- |
| Staff profiles, salary, bank, documents | HR and admins; pay only admins; each person their own | While employed, then as an exited record |
| Attendance, leave, timesheets, expenses | The person, their manager, HR and admins | Kept |
| Payslips and payroll runs | Admins; each person their own payslips | Kept (tax records) |
| CRM leads, contacts, deals, invoices, quotes | Sales, managers and admins by role | Kept (invoices are tax records) |
| Job applicants and resumes | Managers and admins running recruitment | Deleted 12 months after rejection (Admin > Settings > Careers) |
| Staff messages and shared files | Only the people in the conversation; channels to all staff | Forever until the owner sets a period |
| Sign-in events and activity log | Admins | Kept |
| Page speed and error counts | Admins (Admin > Health) | 24 hours, no names or addresses |
| Backups (everything) | Superadmin only | 30 days, plus the first of each month for 12 months |

## 3. Testing and reliability

| Item | Mark | Where, or what is left |
| --- | --- | --- |
| Unit tests for critical logic; integration tests for APIs and the database | Held | 237 tests in `tests/`, `npm run test:security` against a real database in CI. |
| End-to-end tests for core journeys, rerun after changes | Partly | Acceptance, workflow and role scripts exist and run against a test database by hand before a release (`docs/TESTING.md`); not yet in CI. |
| Errors, timeouts, unavailable services, slow connections | Held | Error pages with a reference, offline note, outbound calls time out at 10 s, mail at 15/60 s, grey loading blocks on every page. |
| Retries only where safe; idempotent critical operations | Held, **Fixed** | Approvals use guarded updates (a second press gets "already decided"); document numbers are taken inside a transaction. New: bulk payslip and certificate emails run once per month or workshop at a time and skip people who already have theirs. |
| Simultaneous requests on important operations | Held | Approvals return 409 when already decided; numbering is serialised in the database (`tests/company-numbers.test.ts`). |
| Realistic load test | **Owner** | Not done: ten staff on one office computer. Worth one run with k6 against the demo copy before opening Orbit to more people. Admin > Health now shows real page speed. |
| Caching with a clear expiry plan | Held | No shared cache of personal data; private files send `no-store`; static files are cached by hash. |

## 4. Deployment and operations

| Item | Mark | Where, or what is left |
| --- | --- | --- |
| Version control and review before release | Held | Every change is a pull request the owner merges. |
| Tests, lint, build and security checks in CI; coverage targets | Held, **Fixed** | `.github/workflows/ci.yml`. New: `npm run test:coverage` in CI fails if invoices, credit notes, payroll, commission or document numbering drop below 80% of lines or branches covered (today about 90%). |
| Separate test and production data | Held | Demo data only goes into a database named demo or test (`scripts/seed-demo.ts`); Vercel demo, Vercel production and the office each have their own database. |
| Deployment steps, health checks, rollback | Held | `docs/production-launch.md`, the update pack, `/api/health`. |
| Error tracking, uptime checks, alerts, an owner who responds | Partly, **Owner** | In-app error references and Admin > Health. Left: an outside uptime alert and a named person (see `docs/incident-plan.md`). |
| Who to contact in an incident, how to restore, how to tell staff | **Fixed** | `docs/incident-plan.md` (names to fill in). |

## 5. User experience and documentation

| Item | Mark | Where, or what is left |
| --- | --- | --- |
| Keyboard, visible focus, labels, contrast, screen readers | Held | Focus rings, `aria-current`, `role="alert"` on errors, contrast tests for the brand colours (`tests/brand-colours.test.ts`), kept through the Bauhaus restyle. |
| Test on mobile, desktop and the browsers staff use | Held, **Owner** | Every page checked at 375 px; screenshots at desktop and phone width with each look change. Left: a budget Android phone over mobile data. |
| Clear errors, loading states, search metadata | Held | Plain-English messages, loading placeholders; the staff app is marked not to be indexed, the careers page has its own metadata. |
| Document the architecture and setup | Held | `AGENTS.md` and `docs/`. |

## Left for the owner, in one list

1. Change the database password, session secret and admin password (after a backup).
2. Put the office copy on https (`docs/office-https.md`).
3. Turn on authenticator codes for your own login, and two-step sign-in on GitHub, Vercel, Neon, Google and Cloudflare.
4. An outside uptime alert to your phone, and fill in the names in `docs/incident-plan.md`.
5. Practise one restore from a backup.
6. Switch on Vercel Deployment Protection, and GitHub secret scanning if the plan allows.
7. Decide how long messages and files are kept, and who handles erasure requests.
8. DPDP review of the privacy notice and terms; parental consent for under-18 students.
9. Try Orbit on a budget phone; one load test before opening it to more people.
