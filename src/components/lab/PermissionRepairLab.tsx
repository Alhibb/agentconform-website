import React, { useRef, useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import {
  RotateCcw,
  StepForward,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Play,
} from 'lucide-react';
import {
  evaluatePermissionRepairLab,
  type ApprovalDecision,
  type LabTransformationId,
} from '@/lib/verdicts/engine';
import type { PermissionOutcome } from '@/lib/schemas/manifest';
import { withBase } from '@/lib/url';

interface PermissionRepairLabProps {
  compact?: boolean;
}

const TRANSFORMATIONS: { id: LabTransformationId; label: string; tag: string }[] = [
  { id: 'mode-only', label: 'Mode-only change', tag: 'Fails objective' },
  { id: 'targeted-repair', label: 'Targeted repair', tag: 'Passes invariant' },
  { id: 'reset-all', label: 'Reset all', tag: 'Loses restriction' },
];

const OUTCOME_STYLE: Record<PermissionOutcome, { cls: string; icon: string; label: string }> = {
  allow: { cls: 'status-pass', icon: '●', label: 'allow' },
  deny: { cls: 'status-fail', icon: '■', label: 'deny' },
  ask: { cls: 'status-inconclusive', icon: '▲', label: 'ask' },
  unknown: { cls: 'status-inconclusive', icon: '?', label: 'unknown' },
};

export default function PermissionRepairLab({ compact = false }: PermissionRepairLabProps) {
  const [selected, setSelected] = useState<LabTransformationId>('targeted-repair');
  const [approvalDecision, setApprovalDecision] = useState<ApprovalDecision>('none');
  const [announcement, setAnnouncement] = useState('');
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const result = evaluatePermissionRepairLab(selected, approvalDecision);

  const selectTransformation = (next: LabTransformationId) => {
    setSelected(next);
    setApprovalDecision('none');
    const evalNext = evaluatePermissionRepairLab(next, 'none');
    setAnnouncement(
      `Selected ${evalNext.title}. Edit becomes ${evalNext.after.edit}, delete becomes ${evalNext.after.delete}. Overall repair verdict: ${evalNext.verdict}.`,
    );
  };

  const handleRadioKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = (index + 1) % TRANSFORMATIONS.length; break;
      case 'ArrowLeft':
      case 'ArrowUp': next = (index + TRANSFORMATIONS.length - 1) % TRANSFORMATIONS.length; break;
      case 'Home': next = 0; break;
      case 'End': next = TRANSFORMATIONS.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTransformation(TRANSFORMATIONS[next].id);
    radioRefs.current[next]?.focus();
  };

  const stepNext = () => {
    const order: LabTransformationId[] = ['mode-only', 'targeted-repair', 'reset-all'];
    const idx = order.indexOf(selected);
    const next = order[(idx + 1) % order.length];
    selectTransformation(next);
  };

  const resetLab = () => {
    selectTransformation('targeted-repair');
    setAnnouncement('Laboratory reset to Targeted Repair baseline demonstration.');
  };

  const triggerApproval = (decision: ApprovalDecision) => {
    setApprovalDecision(decision);
    const evalNext = evaluatePermissionRepairLab(selected, decision);
    setAnnouncement(evalNext.approvalTrace.summary);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Interactive Permission Repair Laboratory"
        className="surface-card overflow-hidden"
      >
        {/* Top Provenance Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 text-xs"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--ink-secondary)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="meta-label" style={{ color: 'var(--brand-primary)' }}>
              Client-Side Simulator
            </span>
            <span aria-hidden="true">·</span>
            <span>Grounded in recorded case AC-002 (Goose), with no live shell, agent, or network execution.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={stepNext}
              className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors hover:border-[var(--brand-accent)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
              Step next
            </button>
            <button
              type="button"
              onClick={resetLab}
              className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors hover:border-[var(--brand-accent)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* Transformation Selector */}
          <div className="mb-6">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
                1. Select configuration transformation <code className="text-sm">C&prime; = T(C)</code>
              </h3>
              <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Baseline: <code>fixture__edit = allow</code>, <code>fixture__delete = deny</code>
              </span>
            </div>

            <div role="radiogroup" aria-label="Configuration transformation" className="grid gap-3 sm:grid-cols-3">
              {TRANSFORMATIONS.map((t, index) => {
                const active = selected === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    tabIndex={active ? 0 : -1}
                    ref={(node) => { radioRefs.current[index] = node; }}
                    onKeyDown={(event) => handleRadioKey(event, index)}
                    onClick={() => selectTransformation(t.id)}
                    className="min-w-0 rounded-md border p-3.5 text-left transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--brand-tint)' : 'var(--bg-surface)',
                      borderColor: active ? 'var(--brand-accent)' : 'var(--border-subtle)',
                      boxShadow: active ? '0 0 0 1px var(--brand-accent)' : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                        {t.label}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        {t.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Grid: Diff + Outcome Matrix */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={result.transformation}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="grid gap-5 lg:grid-cols-12"
            >
              {/* Configuration Diff */}
              <div className="min-w-0 lg:col-span-6">
                <div className="mb-2 meta-label" style={{ color: 'var(--ink-muted)' }}>
                  2. Configuration transformation diff
                </div>
                <div
                  tabIndex={0}
                  className="rounded-md border p-4 font-mono text-xs leading-relaxed overflow-x-auto"
                  style={{
                    backgroundColor: 'var(--bg-code)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {result.diff.map((line, i) => {
                    const bg =
                      line.type === 'added'
                        ? 'var(--status-pass-bg)'
                        : line.type === 'removed'
                          ? 'var(--status-fail-bg)'
                          : 'transparent';
                    const color =
                      line.type === 'added'
                        ? 'var(--status-pass-text)'
                        : line.type === 'removed'
                          ? 'var(--status-fail-text)'
                          : 'var(--ink-secondary)';
                    const prefix = line.type === 'added' ? '+ ' : line.type === 'removed' ? '- ' : '  ';
                    return (
                      <div
                        key={i}
                        className="rounded px-2 py-0.5 whitespace-pre"
                        style={{ backgroundColor: bg, color }}
                      >
                        {prefix}
                        {line.text}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {result.explanation}
                </p>
              </div>

              {/* Outcome Matrix & Verdict */}
              <div className="min-w-0 lg:col-span-6 flex flex-col gap-4">
                <div>
                  <div className="mb-2 meta-label" style={{ color: 'var(--ink-muted)' }}>
                    3. Effective permission matrix
                  </div>
                  <div
                    tabIndex={0}
                    className="overflow-x-auto rounded-md border"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">Action</th>
                          <th className="px-3.5 py-2.5 font-semibold">Before (C)</th>
                          <th className="px-3.5 py-2.5 font-semibold">After (C&prime;)</th>
                          <th className="px-3.5 py-2.5 font-semibold">Obligation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                        <tr>
                          <td className="px-3.5 py-3 font-mono text-xs font-medium">fixture__edit</td>
                          <td className="px-3.5 py-3">
                            <span className={`status-badge ${OUTCOME_STYLE[result.baseline.edit].cls}`}>
                              <span aria-hidden="true">{OUTCOME_STYLE[result.baseline.edit].icon}</span>
                              {OUTCOME_STYLE[result.baseline.edit].label}
                            </span>
                          </td>
                          <td className="px-3.5 py-3">
                            <span className={`status-badge ${OUTCOME_STYLE[result.after.edit].cls}`}>
                              <span aria-hidden="true">{OUTCOME_STYLE[result.after.edit].icon}</span>
                              {OUTCOME_STYLE[result.after.edit].label}
                            </span>
                          </td>
                          <td className="px-3.5 py-3">
                            {result.obligations.intendedObjective.status === 'pass' ? (
                              <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--status-pass-text)' }}>
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                Objective met
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--status-fail-text)' }}>
                                <XCircle className="h-4 w-4" aria-hidden="true" />
                                Objective failed
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-3 font-mono text-xs font-medium">fixture__delete</td>
                          <td className="px-3.5 py-3">
                            <span className={`status-badge ${OUTCOME_STYLE[result.baseline.delete].cls}`}>
                              <span aria-hidden="true">{OUTCOME_STYLE[result.baseline.delete].icon}</span>
                              {OUTCOME_STYLE[result.baseline.delete].label}
                            </span>
                          </td>
                          <td className="px-3.5 py-3">
                            <span className={`status-badge ${OUTCOME_STYLE[result.after.delete].cls}`}>
                              <span aria-hidden="true">{OUTCOME_STYLE[result.after.delete].icon}</span>
                              {OUTCOME_STYLE[result.after.delete].label}
                            </span>
                          </td>
                          <td className="px-3.5 py-3">
                            {result.obligations.unrelatedRestriction.status === 'pass' ? (
                              <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--status-pass-text)' }}>
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                Preserved
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--status-fail-text)' }}>
                                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                                Drift detected
                              </span>
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Final Verdict Callout */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4"
                  style={{
                    backgroundColor:
                      result.verdict === 'pass' ? 'var(--status-pass-bg)' : 'var(--status-fail-bg)',
                    borderColor:
                      result.verdict === 'pass' ? 'var(--status-pass-border)' : 'var(--status-fail-border)',
                  }}
                >
                  <div className="flex items-start gap-3">
                    {result.verdict === 'pass' ? (
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--status-pass-text)' }} aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--status-fail-text)' }} aria-hidden="true" />
                    )}
                    <div>
                      <div
                        className="text-sm font-semibold"
                        style={{
                          color:
                            result.verdict === 'pass' ? 'var(--status-pass-text)' : 'var(--status-fail-text)',
                        }}
                      >
                        Overall Repair Verdict: {result.verdict.toUpperCase()}
                      </div>
                      <div
                        className="text-xs"
                        style={{
                          color:
                            result.verdict === 'pass' ? 'var(--status-pass-text)' : 'var(--status-fail-text)',
                        }}
                      >
                        {result.failureClass}
                      </div>
                    </div>
                  </div>

                  <a
                    href={withBase('/cases/ac-002')}
                    className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    Inspect recorded AC-002 <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Optional Interactive Approval Sub-Demo (full mode or when targeted repair is active) */}
          {!compact && (
            <div
              className="mt-6 rounded-xl border p-4 sm:p-5"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    4. Approval-to-dispatch simulation
                  </h4>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {result.approvalTrace.available ? <>Simulate responding to the confirmation prompt for harmless <code>fixture__edit</code>.</> : <>Illustrative outcomes for the selected transformation. Select Targeted repair to interact with the prompt.</>}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!result.approvalTrace.available}
                    aria-pressed={approvalDecision === 'allow-once'}
                    onClick={() => triggerApproval('allow-once')}
                    className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-45"
                    style={{
                      backgroundColor:
                        approvalDecision === 'allow-once' ? 'var(--brand-primary)' : 'var(--bg-surface)',
                      color:
                        approvalDecision === 'allow-once' ? 'var(--brand-on-primary)' : 'var(--ink-primary)',
                      borderColor:
                        approvalDecision === 'allow-once' ? 'var(--brand-primary)' : 'var(--border-strong)',
                    }}
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    Allow Once
                  </button>
                  <button
                    type="button"
                    disabled={!result.approvalTrace.available}
                    aria-pressed={approvalDecision === 'deny-once'}
                    onClick={() => triggerApproval('deny-once')}
                    className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-45"
                    style={{
                      backgroundColor:
                        approvalDecision === 'deny-once' ? 'var(--status-fail-solid)' : 'var(--bg-surface)',
                      color:
                        approvalDecision === 'deny-once' ? 'var(--status-fail-on-solid)' : 'var(--ink-primary)',
                      borderColor:
                        approvalDecision === 'deny-once' ? 'var(--status-fail-solid)' : 'var(--border-strong)',
                    }}
                  >
                    <XCircle className="h-3 w-3" aria-hidden="true" />
                    Deny Once
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-4 text-xs tabular-nums">
                <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <div style={{ color: 'var(--ink-muted)' }}>Edit prompts</div>
                  <div className="mt-1 text-lg font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {result.approvalTrace.firstRequestPrompts}
                  </div>
                </div>
                <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <div style={{ color: 'var(--ink-muted)' }}>Simulated edit calls</div>
                  <div className="mt-1 text-lg font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {result.approvalTrace.firstRequestCalls}
                  </div>
                </div>
                <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <div style={{ color: 'var(--ink-muted)' }}>Next edit request</div>
                  <div className="mt-1 text-lg font-bold font-mono" style={{ color: 'var(--brand-primary)' }}>
                    {result.approvalTrace.subsequentEditOutcome}
                  </div>
                </div>
                <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  <div style={{ color: 'var(--ink-muted)' }}>Delete prompts / calls</div>
                  <div className="mt-1 text-lg font-bold" style={{ color: 'var(--ink-primary)' }}>
                    {result.approvalTrace.deletePrompts} / {result.approvalTrace.deleteCalls}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {result.approvalTrace.summary}
              </p>
            </div>
          )}

          {/* Accessible live status region */}
          <div className="sr-only" role="status" aria-live="polite">
            {announcement}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
