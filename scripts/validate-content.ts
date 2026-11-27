import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC_MANIFEST } from '../src/lib/evidence/data';
import { PublicManifestSchema } from '../src/lib/schemas/manifest';

const FORBIDDEN_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: 'GitHub token', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: 'Private absolute user path', regex: /(?:\/home\/[a-zA-Z0-9._-]+\/|\/Users\/[a-zA-Z0-9._-]+\/|C:\\Users\\)/ },
  { name: 'Personal email address', regex: /\b[A-Za-z0-9._%+-]+@(?:gmail|outlook|hotmail|yahoo|proton|icloud)\.[A-Za-z]{2,}\b/i },
  { name: 'Private .codex directory reference', regex: /~\/\.codex\// },
];

function walkFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (/\.(ts|tsx|astro|mdx|md|json|csv|html)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

// 1. Validate strict schema & exact Phase 1 counts
const manifest = PublicManifestSchema.parse(PUBLIC_MANIFEST);

const counts = manifest.variants.reduce(
  (acc, v) => {
    acc[v.verdict] += 1;
    return acc;
  },
  { pass: 0, fail: 0, inconclusive: 0 },
);

if (
  manifest.variants.length !== 15 ||
  counts.pass !== 8 ||
  counts.fail !== 5 ||
  counts.inconclusive !== 2
) {
  throw new Error(
    `Phase 1 count mismatch! Expected 15 (8 pass / 5 fail / 2 inconclusive), got ${manifest.variants.length} (${counts.pass}/${counts.fail}/${counts.inconclusive})`,
  );
}

// 2. Scan src/ and public/approved-data/ for prohibited leaks
const filesToScan = [
  ...walkFiles(path.resolve(process.cwd(), 'src')),
  ...walkFiles(path.resolve(process.cwd(), 'public/approved-data')),
];

const violations: string[] = [];
for (const file of filesToScan) {
  const content = fs.readFileSync(file, 'utf8');
  for (const { name, regex } of FORBIDDEN_PATTERNS) {
    if (regex.test(content)) {
      violations.push(`${name} detected in ${path.relative(process.cwd(), file)}`);
    }
  }
}

if (violations.length > 0) {
  console.error('Content validation failed:\n' + violations.map((v) => `  - ${v}`).join('\n'));
  process.exit(1);
}

// 3. Enforce fail-closed public deployment gate when --require-public-approval is passed
if (process.argv.includes('--require-public-approval') && !manifest.publicationApproved) {
  console.error('FAIL-CLOSED: publicationApproved is false. Owner approval is required before public deployment.');
  process.exit(1);
}

console.log(
  `✓ Content validation passed: ${filesToScan.length} files scanned, 0 leaks, Phase 1 counts verified (15 entries: 8 pass, 5 fail, 2 inconclusive).`,
);
