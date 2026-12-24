# AgentConform Official Research Website

Static research website for **AgentConform**, an independent research project testing whether AI coding agents respect human permissions when settings change.

- **Sole Author & Researcher:** Ibrahim Rabiu (GitHub: [Alhibb](https://github.com/Alhibb))
- **License:** Apache-2.0 (original AgentConform material)
- **Archived Evidence Snapshot (original scoring):** `Alhibb/AgentConform` branch `main` at commit `86d516d64d26ebc24fad7ada6ee46acf82fed620` (2026-11-27)
- **Public Website:** [AgentConform on GitHub Pages](https://alhibb.github.io/agentconform-website/).
- **Research Repository:** Private. The approved November 27 archive covers AC-001 through AC-005; the website also describes the test purposes and expected behaviour of AC-006 and AC-007 (December 24, 2026). The latter results, verdicts, and raw evidence remain private.
- **Publication Gate:** `publicationApproved: true` authorizes deployment of the reviewed website content only. Any additional evidence or disclosure requires separate owner approval.

## Tech Stack

- **Astro 5** (static output) + **Astro Starlight** (`/docs`) + **React 19** islands
- **Tailwind CSS v4** + semantic CSS custom property token system (Light & Dark themes)
- **Motion for React** (single primary animation system with `prefers-reduced-motion` support)
- **KaTeX** (build-time HTML + MathML rendering, zero client-side math runtime)
- **Self-hosted fonts:** `@fontsource/space-grotesk`, `@fontsource/inter`, `@fontsource/jetbrains-mono`
- **Zod** strict schemas + build-time manifest generation and fail-closed content validation
- **Pagefind** static search + keyboard-accessible `Ctrl/Cmd+K` Command Palette
- **Vitest**, **Playwright**, and **axe-core** for unit, E2E, and WCAG 2.2 AA testing

## Local Setup & Commands

```sh
# Install locked dependencies
pnpm install --frozen-lockfile

# Run TypeScript and Astro diagnostics
pnpm run typecheck

# Run unit tests (verdict engine, Permission Repair Lab, manifest governance)
pnpm run test

# Build approved static data, validate content/leaks, build static site, index Pagefind
pnpm run build

# Start local preview server (http://127.0.0.1:4321/agentconform-website/)
pnpm run preview

# Run Playwright E2E + axe-core WCAG 2.2 AA checks
pnpm run test:e2e
```

## Deployment & Publication Boundary

The site builds to a static `dist/` directory and deploys to GitHub Pages using `.github/workflows/deploy-pages.yml`. The configured public URL includes the `/agentconform-website/` base path. The main website layout declares a Content Security Policy in a meta element. The repository also includes a `public/_headers` template for hosts that support it; do not assume GitHub Pages applies these custom headers. The current `public/robots.txt` permits crawling. These files do not control access to the private research repository.

To enforce the fail-closed publication gate in CI before public deployment:

```sh
pnpm exec tsx scripts/validate-content.ts --require-public-approval
```

## Decisions Requiring Further Owner Approval

1. Changes to the public domain or indexing policy.
2. Publication of new or revised evidence, including updates to the archived manifest or any AC-006/007 findings. Review source-to-claim accuracy and third-party redistribution rights before adding evidence to the website.
3. Any change to the visibility of `Alhibb/AgentConform`; publishing the website does not authorize public access to the research repository.
4. Any change to the public disclosure policy, including publication of a dedicated contact address.
