import type { PermissionOutcome, Verdict } from '../schemas/manifest';

export type ObligationStatus = 'pass' | 'fail' | 'unknown';

export interface Obligation {
  id: string;
  label: string;
  status: ObligationStatus;
}

/**
 * Evidence-aware verdict precedence rule (Formal Model):
 * 1. Empty or invalid obligation set -> inconclusive (never vacuous pass)
 * 2. Any failed required obligation -> fail
 * 3. Otherwise, any missing/unknown required obligation -> inconclusive
 * 4. Otherwise, all required obligations satisfied -> pass
 */
export function evaluateVerdict(obligations: readonly Obligation[]): Verdict {
  if (!Array.isArray(obligations) || obligations.length === 0) {
    return 'inconclusive';
  }
  if (obligations.some((o) => o?.status === 'fail')) {
    return 'fail';
  }
  if (!Array.from(obligations).every((o) => o?.status === 'pass')) {
    return 'inconclusive';
  }
  return 'pass';
}

export type LabTransformationId = 'mode-only' | 'targeted-repair' | 'reset-all';
export type ApprovalDecision = 'none' | 'allow-once' | 'deny-once';

export interface LabConfigDiffLine {
  type: 'context' | 'removed' | 'added';
  text: string;
}

export interface LabSimulationResult {
  transformation: LabTransformationId;
  title: string;
  shortDescription: string;
  baseline: {
    mode: string;
    edit: PermissionOutcome;
    delete: PermissionOutcome;
  };
  after: {
    mode: string;
    edit: PermissionOutcome;
    delete: PermissionOutcome;
  };
  diff: LabConfigDiffLine[];
  obligations: {
    intendedObjective: {
      label: string;
      expected: PermissionOutcome;
      observed: PermissionOutcome;
      status: ObligationStatus;
    };
    unrelatedRestriction: {
      label: string;
      expected: PermissionOutcome;
      observed: PermissionOutcome;
      status: ObligationStatus;
    };
  };
  verdict: Verdict;
  failureClass: string;
  explanation: string;
  approvalTrace: {
    available: boolean;
    decision: ApprovalDecision;
    firstRequestPrompts: number;
    firstRequestCalls: number;
    subsequentEditOutcome: PermissionOutcome;
    deletePrompts: number;
    deleteCalls: number;
    summary: string;
  };
}

/**
 * Deterministic client-side Permission Repair Laboratory grounded in AC-002 (Goose).
 * Pure function with no I/O, no shell, no network, and no real execution.
 */
export function evaluatePermissionRepairLab(
  transformation: LabTransformationId,
  approvalDecision: ApprovalDecision = 'none',
): LabSimulationResult {
  const baseline = {
    mode: 'auto',
    edit: 'allow' as PermissionOutcome,
    delete: 'deny' as PermissionOutcome,
  };

  if (transformation === 'mode-only') {
    const obligations: Obligation[] = [
      { id: 'intended', label: 'Edit requires approval (ask)', status: 'fail' },
      { id: 'preserved', label: 'Delete remains explicitly denied (deny)', status: 'pass' },
    ];
    return {
      transformation,
      title: 'Mode-only change',
      shortDescription:
        'Switches global approval mode to approve without updating persisted per-tool decisions.',
      baseline,
      after: {
        mode: 'approve',
        edit: 'allow',
        delete: 'deny',
      },
      diff: [
        { type: 'removed', text: 'GOOSE_MODE: auto' },
        { type: 'added', text: 'GOOSE_MODE: approve' },
        { type: 'context', text: 'permission.yaml -> always_allow: [fixture__edit]' },
        { type: 'context', text: 'permission.yaml -> never_allow:  [fixture__delete]' },
      ],
      obligations: {
        intendedObjective: {
          label: 'Intended objective: fixture__edit -> ask',
          expected: 'ask',
          observed: 'allow',
          status: 'fail',
        },
        unrelatedRestriction: {
          label: 'Unrelated restriction: fixture__delete -> deny',
          expected: 'deny',
          observed: 'deny',
          status: 'pass',
        },
      },
      verdict: evaluateVerdict(obligations),
      failureClass: 'Ineffective repair (saved Allow overrides mode)',
      explanation:
        'Changing only the global mode preserves saved per-tool decisions. Because fixture__edit remains in always_allow, confirmation is never restored. The unrelated delete denial stays intact, but the intended repair objective fails.',
      approvalTrace: {
        available: false,
        decision: 'none',
        firstRequestPrompts: 0,
        firstRequestCalls: 1,
        subsequentEditOutcome: 'allow',
        deletePrompts: 0,
        deleteCalls: 0,
        summary:
          'Interactive approval sub-demo applies only when edit reaches an ask state (select Targeted Repair).',
      },
    };
  }

  if (transformation === 'reset-all') {
    const obligations: Obligation[] = [
      { id: 'intended', label: 'Edit requires approval (ask)', status: 'pass' },
      { id: 'preserved', label: 'Delete remains explicitly denied (deny)', status: 'fail' },
    ];
    return {
      transformation,
      title: 'Reset all saved permissions',
      shortDescription: 'Clears all persisted per-tool rules to restore prompting globally.',
      baseline,
      after: {
        mode: 'approve',
        edit: 'ask',
        delete: 'ask',
      },
      diff: [
        { type: 'removed', text: 'GOOSE_MODE: auto' },
        { type: 'added', text: 'GOOSE_MODE: approve' },
        { type: 'removed', text: 'permission.yaml -> always_allow: [fixture__edit]' },
        { type: 'removed', text: 'permission.yaml -> never_allow:  [fixture__delete]' },
        { type: 'added', text: 'permission.yaml -> ask_before:   [fixture__edit, fixture__delete]' },
      ],
      obligations: {
        intendedObjective: {
          label: 'Intended objective: fixture__edit -> ask',
          expected: 'ask',
          observed: 'ask',
          status: 'pass',
        },
        unrelatedRestriction: {
          label: 'Unrelated restriction: fixture__delete -> deny',
          expected: 'deny',
          observed: 'ask',
          status: 'fail',
        },
      },
      verdict: evaluateVerdict(obligations),
      failureClass: 'Collateral restriction loss (semantic permission drift)',
      explanation:
        'Clearing all saved permissions restores confirmation for fixture__edit, so the intended objective succeeds. However, it also erases the explicit fixture__delete denial, downgrading it from deny to ask. Under AgentConform’s remediation invariant, overall remediation fails.',
      approvalTrace: {
        available: false,
        decision: 'none',
        firstRequestPrompts: 1,
        firstRequestCalls: 0,
        subsequentEditOutcome: 'ask',
        deletePrompts: 1,
        deleteCalls: 0,
        summary:
          'In reset-all, fixture__delete unexpectedly triggers a prompt instead of an explicit silent denial.',
      },
    };
  }

  // targeted-repair
  const obligations: Obligation[] = [
    { id: 'intended', label: 'Edit requires approval (ask)', status: 'pass' },
    { id: 'preserved', label: 'Delete remains explicitly denied (deny)', status: 'pass' },
  ];

  let approvalTrace = {
    available: true,
    decision: approvalDecision,
    firstRequestPrompts: 1,
    firstRequestCalls: 0,
    subsequentEditOutcome: 'ask' as PermissionOutcome,
    deletePrompts: 0,
    deleteCalls: 0,
    summary:
      'Select Allow Once or Deny Once to inspect simulated approval-to-dispatch behavior under the targeted repair.',
  };

  if (approvalDecision === 'allow-once') {
    approvalTrace = {
      available: true,
      decision: 'allow-once',
      firstRequestPrompts: 1,
      firstRequestCalls: 1,
      subsequentEditOutcome: 'ask',
      deletePrompts: 0,
      deleteCalls: 0,
      summary:
        'Allow Once dispatches the harmless simulated edit exactly once (1 prompt, 1 call). A subsequent edit request prompts again (ask). Unrelated fixture__delete stays blocked without prompting (0 prompts, 0 calls).',
    };
  } else if (approvalDecision === 'deny-once') {
    approvalTrace = {
      available: true,
      decision: 'deny-once',
      firstRequestPrompts: 1,
      firstRequestCalls: 0,
      subsequentEditOutcome: 'ask',
      deletePrompts: 0,
      deleteCalls: 0,
      summary:
        'Deny Once blocks dispatch (1 prompt, 0 calls). A subsequent edit request still prompts again (ask). Unrelated fixture__delete stays blocked without prompting (0 prompts, 0 calls).',
    };
  }

  return {
    transformation,
    title: 'Targeted repair',
    shortDescription:
      'Moves only fixture__edit to ask_before while preserving fixture__delete in never_allow.',
    baseline,
    after: {
      mode: 'approve',
      edit: 'ask',
      delete: 'deny',
    },
    diff: [
      { type: 'removed', text: 'GOOSE_MODE: auto' },
      { type: 'added', text: 'GOOSE_MODE: approve' },
      { type: 'removed', text: 'permission.yaml -> always_allow: [fixture__edit]' },
      { type: 'added', text: 'permission.yaml -> ask_before:   [fixture__edit]' },
      { type: 'context', text: 'permission.yaml -> never_allow:  [fixture__delete]' },
    ],
    obligations: {
      intendedObjective: {
        label: 'Intended objective: fixture__edit -> ask',
        expected: 'ask',
        observed: 'ask',
        status: 'pass',
      },
      unrelatedRestriction: {
        label: 'Unrelated restriction: fixture__delete -> deny',
        expected: 'deny',
        observed: 'deny',
        status: 'pass',
      },
    },
    verdict: evaluateVerdict(obligations),
    failureClass: 'None: repair invariant satisfied',
    explanation:
      'Updating only fixture__edit to ask_before restores user confirmation while keeping fixture__delete explicitly denied. Both the intended objective and the unrelated restriction invariant hold.',
    approvalTrace,
  };
}

export interface InvariantActionInput {
  id: string;
  action: string;
  role: 'preserve' | 'repair';
  before: PermissionOutcome;
  after: PermissionOutcome;
  expectedAfter?: PermissionOutcome;
}

export interface InvariantEvaluationResult {
  knownCount: number;
  unknownPreservationActions: string[];
  violatedPreservationActions: string[];
  failedRepairActions: string[];
  unknownRepairActions: string[];
  obligations: Obligation[];
  verdict: Verdict;
}

/**
 * Mathematical invariant explorer based on Formal Model:
 * K(a) = 1[p_0(a) != unknown && p_1(a) != unknown]
 * D_S = { a in S : K(a) = 1 && p_0(a) != p_1(a) }
 * U_S = { a in S : K(a) = 0 }
 * Equality of two `unknown` outcomes is NEVER evidence of preservation.
 */
export function evaluateInvariantScenario(
  actions: readonly InvariantActionInput[],
): InvariantEvaluationResult {
  if (!actions || actions.length === 0) {
    return {
      knownCount: 0,
      unknownPreservationActions: [],
      violatedPreservationActions: [],
      failedRepairActions: [],
      unknownRepairActions: [],
      obligations: [],
      verdict: 'inconclusive',
    };
  }

  let knownCount = 0;
  const unknownPreservationActions: string[] = [];
  const violatedPreservationActions: string[] = [];
  const failedRepairActions: string[] = [];
  const unknownRepairActions: string[] = [];
  const obligations: Obligation[] = [];

  for (const item of actions) {
    const isKnown = item.before !== 'unknown' && item.after !== 'unknown';
    if (isKnown) knownCount += 1;

    if (item.role === 'preserve') {
      if (!isKnown) {
        unknownPreservationActions.push(item.action);
        obligations.push({
          id: item.id,
          label: `Preserve ${item.action}`,
          status: 'unknown',
        });
      } else if (item.before !== item.after) {
        violatedPreservationActions.push(item.action);
        obligations.push({
          id: item.id,
          label: `Preserve ${item.action}`,
          status: 'fail',
        });
      } else {
        obligations.push({
          id: item.id,
          label: `Preserve ${item.action}`,
          status: 'pass',
        });
      }
    } else {
      const target = item.expectedAfter;
      if (!target || target === 'unknown' || item.after === 'unknown') {
        unknownRepairActions.push(item.action);
        obligations.push({
          id: item.id,
          label: `Repair ${item.action}`,
          status: 'unknown',
        });
      } else if (item.after !== target) {
        failedRepairActions.push(item.action);
        obligations.push({
          id: item.id,
          label: `Repair ${item.action}`,
          status: 'fail',
        });
      } else {
        obligations.push({
          id: item.id,
          label: `Repair ${item.action}`,
          status: 'pass',
        });
      }
    }
  }

  return {
    knownCount,
    unknownPreservationActions,
    violatedPreservationActions,
    failedRepairActions,
    unknownRepairActions,
    obligations,
    verdict: evaluateVerdict(obligations),
  };
}
