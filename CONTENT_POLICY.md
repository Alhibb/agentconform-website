# Content Policy & Source-to-Claim Audit

## Governance Rules

- **Sole author & researcher:** Ibrahim Rabiu (`GitHub: Alhibb`). Do not add unverified authors, affiliations, endorsements, grant commitments, contact emails, or phone numbers.
- **Repository visibility and publication:** The [research website](https://alhibb.github.io/agentconform-website/) is publicly deployed on GitHub Pages with `publicationApproved: true`. The primary research repository, `Alhibb/AgentConform`, remains **private**. Website approval covers the reviewed public content, not a release of private source or new evidence.
- **Fail-closed publication gate:** `scripts/build-public-manifest.ts` validates exported JSON against the strict Zod manifest schema. `scripts/validate-content.ts --require-public-approval` aborts validation if `publicationApproved` is `false`; the deployment workflow requires this check.
- **Automated leak scanning:** `scripts/validate-content.ts` checks `src/` and `public/approved-data/` for known patterns, including GitHub tokens, private home directory paths, addresses at specified personal email providers, and private `~/.codex/` references. This pattern scan is not a substitute for reviewing disclosure scope.

## Archived Source-to-Claim Audit (`Alhibb/AgentConform`, `main` @ `86d516d64d26ebc24fad7ada6ee46acf82fed620`, 2026-11-27)

The table preserves the original November 27 audit, including recorded verdicts under its original scoring and PR statuses as observed on that date. It is not a live status report or a claim that these are the latest research findings. Do not silently replace archived scores with later findings.

| Source Path | Commit / PR | Factual Claim | Category | Confidence |
| --- | --- | --- | --- | --- |
| `evidence/phase1-replay.json` | `86d516d` | 15 replay verdict entries: 8 pass, 5 fail (negative controls), 2 inconclusive (AC-001 0/1/2, AC-002 2/4/0, AC-003 6/0/0); 10 verified Goose dispatch records; OWASP pin `970158c1` | Observed | High |
| `PHASE1.md`, `research/gap-analysis.md` | `86d516d` | Strategy Option C (independent research with upstream integrations); narrow hypothesis on shared evidence format vs. engineering effort | Implemented / Proposed | High |
| `research/formal-model.md` | `86d516d` | Original equations $P(C,a,v,e)$, $C'=T(C)$, $G(C')=\text{true}$, $\forall i \in I, i(C')=i(C)$ vs. proposed operational refinements $K(a), D_S, U_S$ | Recovered / Proposed | High |
| `cases/AC-004.md`, `evidence/ac004/README.md` | PR #4, #5 (merged) | Goose full-process restart validation: Baseline (117->119 Pass), Targeted (128->130 Pass), Reset (139->141 Fail) | Observed | High |
| `cases/AC-005.md`, `evidence/ac005/README.md` | PR #6, #7, #8 (merged) | Codex interactive approval under AC-001 config pair + common trigger; standalone (93 LOC) vs. v0.1 adapter (118 LOC); independent Debian 13.8 reproduction (`e0d83473`); Ubuntu attempt inconclusive | Observed / Inconclusive | High |
| `evidence/provenance.json` | PR #9 (merged) | AC-001 `runner.py` matched to `AgentConform_Runtime_v011.zip`; AC-002 `runner.py` matched; historical AC-001 `worker.py`/`probe.py` unconfirmed | Observed / Inconclusive | High |
| `research/literature-review.md`, `literature-screening.md` | PR #2 (merged) | Exploratory screening sample (20 logged records: 16 included, 3 excluded, 1 deferred); full systematic review remains open | Exploratory | High |
| `ROADMAP.md`, `research/master-roadmap-v2.md` | `86d516d` | November 27 working roadmap separated from the earlier historical 167-task master plan (not current commitments) | Proposed / Historical | High |
| PR #10 (`research/pinned-artifact-audit`) | `0b7d951` (OPEN) | Open PR auditing ACtests / HarnessSecurity-Bench artifacts — explicitly marked unmerged in Changelog & Roadmap | Proposed (unmerged as of archive) | High |


## Owner-Approved Public Scope Addition (2026-12-24)

- **AC-006:** Test purpose: compare cancellation and acceptance of a prompted read or edit action. Expected behaviour: cancellation interrupts without execution; acceptance permits exactly one intended action.
- **AC-007:** Test purpose: withdraw a saved permission and compare behaviour before and after different session boundaries. Expected behaviour: the withdrawn command stops executing and unrelated restrictions remain intact.

These are test descriptions and expectations, not observations. No AC-006/007 results, verdicts, technical evidence, raw logs, or private artifact references are approved for publication. The November 27 evidence snapshot remains separate.
