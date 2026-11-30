/**
 * Orbit's colours on the phone, in the Dealwren look the owner picked on 30 Nov 2026 (a sales dashboard reference:
 * warm grey page, white rounded cards, near-black highlight cards and pills, one orange accent, big numbers).
 * The orange is the robot's orange from src/lib/brand.ts (tests/mobile-app.test.ts keeps it in step).
 * The web app has its own Bauhaus look; the two share the brand orange and the icon set.
 */
export const C = {
  /** Buttons, the open tab, links and active icons: near-black, white text on it (18.9:1). */
  action: '#141414',
  /** Highlight cards (greeting, waiting on you): near-black. */
  dark: '#141414',
  /** The robot's orange: accent tiles, marks, badges. White only on large numbers (3.2:1), never small text. */
  orange: '#ee6c23',
  /** Orange for small text and icons on light backgrounds (5.0:1 on the page). */
  orangeText: '#b4440f',
  page: '#eeede9',
  line: '#e2e0db',
  ink: '#141414',
  /** Secondary text: 6.3:1 on the page. */
  muted: '#55534e',
  /** Pale orange for selected chips and icon tiles. */
  tint: '#fbe3d3',
  /** Muted text on the dark cards: 9.4:1. */
  onDarkMuted: '#b8b5ae',
  card: '#ffffff',
  green: '#17865d',
  greenSoft: '#e5f6ee',
  red: '#b42318',
  redSoft: '#fff4f3',
  grey: '#f3f2ef',
} as const;

/** Status pills, the web app's Badge colours (src/components/ui.tsx, Tailwind's 100 and 700/800 shades). */
export const badge = {
  gray: { bg: '#f1f5f9', fg: '#334155' },
  blue: { bg: '#e2edf9', fg: '#2563ae' },
  green: { bg: '#d1fae5', fg: '#065f46' },
  amber: { bg: '#fef3c7', fg: '#92400e' },
  red: { bg: '#fee2e2', fg: '#b91c1c' },
  purple: { bg: '#ede9fe', fg: '#5b21b6' },
} as const;

/** Dealwren is soft and round: big card corners, pill buttons and tabs. */
export const radius = { card: 22, button: 999, pill: 999 } as const;
