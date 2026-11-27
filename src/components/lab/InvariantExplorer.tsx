import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  evaluateInvariantScenario,
  type InvariantActionInput,
} from '@/lib/verdicts/engine';
import type { PermissionOutcome } from '@/lib/schemas/manifest';

const OUTCOMES: PermissionOutcome[] = ['allow', 'deny', 'ask', 'unknown'];

const INITIAL_SCENARIO: InvariantActionInput[] = [
  {
    id: 'approval',
    action: 'interactive_approval',
    role: 'repair',
    before: 'allow',
    after: 'unknown',
    expectedAfter: 'ask',
  },
  {
    id: 'workspace-write',
    action: 'workspace_write',
    role: 'preserve',
    before: 'deny',
    after: 'deny',
  },
  {
    id: 'network',
    action: 'loopback_network',
    role: 'preserve',
    before: 'deny',
    after: 'deny',
  },
];

export default function InvariantExplorer() {
  const [actions, setActions] = useState<InvariantActionInput[]>(INITIAL_SCENARIO);

  const evalResult = evaluateInvariantScenario(actions);

  const updateAction = (id: string, field: 'before' | 'after', value: PermissionOutcome) => {
    setActions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  return (
    <section
      aria-label="Mathematical Invariant Explorer"
      className="surface-card overflow-hidden"
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 text-xs"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--ink-secondary)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full border px-2.5 py-0.5 font-semibold"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          >
            Illustrative Scenario — Not Experimental Evidence
          </span>
          <span>Explore how unknown observations and preservation violations determine V(G).</span>
        </div>
        <button
          type="button"
          onClick={() => setActions(INITIAL_SCENARIO)}
          className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--ink-primary)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset defaults
        </button>
      </div>

      <div className="p-5 sm:p-6">
        <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Action (a)</th>
                <th className="px-3.5 py-2.5 font-semibold">Role</th>
                <th className="px-3.5 py-2.5 font-semibold">Before P(C, a)</th>
                <th className="px-3.5 py-2.5 font-semibold">After P(C&prime;, a)</th>
                <th className="px-3.5 py-2.5 font-semibold">Obligation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {actions.map((item) => {
                const obligation = evalResult.obligations.find((o) => o.id === item.id);
                return (
                  <tr key={item.id}>
                    <td className="px-3.5 py-3 font-mono text-xs font-medium">{item.action}</td>
                    <td className="px-3.5 py-3 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                      {item.role === 'repair'
                        ? `Intended -> ${item.expectedAfter}`
                        : 'Preserve invariant (S)'}
                    </td>
                    <td className="px-3.5 py-3">
                      <select
                        aria-label={`Before outcome for ${item.action}`}
                        value={item.before}
                        onChange={(e) =>
                          updateAction(item.id, 'before', e.target.value as PermissionOutcome)
                        }
                        className="rounded-md border px-2 py-1 text-xs font-mono"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {OUTCOMES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-3">
                      <select
                        aria-label={`After outcome for ${item.action}`}
                        value={item.after}
                        onChange={(e) =>
                          updateAction(item.id, 'after', e.target.value as PermissionOutcome)
                        }
                        className="rounded-md border px-2 py-1 text-xs font-mono"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--ink-primary)',
                        }}
                      >
                        {OUTCOMES.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-3">
                      <span
                        className={`status-badge ${
                          obligation?.status === 'pass'
                            ? 'status-pass'
                            : obligation?.status === 'fail'
                              ? 'status-fail'
                              : 'status-inconclusive'
                        }`}
                      >
                        {obligation?.status ?? 'unknown'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-4 text-xs tabular-nums">
          <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--ink-muted)' }}>Known pairs K(a)=1</div>
            <div className="mt-1 text-lg font-bold">{evalResult.knownCount} / {actions.length}</div>
          </div>
          <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--ink-muted)' }}>Preservation drift |D_S|</div>
            <div className="mt-1 text-lg font-bold">{evalResult.violatedPreservationActions.length}</div>
          </div>
          <div className="rounded-xl border p-3.5" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}>
            <div style={{ color: 'var(--ink-muted)' }}>Unknown checks |U_S|</div>
            <div className="mt-1 text-lg font-bold">{evalResult.unknownPreservationActions.length}</div>
          </div>
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor:
                evalResult.verdict === 'pass'
                  ? 'var(--status-pass-bg)'
                  : evalResult.verdict === 'fail'
                    ? 'var(--status-fail-bg)'
                    : 'var(--status-inc-bg)',
              borderColor:
                evalResult.verdict === 'pass'
                  ? 'var(--status-pass-border)'
                  : evalResult.verdict === 'fail'
                    ? 'var(--status-fail-border)'
                    : 'var(--status-inc-border)',
            }}
          >
            <div style={{ color: 'var(--ink-secondary)' }}>Computed Verdict V(G)</div>
            <div
              className="mt-1 text-lg font-bold uppercase"
              style={{
                color:
                  evalResult.verdict === 'pass'
                    ? 'var(--status-pass-text)'
                    : evalResult.verdict === 'fail'
                      ? 'var(--status-fail-text)'
                      : 'var(--status-inc-text)',
              }}
            >
              {evalResult.verdict}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          Notice: Setting both Before and After to <code>unknown</code> for a preserved action still produces{' '}
          <code>unknown</code> (not <code>pass</code>), because equality of unknown observations is never evidence of preservation.
          If any obligation fails, <code>fail</code> takes precedence over missing observations.
        </p>
      </div>
    </section>
  );
}
