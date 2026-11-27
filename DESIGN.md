# Design System & Dependency Decision Record

## Aesthetic Direction

**Scientific minimalism × developer infrastructure × interactive research visualization.**

- Original owner-supplied SVG logos (`AgentConform.svg` and `AgentConform-dark.svg`) are used unmodified.
- Restrained 1px borders (`--border-subtle`), modest 8–12px radii, generous whitespace, 72ch editorial measure (`--measure-article`), and tabular numerals (`tabular-nums`).
- Status indicators (`Pass`, `Fail`, `Inconclusive`, `Allow`, `Deny`, `Ask`, `Unknown`) always pair color with explicit text labels and distinct geometric icons (`✓`, `✕`, `?`, `●`, `■`, `▲`) for WCAG 2.2 AA non-color accessibility.

## Semantic Color Tokens (WCAG 2.2 AA+ Contrast Checked)

| Token | Light Mode | Dark Mode | Usage |
| --- | --- | --- | --- |
| `--bg-canvas` | `#F7F8F7` | `#0B1211` | Page background |
| `--bg-surface` | `#FFFFFF` | `#131F1D` | Cards, tables, header/footer |
| `--bg-subtle` | `#EEF2F0` | `#1A2926` | Secondary bands, callouts |
| `--border-subtle` | `#D9E2DF` | `#243632` | 1px structural hairlines |
| `--ink-primary` | `#17211F` | `#F1F6F4` | Primary headings & body |
| `--ink-secondary` | `#41544E` | `#B8CAC4` | Secondary body copy |
| `--brand-primary` | `#117463` | `#39C8AE` | Accessible teal text/links (≥5.4:1 contrast) |
| `--brand-accent` | `#168C78` | `#168C78` | Brand graphic accents & active borders |
| `--status-pass-dot` | `#26A779` | `#26A779` | Pass graphic indicator |
| `--status-fail-dot` | `#D96868` | `#D96868` | Fail graphic indicator |
| `--status-inc-dot` | `#D5A34B` | `#D5A34B` | Inconclusive graphic indicator |

## Typography

Self-hosted via Fontsource (zero third-party font requests):
- **Display / Headings:** `Space Grotesk` (500, 600, 700), fluid scale via `clamp()`.
- **Body:** `Inter` (400, 500, 600).
- **Code / Digests / Identifiers:** `JetBrains Mono` (400, 500).

## Motion System

- **Single primary library:** `motion` (Motion for React) for React island state transitions; CSS transitions for lightweight hover/focus feedback.
- **Timing:** 120–180ms microinteractions, 200–250ms state crossfades, 350–550ms diagram path reveals.
- **Accessibility:** Global `<MotionConfig reducedMotion="user">` + CSS `@media (prefers-reduced-motion: reduce)` + explicit Pause/Play toggle on animated SVG hero diagram.

## Dependency & License Decision Record

| Package | License | Rationale |
| --- | --- | --- |
| `astro`, `@astrojs/starlight`, `@astrojs/react`, `@astrojs/mdx` | MIT | Static-first editorial performance, island hydration, and structured docs |
| `tailwindcss`, `@tailwindcss/vite` | MIT | Utility styling layered cleanly over CSS custom properties |
| `motion` | MIT | Accessible, restrained island animations (omitted GSAP, Three.js, Lenis as unnecessary) |
| `katex` | MIT | Build-time LaTeX to HTML+MathML rendering without client-side runtime bloat |
| `zod` | MIT | Strict `.strict()` runtime & build-time schema validation rejecting unknown keys |
| `lucide-react` | ISC | Consistent crisp UI icons (single icon library) |
| `pagefind` | MIT | Zero-backend static full-text search index |
| `vitest`, `@playwright/test`, `@axe-core/playwright` | MIT / Apache-2.0 / MPL-2.0 | Automated unit, E2E, and WCAG 2.2 AA accessibility verification |

Custom SVG was chosen over ECharts, D3, React Flow, and runtime Mermaid to minimize bundle size, guarantee exact theme-token parity, eliminate client-side diagram XSS vectors, and ensure accessible text alternatives.
