# When something goes wrong

A one-page plan for the office: who to call, how to get Orbit back, and what to tell staff. Fill in the names once and keep a printed copy next to the office computer. Launch checklist (Nov 2026), section 4.

## Who to contact

| Role | Name | Phone | When |
| --- | --- | --- | --- |
| Owner (decides on a restore, talks to staff) | _fill in_ | _fill in_ | Always first |
| Person who looks after the office computer | _fill in_ | _fill in_ | Orbit won't open, the computer is off, Docker has stopped |
| Developer | _fill in_ | _fill in_ | Errors after an update, data looks wrong |
| Internet / Cloudflare account holder | _fill in_ | _fill in_ | Orbit works in the office but not from phones or outside |

## What counts as an incident

- Orbit won't open for anyone, or keeps showing "Something went wrong".
- Someone can see records they shouldn't (another person's salary, another company's data).
- Money or numbering looks wrong (invoice numbers repeat, a payslip total is off).
- A password, the `.env` file or a backup file was shared outside the office.
- Home shows a red backup warning for more than a day.

## First 15 minutes

1. **Write down** what happened, when, and who saw it (a screenshot helps). Don't delete anything.
2. **Check the basics** on the office computer: is it on, is Docker Desktop running, does `docker compose ps` show `app`, `db` and `backup` as running? `docker compose up -d` starts anything that stopped.
3. **Look at Admin > Health** (error references and page speed) and **Admin > Activity log**.
4. If someone can see what they shouldn't, or a secret was shared: **stop access** first (`docker compose stop app`), then call the developer.

## Getting Orbit back

- **After a bad update:** go back to the previous version (`docs/production-launch.md`, section 5, "Rollback"), then `docker compose up -d --build`.
- **Data is damaged or lost:** restore the newest good backup (`docs/backups.md`, "Bring a backup back"). The owner decides, because anything entered after that backup is lost. How much can be lost and how long it takes are in `docs/backups.md`, "How much could be lost".
- **A secret was shared:** take a backup, then change the passwords and session secret (steps in the update pack), and sign everyone out from **Admin > Users**.
- Before letting staff back in, check: sign-in works, Home loads, one real task works (for example open a lead or a payslip).

## Telling staff

Send one short message on the office WhatsApp group (Orbit may be down):

> Orbit is down since [time]. We're fixing it. Please note any work on paper and enter it when it's back. Next update by [time].

When it's back: say so, say from which time anything has to be re-entered (the backup time if one was restored), and say whether anyone has to change their password.

## Afterwards

Within a week, write three lines in the project notes: what happened, why, and what changed so it doesn't happen again.
