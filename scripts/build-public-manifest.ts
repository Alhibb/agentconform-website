import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC_MANIFEST, COMPETITOR_MATRIX } from '../src/lib/evidence/data';
import { PublicManifestSchema } from '../src/lib/schemas/manifest';

const outDir = path.resolve(process.cwd(), 'public/approved-data');
fs.mkdirSync(outDir, { recursive: true });

// Strict schema parse (rejects unknown keys)
const validated = PublicManifestSchema.parse(PUBLIC_MANIFEST);

// 1. Full public manifest
fs.writeFileSync(
  path.join(outDir, 'public-manifest.json'),
  JSON.stringify(validated, null, 2) + '\n',
  'utf8',
);

// 2. Phase 1 replay summary
const replaySummary = {
  sourceCommit: validated.sourceCommit,
  asOfDate: validated.asOfDate,
  publicationApproved: validated.publicationApproved,
  summary: validated.phase1Summary,
  variants: validated.variants,
};
fs.writeFileSync(
  path.join(outDir, 'phase1-replay-summary.json'),
  JSON.stringify(replaySummary, null, 2) + '\n',
  'utf8',
);

// 3. Per-case approved JSON summaries
for (const caseItem of validated.cases) {
  const caseVariants = validated.variants.filter((v) => v.caseFamily === caseItem.id);
  fs.writeFileSync(
    path.join(outDir, `${caseItem.slug}-summary.json`),
    JSON.stringify(
      {
        sourceCommit: validated.sourceCommit,
        asOfDate: validated.asOfDate,
        case: caseItem,
        variants: caseVariants,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
}

// 4. Literature sample JSON & competitor CSV
fs.writeFileSync(
  path.join(outDir, 'literature-sample.json'),
  JSON.stringify(
    {
      sourceCommit: validated.sourceCommit,
      asOfDate: validated.asOfDate,
      status: `Approved public subset (${validated.literature.length} records) of the historical 20-record screening register; full systematic review open`,
      records: validated.literature,
    },
    null,
    2,
  ) + '\n',
  'utf8',
);

const csvHeader =
  'project,static_scan,runtime_enforcement,security_evaluation,regression_tests,policy_conformance,configuration_drift';
const csvRows = COMPETITOR_MATRIX.map(
  (r) =>
    `${r.project},${r.staticScan},${r.runtimeEnforcement},${r.securityEvaluation},${r.regressionTests},${r.policyConformance},${r.configDrift}`,
);
fs.writeFileSync(
  path.join(outDir, 'competitor-matrix.csv'),
  [csvHeader, ...csvRows].join('\n') + '\n',
  'utf8',
);

console.log('✓ Generated approved static data artifacts in public/approved-data/');
