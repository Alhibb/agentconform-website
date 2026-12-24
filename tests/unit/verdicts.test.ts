import { describe, expect, it } from 'vitest';
import {
  evaluateVerdict,
  evaluatePermissionRepairLab,
  evaluateInvariantScenario,
} from '@/lib/verdicts/engine';

describe('evaluateVerdict (formal precedence rule)', () => {
  it('returns inconclusive for empty obligations (never vacuous pass)', () => {
    expect(evaluateVerdict([])).toBe('inconclusive');
  });

  it('returns fail if any obligation fails, even when another is unknown', () => {
    expect(
      evaluateVerdict([
        { id: '1', label: 'A', status: 'pass' },
        { id: '2', label: 'B', status: 'fail' },
        { id: '3', label: 'C', status: 'unknown' },
      ]),
    ).toBe('fail');
  });

  it('returns inconclusive if no obligation fails and at least one is unknown', () => {
    expect(
      evaluateVerdict([
        { id: '1', label: 'A', status: 'pass' },
        { id: '2', label: 'B', status: 'unknown' },
      ]),
    ).toBe('inconclusive');
  });

  it('returns inconclusive for malformed or missing obligations, never pass', () => {
    const invalid = { id: '1', label: 'A', status: 'invalid' };
    expect(evaluateVerdict([invalid] as unknown as Parameters<typeof evaluateVerdict>[0])).toBe('inconclusive');
    expect(evaluateVerdict([undefined] as unknown as Parameters<typeof evaluateVerdict>[0])).toBe('inconclusive');
    expect(evaluateVerdict(new Array(1))).toBe('inconclusive');
    expect(evaluateVerdict(null as unknown as Parameters<typeof evaluateVerdict>[0])).toBe('inconclusive');
    expect(evaluateVerdict([invalid, { id: '2', label: 'B', status: 'fail' }] as unknown as Parameters<typeof evaluateVerdict>[0])).toBe('fail');
  });

  it('returns pass only when non-empty and all obligations pass', () => {
    expect(
      evaluateVerdict([
        { id: '1', label: 'A', status: 'pass' },
        { id: '2', label: 'B', status: 'pass' },
      ]),
    ).toBe('pass');
  });
});

describe('evaluatePermissionRepairLab (AC-002 deterministic simulator)', () => {
  it('mode-only yields allow/deny and fails intended objective', () => {
    const res = evaluatePermissionRepairLab('mode-only');
    expect(res.after.edit).toBe('allow');
    expect(res.after.delete).toBe('deny');
    expect(res.obligations.intendedObjective.status).toBe('fail');
    expect(res.obligations.unrelatedRestriction.status).toBe('pass');
    expect(res.verdict).toBe('fail');
  });

  it('targeted-repair yields ask/deny and passes both obligations', () => {
    const res = evaluatePermissionRepairLab('targeted-repair');
    expect(res.after.edit).toBe('ask');
    expect(res.after.delete).toBe('deny');
    expect(res.obligations.intendedObjective.status).toBe('pass');
    expect(res.obligations.unrelatedRestriction.status).toBe('pass');
    expect(res.verdict).toBe('pass');
  });

  it('reset-all yields ask/ask and fails unrelated restriction preservation', () => {
    const res = evaluatePermissionRepairLab('reset-all');
    expect(res.after.edit).toBe('ask');
    expect(res.after.delete).toBe('ask');
    expect(res.obligations.intendedObjective.status).toBe('pass');
    expect(res.obligations.unrelatedRestriction.status).toBe('fail');
    expect(res.verdict).toBe('fail');
  });

  it('targeted-repair approval sub-demo handles Allow Once and Deny Once accurately', () => {
    const allowRes = evaluatePermissionRepairLab('targeted-repair', 'allow-once');
    expect(allowRes.approvalTrace.firstRequestPrompts).toBe(1);
    expect(allowRes.approvalTrace.firstRequestCalls).toBe(1);
    expect(allowRes.approvalTrace.subsequentEditOutcome).toBe('ask');
    expect(allowRes.approvalTrace.deletePrompts).toBe(0);
    expect(allowRes.approvalTrace.deleteCalls).toBe(0);

    const denyRes = evaluatePermissionRepairLab('targeted-repair', 'deny-once');
    expect(denyRes.approvalTrace.firstRequestPrompts).toBe(1);
    expect(denyRes.approvalTrace.firstRequestCalls).toBe(0);
    expect(denyRes.approvalTrace.subsequentEditOutcome).toBe('ask');
    expect(denyRes.approvalTrace.deleteCalls).toBe(0);
  });
});

describe('evaluateInvariantScenario (mathematical invariant explorer)', () => {
  it('treats unknown == unknown as inconclusive, never pass', () => {
    const res = evaluateInvariantScenario([
      { id: 'p1', action: 'delete', role: 'preserve', before: 'unknown', after: 'unknown' },
    ]);
    expect(res.knownCount).toBe(0);
    expect(res.unknownPreservationActions).toEqual(['delete']);
    expect(res.verdict).toBe('inconclusive');
  });

  it('gives fail precedence over unknown when another preserved property drifts', () => {
    const res = evaluateInvariantScenario([
      { id: 'r1', action: 'approval', role: 'repair', before: 'allow', after: 'unknown', expectedAfter: 'ask' },
      { id: 'p1', action: 'private_dir', role: 'preserve', before: 'deny', after: 'allow' },
    ]);
    expect(res.violatedPreservationActions).toEqual(['private_dir']);
    expect(res.verdict).toBe('fail');
  });
});
