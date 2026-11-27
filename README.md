# AgentConform Official Research Website

Production-ready static research website for **AgentConform** — independent research into configuration-induced semantic permission drift and security remediation correctness in autonomous coding agents.

- **Sole Author & Researcher:** Ibrahim Rabiu (GitHub: [Alhibb](https://github.com/Alhibb))
- **License:** Apache-2.0 (original AgentConform material)
- **Source Audit Snapshot:** `Alhibb/AgentConform` branch `main` at commit `86d516d64d26ebc24fad7ada6ee46acf82fed620` (2026-11-27)
- **Publication Gate:** `publicationApproved: false` — local preview and static build only; public deployment remains disabled until explicit owner authorization.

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

# Start local preview server (http://127.0.0.1:4321)
pnpm run preview

# Run Playwright E2E + axe-core WCAG 2.2 AA checks
pnpm run test:e2e
```

## Deployment Readiness (Disabled Pending Owner Approval)

The site builds to a static `dist/` directory compatible with **Cloudflare Pages** or any static host, with strict security headers in `public/_headers` (CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex, nofollow`) and `public/robots.txt` disallowing indexing until public release.

To enforce the fail-closed publication gate in CI before public deployment:

```sh
tsx scripts/validate-content.ts --require-public-approval
```

## Decisions Requiring Owner Approval Before Public Release

1. **Public domain & canonical URLs:** Approve final domain name and update `site` in `astro.config.mjs` and remove `noindex` from `public/_headers` / `public/robots.txt`.
2. **Public content manifest:** Review `public/approved-data/public-manifest.json` and set `publicationApproved: true` in `src/lib/evidence/data.ts` only when ready to publish.
3. **Repository visibility:** Confirm whether `Alhibb/AgentConform` remains private or transitions to public, and update the `Repo (Private)` badge accordingly.
4. **Open PR #10 (`research/pinned-artifact-audit`):** Decide whether to merge PR #10 and refresh the evidence snapshot.
5. **Responsible disclosure channel:** Approve any dedicated contact/disclosure address before adding one to `/contribute` or `/about`.
