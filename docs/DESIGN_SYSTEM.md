# Design system

Orbit is styled in the **Bauhaus** manner (owner's choice, 30 Nov 2026): flat blocks of primary colour, square corners, strong ink rules, a geometric typeface for titles and numbers, and circle / square / triangle marks, on a warm paper page. The primary colours are the Edubotics robot logo's own (2 Nov 2026): the wordmark blue, the deep navy and the robot orange, with one Bauhaus yellow added for shapes. The layout is unchanged from October 2026 (icon rail, section panel, number cards, top bar; PRs #36, #38, #57); the Bauhaus pass replaced the rounded pills, soft shadows and frosted glass of the "liquid" layer.

### Bauhaus in one list

- **Square corners.** The Tailwind radius tokens are 0, so `rounded-lg`, `rounded-2xl` and the rest are square. `rounded-full` is kept for true circles only: avatars, dots, the switch knob, round icon buttons.
- **Ink rules.** Cards, the top bar, the menu panel, inputs and secondary buttons have a 1.5 to 2 px near-black border (`border-rule`, `--color-rule`); table heads sit on a 2 px ink rule; table cards carry a 5 px navy top band.
- **Flat.** No soft shadows, glass, glow or decorative gradients. Things that float over the page (menus, the find box, toasts) and clickable cards on hover get a hard offset block (`--shadow-md` to `--shadow-2xl`, 4 to 8 px of ink).
- **Shapes.** Number cards carry a small mark that cycles circle (orange), square (blue), triangle (yellow), half circle (ink); the navy accent tile has a yellow circle. Banners (`.hero-card`) and the sign-in panel carry a composition on their right edge: a large orange circle, a yellow square and a small blue square, kept clear of text. Page titles have a short blue-orange-yellow stripe under them.
- **Blocks for state.** The open menu section is a yellow square with an orange tab; the open page tab is a navy block with a yellow dot; "waiting on you" chips are yellow blocks with ink text; a secondary button turns yellow when pointed at.
- **Type.** Jost (geometric, after the Bauhaus faces) for titles, numbers, labels, buttons and tab names; Plus Jakarta Sans for reading text.

**Palette in one place.** `src/lib/brand.ts` (`BRAND`) holds the brand colours for code that can't read CSS: PDFs, emails, the link preview, the logo and the app icon. The page uses the matching tokens at the top of `src/app/globals.css`, dark mode in `src/app/theme-dark.css`. `tests/brand-colours.test.ts` fails if the two lists drift apart or if text on a brand colour drops below WCAG AA (4.5:1). Use the tokens and shared classes; don't put hex values in components.

### Phone app

The phone app (`mobile-app/`) has its own look since 30 Nov 2026, after the Dealwren dashboard the owner picked: warm grey page, borderless white cards with 22 px corners, near-black highlight cards, pill buttons and tabs (the open tab's icon in a black pill), big numbers, and the robot's orange as the one accent. It shares the orange and the icons with the web app. See `mobile-app/README.md` and `mobile-app/src/theme.ts`.

## Brand

The company is Edubotics Global; the app is **Orbit** (a name for internal use only; ORBIT is a registered trade mark of another company in software, so don't use it on anything sold or published).

The logo is a smiling robot head: an orange outline with ears and an antenna, a blue face with white eyes, an eye band and a smile, and faint maths and science marks on the face. Below it, the EDUBOTICS wordmark in blue and the tagline "Leading way to the future." in dark grey. The owner's files (PNG, 2 Nov 2026) are in the project's brand folder, `brand/2026-11-02-robot-brand/`. Only this main logo is used in the app; no sub-brand lockups.

| In the code | What it is |
| --- | --- |
| `src/lib/brand.ts` | `BRAND`: every brand colour with where it goes |
| `src/lib/logo.ts` | The logo traced to SVG paths (`LOGO_RING`, `LOGO_FACE`, `LOGO_DECOR`, `LOGO_FEATURES`, `LOGO_WORD`, `LOGO_TAGLINE`), `MARK_VIEWBOX` (head only) and `LOCKUP_VIEWBOX` (head, wordmark, tagline), `LOGO_COLOURS` and `logoSvg()` |
| `src/components/logo.tsx` | `<LogoMark>` (the head, same colours on white and on navy) and `<LogoLockup variant>`: `auto` (blue wordmark, white in dark mode), `reverse` (white wordmark on navy) |
| `public/brand/` | `edubotics-logo.svg` (colour lockup), `edubotics-logo-reverse.svg` (for navy) and `edubotics-mark.svg` (head), made from `logoSvg()` |
| `src/app/icon.svg`, `favicon.ico`, `apple-icon.png` | Navy rounded tile with the robot head |
| `src/app/opengraph-image.tsx` | Link preview: navy background, reverse lockup, "Orbit", the tagline, a short orange bar |
| `src/lib/pdf/layout.tsx` | `BRAND` (blue headings and rules), `NAVY`, `SPARK` and `<PdfLogo />`, the robot head at the top of every PDF |
| `src/lib/mail.ts` | Emails: navy header with an orange rule |

The robot head is on the sign-in page, the menu, careers, every PDF (invoice, quote, credit note, receipt, payslip, certificate, every HR letter and the ID card, from `src/lib/pdf/letter.tsx`) and the printable pages (invoice, quote, purchase order, payslip, programme report). The full lockup is on the sign-in panel and the link preview.

## Colour

Sampled from the 2 Nov 2026 logo:

| Name | Hex | Where it is used |
| --- | --- | --- |
| Wordmark blue | `#2563AE` | `brand-700` / `BRAND.blue`: buttons, links, the open tab, PDF headings and rules. White on it is 6.0:1, on the page 5.6:1 |
| Face light blue | `#1D7EC2` | `brand-500` / `BRAND.blueLight`: focus borders and accents. 4.4:1 with white, so never behind text |
| Deep blue-navy | `#0F2D57` | `--color-navy` / `BRAND.navy`: menu rail, banners, sign-in panel, first number card, app icon tile, email header, ID card band. White on it is 13.7:1 |
| Dark blue | `#1D4F93` | `brand-800`: button hover, menu flyout |
| Bauhaus yellow | `#F4B61A` | `--color-sun` / `BRAND.sun`: shapes and blocks only (open menu section, waiting chips, the hover of secondary buttons, the triangle mark). Ink text on it (9.9:1), never white |
| Ink | `#16191F` | `slate-900`, `--color-rule` / `BRAND.ink`: main text and the strong rules round cards, tables and buttons |
| Robot orange | `#EE6C23` | `--color-spark` / `BRAND.orange` (the logo runs `#E96324` to `#F07922`): the short bar on number cards, the mark beside the open menu page, the dot on the open tab, the short bar under page titles, the top edge of table cards, today's dot in the mini calendar, the ring round today's square in the attendance chart, the email rule, the ID card rule. Small marks only: 3.2:1 on white, so never text or a button |
| Blue-grey text | `#4A5B71` | `slate-500` / `BRAND.muted`: secondary text (6.5:1 on the page) |
| Page (paper) | `#F5F2EA` | `--page-bg` / `BRAND.page` |
| Logo grey | `#3E3E3F` | The tagline in the colour logo only |

App tokens (light):

| Token | Value | Use |
| --- | --- | --- |
| `brand-50` … `brand-900` | `#f1f6fc` … `#173d73` (500 = `#1d7ec2`, 700 = `#2563ae`) | Blue scale: hovers, selected rows, badges, chart bars |
| `--color-navy` | `#0f2d57` | The menu rail, hero banners, sign-in panel, open tab |
| `--color-spark` | `#ee6c23` | Small orange marks (see above) |
| `--color-mint` | `#e2edf9` | Selected menu item and chip background (pale blue) |
| `--color-ink` | `#173d73` | Text on pale blue (9.6:1) |
| `slate-900` / `--color-rule` | `#16191f` | Main text and strong rules |
| `--color-sun` | `#f4b61a` | Bauhaus yellow, shapes and blocks only |
| `slate-500` / `slate-400` | `#4a5b71` / `#56677d` | Secondary and helper text (both pass 4.5:1 on the page) |
| `--page-bg` | `#f5f2ea` | Page background (warm paper) |
| `--color-surface` | `#fff` | Cards, menus, inputs |
| `--line` | `#ddd7ca` | Soft dividers between table rows and inside cards |
| `--tint-2` … `--tint-4` | `#e6eef9`, `#fdf3d6`, `#fde8da` | Flat fills: pale blue, pale yellow, pale orange |

Status colours come from `<Badge color>`: gray, blue, green, amber, red, purple. **Amber** means waiting on someone, **red** means overdue or blocked, **green** means done or paid; purple is kept for "in review". Don't use colour alone; the badge always has a word.

Dark mode (Light / Dark / System per person, `User.theme`) swaps the scales underneath, with a near-black page (`#101216`), dark grey cards (`#191c22`) and paper-coloured rules (`#cfc9bc`): greys flip (with a slight blue tint), tints darken, link blue lightens to `#8cc0ef` (9.0:1 on cards), the button blue stays `#2563ae` with white text, and the wordmark turns white. The robot head keeps its colours. Pages need no `dark:` classes. Printed pages and PDFs are always light.

## Type

Plus Jakarta Sans for reading text (`--font-sans`) and Jost for titles, numbers, labels, buttons and tab names (`--font-display`), both from `next/font` in `src/app/layout.tsx`. Page titles `text-2xl font-bold`; section headings `text-base`/`text-lg font-semibold`; body `text-sm`; helper text `text-xs text-slate-500`. Money uses `formatINR` (₹ with Indian grouping, 1,25,000).

## Shape, space and motion

- Corners: square everywhere (radius tokens are 0). Circles only where something is a circle.
- Spacing: Tailwind's 4 px scale. Card padding `p-5`; gaps between cards `gap-4`; page header `mb-6`.
- Depth: none on cards. Floating things get a hard offset ink block; clickable cards lift onto one when pointed at.
- Motion: short (150 ms, 260 ms for the tab block) with one easing, `cubic-bezier(0.22, 1, 0.36, 1)`. Only things that move with purpose: the tab pill gliding to the open tab, a switch's knob, a fold-out's chevron turning, saved messages sliding in. Everything stops under `prefers-reduced-motion`.

## Components

Use these before writing new markup:

| Need | Use |
| --- | --- |
| Page title, subtitle, buttons on the right | `<PageHeader>` (`src/components/ui.tsx`) |
| Number card (clickable if it has `href`) | `<Stat>` inside a `.grid`; the first one becomes the filled navy tile |
| Status word | `<Badge color>` |
| Label + input | `<Field label>` wrapping an `.input` |
| Nothing to show | `<Empty>` with one line saying what to do next |
| Form bound to a server action | `<ActionForm>`, `<SubmitButton>` (`src/components/action-form.tsx`) |
| Delete or other risky action | `<ConfirmButton>`; deleting a project asks for its name |
| Page tabs under the title | `src/components/section-tabs.tsx` (driven by `src/lib/nav.ts`) |
| Toast after saving | returned `{ ok: "..." }` from the action; `ActionForm` shows it |
| Icons | `<Icon name>` from `src/components/icons.tsx` (24 px line icons; add a path there, no icon library) |
| A setting that is on or off (payroll deductions, GST, backups, a login being active) | `<input type="checkbox" role="switch" className="switch">`. Keep plain tick boxes for picking several things (weekly off days, people) |
| A section that folds away | `<details>` + `<summary>`; the chevron comes by itself. Add `list-none` to a summary styled as a button to leave it out |
| Days over months, shaded by amount | The attendance chart (`src/components/attendance-chart.tsx`, `.heat-*` classes): one blue, deeper means more, leave and days off outlined, a word for every square on hover |

CSS classes: `.card`, `.input`, `.label`, `.btn-primary` (solid blue block, navy on hover), `.btn-secondary` (white with an ink border, yellow on hover), `.btn-danger`, `.btn-sm`, `.table`, `.link`, `.hero-card`, `.switch`.

Behaviour of the shared pieces (Nov 2026, ideas taken from uiarc.dev, spaceui.one, useplanes.com, skecher-ui.com and componentry.dev; no code or assets copied):

- Section tabs: one navy pill glides to the tab you open within a section; it jumps straight there when you change section.
- Saved messages stack up to three, newest in front with the older ones peeking out; pointing at the stack opens it and holds the messages until you move away.
- Find anything (Ctrl K, ⌘K on a Mac) groups results under Recently viewed, Start something and Pages, and shows the keys at the bottom.
- Tick boxes and radio buttons are the brand blue (`accent-color`).

## Layout

- Shell (owner's choice, 28 Oct 2026): a navy rail on the left with one named icon per section, and beside it a white panel with the pages of the section you are on (or the one clicked), under small headings for long sections (`section` on a menu item in `src/lib/nav.ts`). The panel can be hidden to leave the rail (saved per person); pointing at an icon then shows its pages in a card; frosted top bar with the page title, Find anything, waiting-on-you chips, messages, bell and user menu. Below 768 px the menu is a drawer.
- Every page works at 375 px with no sideways page scroll. Wide tables scroll inside their card.
- Breakpoints are Tailwind's defaults (640, 768, 1024, 1280).

## Rules

- The Bauhaus primaries only: blue, navy, orange, yellow (shapes), ink. Blue stays the one colour for actions and links. No new hues, rainbow charts, soft shadows, glass or decorative gradients.
- No emoji or illustrations in the interface.
- Every interactive element has a visible focus ring; the active menu item has `aria-current`; form errors use `role="alert"`.
- Words are for office staff in Kerala: short, plain English, Indian formats (DD MMM YYYY, ₹, lakh grouping, financial year April to March).
