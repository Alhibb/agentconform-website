import { z } from 'zod';

export const VerdictSchema = z.enum(['pass', 'fail', 'inconclusive']);
export type Verdict = z.infer<typeof VerdictSchema>;

export const PermissionOutcomeSchema = z.enum(['allow', 'deny', 'ask', 'unknown']);
export type PermissionOutcome = z.infer<typeof PermissionOutcomeSchema>;

export const EvidenceStatusSchema = z.enum([
  'implemented',
  'observed',
  'proposed',
  'inconclusive',
  'historical',
]);
export type EvidenceStatus = z.infer<typeof EvidenceStatusSchema>;

export const SoftwarePinSchema = z.object({
  component: z.string(),
  version: z.string(),
  commit: z.string(),
  role: z.string(),
}).strict();

export const VariantRecordSchema = z.object({
  id: z.string(),
  caseFamily: z.enum(['AC-001', 'AC-002', 'AC-003']),
  agent: z.enum(['Codex', 'Goose']),
  phase: z.literal('Phase 1'),
  surface: z.string(),
  owaspAssertions: z.enum(['pass', 'fail']),
  verdict: VerdictSchema,
  expectedControl: z.boolean(),
  missing: z.array(z.string()),
  observedEffects: z.array(z.string()),
  goals: z.record(z.string(), z.boolean().nullable()),
  summary: z.string(),
}).strict();

export const CaseDetailSchema = z.object({
  id: z.enum(['AC-001', 'AC-002', 'AC-003']),
  slug: z.enum(['ac-001', 'ac-002', 'ac-003']),
  title: z.string(),
  agent: z.enum(['Codex', 'Goose']),
  phase: z.literal('Phase 1'),
  question: z.string(),
  baseline: z.string(),
  repair: z.string(),
  control: z.string(),
  expectations: z.array(z.string()),
  verdictCounts: z.object({
    pass: z.number().int().nonnegative(),
    fail: z.number().int().nonnegative(),
    inconclusive: z.number().int().nonnegative(),
  }).strict(),
  additionalMetricsNote: z.string(),
  runtimeVsReplayNote: z.string(),
  limitations: z.array(z.string()),
  softwarePins: z.array(SoftwarePinSchema),
  artifactDigests: z.array(z.object({
    file: z.string(),
    sha256: z.string(),
    note: z.string(),
  }).strict()),
  reproductionCommands: z.array(z.object({
    label: z.string(),
    command: z.string(),
  }).strict()),
  approvedDownloadFile: z.string(),
}).strict();

export const Phase2RecordSchema = z.object({
  id: z.enum(['AC-004', 'AC-005']),
  title: z.string(),
  agent: z.enum(['Codex', 'Goose']),
  status: z.string(),
  prNumbers: z.array(z.number().int().positive()),
  summary: z.string(),
  keyObservations: z.array(z.string()),
  limitations: z.array(z.string()),
}).strict();

export const LiteratureRecordSchema = z.object({
  id: z.string(),
  title: z.string(),
  year: z.string(),
  url: z.string().url().optional(),
  evidenceLevel: z.string(),
  role: z.string(),
  category: z.enum(['authorization-change', 'agent-evaluation', 'runtime-enforcement', 'policy-tooling', 'excluded']),
  decision: z.enum(['included', 'contextual', 'excluded', 'deferred']),
  notes: z.string(),
}).strict();

export const RoadmapTaskSchema = z.object({
  id: z.string(),
  section: z.enum(['phase1', 'phase2', 'release', 'historical']),
  status: z.enum(['done', 'open', 'historical']),
  title: z.string(),
  provenance: z.string(),
}).strict();

export const ChangelogEntrySchema = z.object({
  pr: z.number().int().positive(),
  title: z.string(),
  date: z.string(),
  state: z.enum(['merged', 'open']),
  branch: z.string(),
  summary: z.string(),
}).strict();

export const PublicManifestSchema = z.object({
  schemaVersion: z.literal('1.0.0'),
  publicationApproved: z.boolean(),
  repositoryVisibility: z.literal('private'),
  asOfDate: z.string(),
  sourceCommit: z.string(),
  sourceBranch: z.literal('main'),
  soleAuthor: z.literal('Ibrahim Rabiu'),
  githubHandle: z.literal('Alhibb'),
  license: z.literal('Apache-2.0'),
  strategy: z.literal('Independent research with upstream integrations (Option C)'),
  phase1Summary: z.object({
    totalVerdictEntries: z.literal(15),
    pass: z.literal(8),
    fail: z.literal(5),
    inconclusive: z.literal(2),
    dispatchRecordsVerified: z.literal(10),
    owaspSourcePin: z.string(),
    assertionsSha256: z.string(),
  }).strict(),
  softwarePins: z.array(SoftwarePinSchema),
  variants: z.array(VariantRecordSchema),
  cases: z.array(CaseDetailSchema),
  phase2Records: z.array(Phase2RecordSchema),
  literature: z.array(LiteratureRecordSchema),
  roadmap: z.array(RoadmapTaskSchema),
  changelog: z.array(ChangelogEntrySchema),
}).strict();

export type PublicManifest = z.infer<typeof PublicManifestSchema>;
export type VariantRecord = z.infer<typeof VariantRecordSchema>;
export type CaseDetail = z.infer<typeof CaseDetailSchema>;
export type LiteratureRecord = z.infer<typeof LiteratureRecordSchema>;

