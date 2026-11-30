# Orbit

Internal operations software for **Edubotics Global** (Kochi, Kerala). One app for the whole team, starting with:

- **CRM**: leads, institutions (schools, colleges, companies), contacts, a deal pipeline in ₹, and follow-ups (calls, visits, meetings, tasks).
- **HRM**: employee records, departments, reporting lines, leave requests with manager approval, leave balances, and the holiday calendar.
- **Attendance**: check-in/out, a monthly calendar per person, a "last six months" chart with a square per day shaded by hours worked, and a daily register for managers. Statuses follow Edubotics HR V1.2: Present, ID (incomplete duty), OD (overtime duty), Mis-punch, Absent, Leave. Employees request a fix for a missed punch-out; managers approve. Monthly CSV export.
- **Onboarding**: a standard joining checklist (added automatically for new joiners), document upload (Aadhaar, PAN, bank details, offer letter; PDF or image up to 5 MB, visible only to the employee and admins) with admin verification, training modules with progress, and an asset register (laptops, access cards, lab and robotics kits).
- **Payroll**: salary per employee (Basic + HRA + special allowance, with history), a monthly payroll run with loss-of-pay from approved unpaid leave and proration for mid-month joiners or leavers, hand-entered bonuses and deductions, finalize and mark paid, printable payslips each employee can see, and a CSV export. PF, ESI, professional tax and TDS are switches under **Admin → Settings**, all off by default.

- **Projects and tasks**: every school programme, college workshop, final-year project or internal job runs through the same eight steps (Create → Assign → Plan → Execute → Review → Approval → Handover → Complete), with a team, milestones and tasks. A won CRM deal starts its delivery project in one click, with the institution and programme filled in. Approval is a gate: an admin or the owner's manager approves or sends it back with a note.
- **Approvals**: one inbox for managers and admins with projects, timesheets, leave, missed punch-outs, expense claims, inventory requests and purchase orders.
- **Inventory**: robotics and IoT kits, parts and consumables counted by quantity, with a stock history for every item. Anyone can request items (usually for a project); the requester's manager or an admin approves; an admin issues them and later records what came back and what was lost or used up. Items at or below their low-stock level are flagged in the sidebar and on the home page. Equipment issued to one person (laptops, access cards) stays in HR → Assets.
- **Progress updates and files** (from Task Flow): each task has its own page with a progress slider, reports, file attachments and history. The project owner can ask the assignee for an update, which waits on their Home and My work until they post one. Project pages have an updates feed and files; the Projects page shows tasks by status, what needs attention and recent activity; Team workload shows who is carrying what.
- **My work and timesheets**: each person's tasks ordered by update requests, then what is overdue and due next; a daily work log (start and end time with lunch left out, what was done, status, files) that fills the weekly timesheet, submitted to the manager for approval. Managers see everyone's logged work under Team daily work.
- **Expense claims**: staff claim back travel, food, stay, kits and other work spending, with a photo or PDF of the receipt and an optional project or school. Travel in their own two-wheeler or car is paid per km at rates set under **Admin → Settings** (0 = enter the fare by hand). The manager or an admin approves in Approvals, optionally a lower amount. Approved claims are added to the next payroll run on top of net salary and listed on the payslip; an admin can instead mark one paid separately (cash, UPI). Team expenses shows totals by person and category with a CSV download.
- **Purchases**: vendors (with GSTIN, state and payment terms), purchase orders that anyone can raise and the requester's manager or an admin approves in the Approvals inbox (admins' own orders are approved automatically), a printable order for the vendor, and deliveries recorded against the order. Stock items that arrive go straight into inventory at the order's price. Admins enter the vendor's bill (with a photo or PDF), record payments with any TDS held back, and see what is owed on **Payables**, by vendor and how late. GST is CGST + SGST for Kerala vendors and IGST for others. Spreadsheet download of all bills for the accountant.
- **School sessions** (operations): each school's programme for the academic year with its trainers and weekly timetable (company holidays skipped), a week schedule that warns about clashes and trainers on leave, session logs (held, cancelled, missed) filled in by the trainer, a printable progress report for the school, and a monthly report by trainer and school with a spreadsheet download.
- **School invoicing**: GST invoices from a won deal or by hand (CGST + SGST inside Kerala, IGST otherwise, SAC 999293 at 18% by default), numbers like EBG/26-27/001 that restart each April, printable invoices, payments with any TDS held back, and a payments-due list by school and how late. Only admins and managers see invoices. Company GSTIN, PAN and bank details go under **Admin → Settings**.
- **Credit notes**: correct or partly cancel an issued invoice the GST way, from the invoice page (Billing → Credit notes lists them all). A credit note takes off quantities or rates from the invoice lines, with the same GST rates and the same CGST + SGST or IGST split, and gets its own number like EBG/CN/26-27/001 that restarts each April. It lowers what the school owes on that invoice, so Payments due, reminders and the school page follow. If the school had already paid more than the invoice is now worth, the difference shows as money to refund, and the refund is recorded on the credit note. Credit notes can be emailed with a PDF and downloaded as a spreadsheet for the GST return; past 30 November after the invoice's financial year the page warns that GST can no longer be reduced.
- **Accounts summary** (Billing → Accounts summary, admins and managers): one page per financial year with income and spending by month, a simple profit and loss, money actually received and paid, GST collected on invoices less credit notes against GST on vendor bills, TDS held back both ways, and what is owed today. It reads the invoices, credit notes, refunds, workshop fees, vendor bills, payroll and expense claims already in the app; nothing extra to enter. Downloadable as a spreadsheet for the accountant. Rent, bank charges and anything else paid outside the app are not counted yet.
- **Workshops and certificates** (Operations → Workshops): one-off college and professional workshops, separate from the weekly school programmes. Each has dates, venue or online link, trainers, places, and a fee that each participant pays, the host college or company pays (billed with a normal invoice), or nobody pays. Participants are added one by one or pasted from a spreadsheet or Google Form; fees are recorded per person (discounts and waivers allowed), and each payment gets a numbered receipt (EBG/R/26-27/0001) showing the GST inside the fee, to print or email; trainers tick attendance day by day on their phones. Once the last day is reached, everyone who attended enough days (75% by default) and has paid gets a numbered certificate (EBG/CERT/26-27/0001, restarting each April) as a PDF: print a whole workshop at once or email each person theirs. Who signs on the right, and a picture of their signature, is set in Admin → Settings → Workshop certificates. Any certificate number can be checked on the Workshops page.
- **Recruitment**: jobs with a stage board (Applied, Screening, Interview, Offer, Hired), candidates with resumes, interviews booked with any staff member who rates the candidate, offers (admins only) with a numbered offer letter (PDF, emailed from the app), and one click to move a hire into HR onboarding with salary and login.
- **HR letters** (HR → Letters, and Letters and certificates on each profile): appointment letter, confirmation after probation, salary revision or promotion, experience certificate, employment certificate (with address as proof if wanted), salary certificate, no objection certificate, warning letter, show cause notice, internship certificate for staff interns, training certificate, relieving letter, ID card and an annual salary statement from payslips. Offer letters come from Recruitment and relieving letters are issued when someone is marked as left. Each one is filled in from the person's record and Admin → Settings, numbered EBG/HR/26-27/0001 (restarting each April), kept with who issued it and when, downloaded as a PDF on the letterhead and emailed from the company account. A letter can be issued again as a fresh copy or cancelled; its number stays used. Letters that show pay are for admins only; HR issues the rest. People download their own from their profile. Who signs them, the website and registration number on the letterhead, and the starting probation (3 months) and notice (30 days) are set in Admin → Settings → HR letters.
- **Notice board**: admins and managers post company announcements and policies (with an optional PDF or image). Announcements show on everyone's Home; a notice can require everyone to read and acknowledge it, with a due date and a list of who hasn't yet. Changing a policy can ask everyone to acknowledge again.
- **Helpdesk**: staff raise requests to the admin team (equipment, repairs, letters, payslip queries, accounts, supplies, travel) with a category, priority and attachments; admins assign, comment and move them through open, in progress and done, and the requester sees each change on Home. Requests can point at an HR asset.
- **Emails**: invoices, quotes, payslips and interview invites go out from the company's own mail account (set up under **Admin → Settings → Email**, e.g. Gmail or Google Workspace with an app password), only when someone presses Send. Each email starts from a ready message that can be changed, with the PDF attached (a calendar invite for interviews). Payments due has a one-click reminder per school listing all its overdue invoices. "Email all payslips" and "Email all certificates" send in the background and leave an Inbox note saying who got theirs. Nothing is sent until a test email goes through, every email is listed with its sender and result, and invoices, quotes and payslips also have a PDF download.
- **Phone app** (`mobile-app/`, Android and iPhone, built with Expo; every screen is becoming a phone screen, module by module): staff sign in once (with their sign-in code if they use one) and get Home with check in and out, hours today and what is waiting on them; My leave (balances, ask for leave, cancel, coming holidays); Approvals (approve or reject leave, timesheets, expense claims, projects, kit requests, purchase orders and missed punch-outs, with a note); My work (tasks by due date, change status) and Timesheet (log time, send the week); Messages as a tab; and More, which lists every page their role can open, with a search box. Pages without their own phone screen yet are the real Orbit pages shown inside the app, already signed in, so everything the website does works on the phone with the same role checks. Signing out on the phone, the idle limit or ending the session in Admin signs the app out too. Orbit can also be added to a phone's home screen from the browser. The app needs Orbit on an https address; see `mobile-app/README.md` and `docs/office-https.md`.
- **Group of companies**: Orbit can hold several companies (Edubotics Global plus, say, Edubotics Kids). Each company has its own people, logins, records, settings, GSTIN, bank details, letterhead, signatories, email account and its own document numbers (each company picks its own prefix, so EBG/26-27/001 and EBK/26-27/001 run side by side). Staff only ever see their own company. The **superadmin** (the owner, at first) has **Group → Companies**: every company with its people, open leads and deals, this year's invoicing and latest activity, a form to add a company (optionally with its first admin, who becomes its owner), and a company picker in the top bar and on My account. Picking a company opens it with the owner's view, Activity log included; this browser stays in it until switched back. Backups copy every company, so only the superadmin can see, download or restore them.
- **Daily checklists**: repeating checklists (every working day, weekly, monthly or before each school session) set up by admins and managers for chosen people, a role or everyone. Staff tick items on Home or their phone with an optional note or photo (some items can require a photo); overdue and missed ones are flagged to their manager, with history per person and per checklist. Session checklists show on the school session page.
- **Teamwork** (like Microsoft Teams, inside Orbit): private one-to-one and group **Messages**, open **Channels** for teams and topics that anyone can find and join (new members read them from the start), files in any chat (up to 5 per message, 10 MB each; photos show in the chat, every conversation has a Files tab), a shared **Files** area with folders for all staff or for chosen people (admins can open every folder), and **Meetings** with invitees, agenda, shared notes, yes/maybe/no replies, Inbox alerts, the Calendar and an add-to-calendar file. **Video calls**, one-to-one or group: the camera button in any chat, group or channel starts a call, opens it in a new tab and posts a Join card for the others (with an Inbox line); meetings get a call link made automatically (or a pasted Google Meet, Zoom or Teams link) and a Join button 15 minutes before. Calls run on Jitsi (the free meet.jit.si, or your own server via `CALL_SERVER`) over https, so camera and mic work from the office copy too; the first person in a call signs in to Jitsi once. Under **Admin → Settings → Teamwork** it can be kept to logins on the company email domain; anyone else cannot open it or be added. Files and messages are stored in the database, so the daily backup includes them; all Teamwork files together are capped at 2 GB (`TEAMWORK_STORAGE_MB`).

## How it works

| Area | What people can do |
|---|---|
| Home | Your next priority, open tasks, hours this week, project health, approvals waiting, CRM follow-ups, who is on leave, holidays. Admins also see pipeline and won-this-month |
| My work / Projects | Tasks assigned to you; projects you are on (managers: also their team's; admins: all) |
| Timesheet | Log each day's work against a task or project (it can also move the task's progress), submit the week, see it approved or sent back. Managers and admins also see Team daily work |
| Approvals | Managers and admins approve projects, timesheets, leave, attendance fixes, expense claims, kit requests and purchase orders in one place |
| Expenses | Claim travel and other spending with a receipt; see what is waiting, approved and paid. Managers: Team expenses |
| Notice board | Everyone reads announcements and policies and taps "I have read this" where asked; admins and managers post, pin, archive and see who hasn't read |
| Leads | Capture enquiries, log calls, then **Convert** one into an institution + contact + deal in one step |
| Deals | Board by stage (Prospect → Demo → Proposal → Negotiation → Won/Lost) with programme, students covered and value |
| Institutions / Contacts | Every school, college or company and the people there, with all their deals and activity |
| Follow-ups | Your overdue, today and upcoming follow-ups |
| People | Directory; admins add and edit employee records and can create a login at the same time |
| My leave | Balances per leave type and requests. Sundays and company holidays are not counted |
| Leave approvals | Managers approve their direct reports; admins can approve anyone |
| Admin → Users | Create logins, set roles, reset passwords, disable access, turn off sign-in codes after a lost phone |
| Group → Companies | Superadmin only: every company in the group, add a company, open one to work in it |

**Roles**: `ADMIN` (HR records, assets, document verification and settings), `MANAGER` (approves their team's leave and attendance fixes, runs their onboarding and training), `EMPLOYEE`. Everyone can use the CRM; only admins delete CRM records.

## Docs for developers and coding agents

Start with [AGENTS.md](AGENTS.md). It links the product brief ([docs/PRD.md](docs/PRD.md)), [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [code style](docs/CODE_STYLE.md), [security rules](docs/SECURITY.md) and [testing](docs/TESTING.md).

## Tech

Next.js 16 (App Router, server actions) · TypeScript · Tailwind CSS 4 · PostgreSQL · Prisma 7. Sign-in is email + password with a signed, HTTP-only session cookie, plus an optional 6-digit code from an authenticator app (My account → Sign-in codes, with ten one-time backup codes).

## Run it in the office without hosting

One office computer can run the whole app with Docker Desktop, and staff on the same Wi-Fi use it from their browsers. Plain step-by-step guide: [docs/run-on-your-computer.md](docs/run-on-your-computer.md).

Orbit is moving to Convex module by module (the Notice board first). Convex runs on the same office computer; `.env` needs `CONVEX_INSTANCE_SECRET` (see `.env.example`). Details: [docs/convex.md](docs/convex.md).

The public careers page (`/careers`) and how to put just that page on the internet later: [docs/careers-page.md](docs/careers-page.md).

Working on the code with Claude Code (shared design skills, plugins and ground rules): [docs/claude-code-setup.md](docs/claude-code-setup.md).

## Run locally

Requires Node 22+ and PostgreSQL 14+.

```bash
cp .env.example .env            # set DATABASE_URL and SESSION_SECRET
npm install
npm run db:migrate              # create tables
SEED_ADMIN_EMAIL=you@eduboticsglobal.com SEED_ADMIN_PASSWORD='choose-a-password' SEED_ADMIN_NAME='Your Name' npm run db:seed
npm run dev                     # http://localhost:3000
```

The seed adds departments, leave types (15 casual and 3 sick days a year, plus unpaid LOP), the fixed-date national holidays and four training modules. Working hours (default 9 h, OD after 30 extra minutes) and weekly offs (default Saturday and Sunday; set Sunday only if Saturdays are working days, as the operating calendar's Saturday reviews assume) are under **Admin → Settings**. On an empty plan it also loads the June 2026 – May 2027 operating calendar into **Plan → Annual plan** (see [docs/operating-plan.md](docs/operating-plan.md)). It also adds the Kerala general holiday list for 2026 and 2027 (Onam, Vishu, Eid, Deepavali and the rest); moon-dependent and not-yet-notified dates are marked tentative. Confirm or correct them, and add later years, under **HR → Holidays**, and adjust quotas under **Admin → Leave types**.

## Deploy

Any Node host plus a managed PostgreSQL works. For a 10-person team the simplest options are:

- A small VPS (e.g. Mumbai/Bangalore region) running `npm run build && npm start` behind Nginx, with Postgres on the same box or managed.
- A platform such as Railway or Render with their Postgres add-on.

On each deploy run `npm run db:deploy` before starting the app. Set a long random `SESSION_SECRET` (`openssl rand -base64 48`) and serve over HTTPS.

For the supported Docker release process, readiness probe, first-hour checks and rollback steps, follow [docs/production-launch.md](docs/production-launch.md). `GET /api/health` returns 200 only when the application can reach PostgreSQL.

## Local presentation data

To try the app with made-up data, point `DATABASE_URL` at a separate, empty database whose name contains `demo` or `test` (for example `edubotics_demo`), run `npm run db:seed` and then `npm run db:seed-demo`. It adds eight made-up staff with logins for every role (admin, HR, manager, trainers, sales and an engineer, all `*.demo@example.com`) and a few weeks of schools, deals, invoices, workshops, internships, school sessions and a work plan around today, and prints the shared password once. It refuses any other database name (unless `DEMO_SEED_ALLOW=yes`) and any database that already holds people, schools, leads, invoices, projects or workshops, so it can't touch the office data. Running it again only resets the demo passwords.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` / `npm run lint` | Checks (also run in CI) |
| `npm run db:migrate` | Create a migration after editing `prisma/schema.prisma` (also refreshes `src/lib/prisma-relations.ts`) |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Starter data and first admin |
| `npm run db:seed-demo` | Made-up demo staff and data, on a separate demo database only |
| `npm run test:acceptance` | Four role profiles, permissions and disposable payroll lifecycle |
