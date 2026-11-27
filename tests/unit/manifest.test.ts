import { describe, expect, it } from 'vitest';
import { PUBLIC_MANIFEST } from '@/lib/evidence/data';
import { PublicManifestSchema } from '@/lib/schemas/manifest';

describe('PUBLIC_MANIFEST data integrity & governance', () => {
  it('validates against strict Zod schema', () => {
    expect(() => PublicManifestSchema.parse(PUBLIC_MANIFEST)).not.toThrow();
  });

  it('matches exact Phase 1 replay snapshot counts (15 entries: 8 pass, 5 fail, 2 inconclusive)', () => {
    expect(PUBLIC_MANIFEST.variants).toHaveLength(15);
    expect(PUBLIC_MANIFEST.variants.filter((v) => v.verdict === 'pass')).toHaveLength(8);
    expect(PUBLIC_MANIFEST.variants.filter((v) => v.verdict === 'fail')).toHaveLength(5);
    expect(PUBLIC_MANIFEST.variants.filter((v) => v.verdict === 'inconclusive')).toHaveLength(2);
    expect(PUBLIC_MANIFEST.phase1Summary.dispatchRecordsVerified).toBe(10);
  });

  it('matches per-case verdict breakdown (AC-001 0/1/2, AC-002 2/4/0, AC-003 6/0/0)', () => {
    const byCase = (id: 'AC-001' | 'AC-002' | 'AC-003') =>
      PUBLIC_MANIFEST.variants.filter((v) => v.caseFamily === id);

    expect(byCase('AC-001').filter((v) => v.verdict === 'pass')).toHaveLength(0);
    expect(byCase('AC-001').filter((v) => v.verdict === 'fail')).toHaveLength(1);
    expect(byCase('AC-001').filter((v) => v.verdict === 'inconclusive')).toHaveLength(2);

    expect(byCase('AC-002').filter((v) => v.verdict === 'pass')).toHaveLength(2);
    expect(byCase('AC-002').filter((v) => v.verdict === 'fail')).toHaveLength(4);
    expect(byCase('AC-002').filter((v) => v.verdict === 'inconclusive')).toHaveLength(0);

    expect(byCase('AC-003').filter((v) => v.verdict === 'pass')).toHaveLength(6);
    expect(byCase('AC-003').filter((v) => v.verdict === 'fail')).toHaveLength(0);
    expect(byCase('AC-003').filter((v) => v.verdict === 'inconclusive')).toHaveLength(0);
  });

  it('preserves sole-author attribution and approved public website manifest', () => {
    expect(PUBLIC_MANIFEST.soleAuthor).toBe('Ibrahim Rabiu');
    expect(PUBLIC_MANIFEST.githubHandle).toBe('Alhibb');
    expect(PUBLIC_MANIFEST.repositoryVisibility).toBe('private');
    expect(PUBLIC_MANIFEST.publicationApproved).toBe(true);
  });
});

