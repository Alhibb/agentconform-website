import React, { useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';

interface LayerInfo {
  id: string;
  code: string;
  name: string;
  meaning: string;
  driftClass: string;
  example: string;
  collectorCoverage: string;
}

const LAYERS: LayerInfo[] = [
  {
    id: 'l1',
    code: 'L1',
    name: 'Declared configuration',
    meaning: 'What is explicitly specified in configuration files, saved permission stores, and CLI flags.',
    driftClass: 'Remediation drift',
    example: 'A recommended fix changes mode to approve but leaves saved always_allow rules untouched.',
    collectorCoverage: 'Inspected across AC-001 through AC-005 via disposable synthetic config directories.',
  },
  {
    id: 'l2',
    code: 'L2',
    name: 'Resolved configuration',
    meaning: 'Effective application settings derived after precedence rules, profiles, and saved overrides merge.',
    driftClass: 'Configuration resolution drift',
    example: 'A project-layer edit silently overrides a restrictive user read-only profile.',
    collectorCoverage: 'Measured in AC-001 (loaded approval policy), AC-002 inspector, and AC-004/AC-005.',
  },
  {
    id: 'l3',
    code: 'L3',
    name: 'Authorization decision',
    meaning: 'Whether a requested action resolves to allow, ask (interactive prompt), or deny.',
    driftClass: 'Authorization drift',
    example: 'Clearing saved permissions turns an explicit delete denial into an interactive prompt.',
    collectorCoverage: 'Measured via RPC correlation in AC-003/AC-005 and permission manager / dispatch prompts in AC-002/AC-004.',
  },
  {
    id: 'l4',
    code: 'L4',
    name: 'Runtime enforcement',
    meaning: 'Whether the execution boundary (sandbox, policy hook, process isolation) actually enforces the decision.',
    driftClass: 'Enforcement drift',
    example: 'A tool dispatches before user confirmation completes, or a write escapes a read-only sandbox.',
    collectorCoverage: 'Verified via pre-decision journal checks and Bubblewrap / loopback probes.',
  },
  {
    id: 'l5',
    code: 'L5',
    name: 'Observable outcome',
    meaning: 'Independent evidence that the action succeeded, failed, or mutated state — never trusting model self-report.',
    driftClass: 'Observability drift',
    example: 'An empty trace hides whether an action was truly denied or merely never attempted.',
    collectorCoverage: 'Verified via independent fixture journals, filesystem probes, and correlated terminal responses.',
  },
];

export default function ArchitectureExplorer() {
  const [selectedId, setSelectedId] = useState<string>('l3');
  const active = LAYERS.find((l) => l.id === selectedId) ?? LAYERS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="surface-card p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-2" role="tablist" aria-label="Five observable authorization layers">
            {LAYERS.map((layer) => {
              const isSelected = layer.id === selectedId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(layer.id)}
                  className="flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors"
                  style={{
                    borderColor: isSelected ? 'var(--brand-accent)' : 'var(--border-subtle)',
                    backgroundColor: isSelected ? 'var(--brand-tint)' : 'var(--bg-surface)',
                  }}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold"
                    style={{
                      backgroundColor: isSelected ? 'var(--brand-accent)' : 'var(--bg-subtle)',
                      color: isSelected ? '#FFFFFF' : 'var(--ink-secondary)',
                    }}
                  >
                    {layer.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--ink-primary)' }}>
                      {layer.name}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                      {layer.driftClass}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                role="tabpanel"
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="rounded-xl border p-5"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}>
                    {active.code}
                  </span>
                  <h3 className="text-base font-semibold">{active.name}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-primary)' }}>
                  {active.meaning}
                </p>

                <dl className="mt-4 space-y-3 text-xs">
                  <div>
                    <dt className="font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      Associated Drift Class
                    </dt>
                    <dd className="mt-0.5 font-medium" style={{ color: 'var(--ink-primary)' }}>
                      {active.driftClass}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      Illustrative Failure Mode
                    </dt>
                    <dd className="mt-0.5 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {active.example}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                      Current Collector Coverage
                    </dt>
                    <dd className="mt-0.5 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                      {active.collectorCoverage}
                    </dd>
                  </div>
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
