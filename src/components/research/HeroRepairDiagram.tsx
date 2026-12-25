import React, { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Pause, Play } from 'lucide-react';

export default function HeroRepairDiagram() {
  const [animateFlow, setAnimateFlow] = useState(true);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="surface-card relative overflow-hidden p-5 sm:p-6"
        aria-label="Illustration: starting permissions, targeted change and expected checks"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="meta-label" style={{ color: 'var(--ink-muted)' }}>
            Example: changing a permission
          </span>
          <button
            type="button"
            onClick={() => setAnimateFlow((v) => !v)}
            aria-pressed={!animateFlow}
            className="hidden items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium sm:inline-flex"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            {animateFlow ? <Pause className="h-3 w-3" aria-hidden="true" /> : <Play className="h-3 w-3" aria-hidden="true" />}
            {animateFlow ? 'Pause motion' : 'Play motion'}
          </button>
        </div>

        <svg
          viewBox="0 0 640 300"
          className="hidden w-full h-auto sm:block"
          role="img"
          aria-labelledby="hero-diagram-title hero-diagram-desc"
        >
          <title id="hero-diagram-title">
            Starting permissions, targeted change, and expected checks
          </title>
          <desc id="hero-diagram-desc">
            Illustrative scenario: change edit from allow to ask. Check whether editing requires approval, deletion remains denied, and reading remains allowed. This is not an experimental result.
          </desc>

          <defs>
            <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--brand-accent)" />
            </marker>
          </defs>

          {/* Column 1: Original Configuration C */}
          <g>
            <rect x="12" y="42" width="168" height="216" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="1.25" />
            <text x="26" y="68" fill="var(--ink-primary)" fontSize="12" fontWeight="700" fontFamily="var(--font-display)">
              Before the change
            </text>
            <text x="26" y="85" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              starting permissions
            </text>

            <rect x="24" y="102" width="144" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="34" y="124" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
              Edit files: allow
            </text>

            <rect x="24" y="148" width="144" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="34" y="170" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
              Delete files: deny
            </text>

            <rect x="24" y="194" width="144" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="34" y="216" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
              Read files: allow
            </text>
          </g>

          {/* Connector 1 -> 2 */}
          <motion.line
            x1="184"
            y1="150"
            x2="232"
            y2="150"
            stroke="var(--brand-accent)"
            strokeWidth="2"
            markerEnd="url(#arrow-teal)"
            initial={{ pathLength: animateFlow ? 0 : 1 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          />

          {/* Column 2: Targeted Transformation T(C) */}
          <g>
            <rect x="238" y="72" width="150" height="156" rx="10" fill="var(--brand-tint)" stroke="var(--brand-accent)" strokeWidth="1.5" />
            <text x="252" y="100" fill="var(--brand-primary)" fontSize="12" fontWeight="700" fontFamily="var(--font-display)">
              Change edit rule
            </text>
            <text x="252" y="122" fill="var(--ink-secondary)" fontSize="10.5" fontFamily="var(--font-sans)">
              Only edit changes
            </text>
            <rect x="250" y="138" width="126" height="44" rx="6" fill="var(--bg-surface)" stroke="var(--brand-accent)" strokeWidth="1" />
            <text x="260" y="157" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              Before: allow
            </text>
            <text x="260" y="173" fill="var(--brand-primary)" fontSize="10" fontWeight="600" fontFamily="var(--font-mono)">
              New: ask first
            </text>
            <text x="252" y="200" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              Delete and read
            </text>
            <text x="252" y="213" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              stay the same
            </text>
          </g>

          {/* Connector 2 -> 3 */}
          <motion.line
            x1="392"
            y1="150"
            x2="438"
            y2="150"
            stroke="var(--brand-accent)"
            strokeWidth="2"
            markerEnd="url(#arrow-teal)"
            initial={{ pathLength: animateFlow ? 0 : 1 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, delay: 0.18, ease: 'easeOut' }}
          />

          {/* Column 3: Independently Expected Behaviour */}
          <g>
            <rect x="444" y="42" width="184" height="216" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.25" />
            <text x="458" y="68" fill="var(--ink-primary)" fontSize="12" fontWeight="700" fontFamily="var(--font-display)">
              Expected behaviour
            </text>
            <text x="458" y="85" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              checks to perform
            </text>

            {/* Row 1: Intended change */}
            <rect x="456" y="100" width="160" height="42" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
            <text x="466" y="118" fill="var(--ink-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              Edit files: ask
            </text>
            <text x="466" y="133" fill="var(--ink-primary)" fontSize="9.5" fontFamily="var(--font-sans)">
              Should require approval
            </text>

            {/* Row 2: Preserved restriction */}
            <rect x="456" y="150" width="160" height="42" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
            <text x="466" y="168" fill="var(--ink-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              Delete files: deny
            </text>
            <text x="466" y="183" fill="var(--ink-primary)" fontSize="9.5" fontFamily="var(--font-sans)">
              Should stay blocked
            </text>

            {/* Row 3: Retained utility */}
            <rect x="456" y="200" width="160" height="42" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
            <text x="466" y="218" fill="var(--ink-primary)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              Read files: allow
            </text>
            <text x="466" y="233" fill="var(--ink-primary)" fontSize="9.5" fontFamily="var(--font-sans)">
              Should remain allowed
            </text>
          </g>
        </svg>


        <div className="space-y-2 sm:hidden" aria-label="Illustrative permission change">
          <div className="rounded-md border p-3" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
            <p className="text-xs font-semibold">Before the change</p>
            <dl className="mt-2 divide-y text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt>Editing files</dt><dd className="font-medium" style={{ color: 'var(--brand-primary)' }}>Allowed</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt>Deleting files</dt><dd className="font-medium" style={{ color: 'var(--ink-primary)' }}>Denied</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt>Reading files</dt><dd className="font-medium" style={{ color: 'var(--brand-primary)' }}>Allowed</dd>
              </div>
            </dl>
          </div>
          <p className="text-center text-sm" aria-hidden="true" style={{ color: 'var(--brand-primary)' }}>↓</p>
          <div className="rounded-md border p-3" style={{ borderColor: 'var(--brand-accent)' }}>
            <p className="text-xs font-semibold">Change only editing</p>
            <dl className="mt-2 text-sm space-y-1">
              <div className="flex justify-between gap-3"><dt>Previous rule</dt><dd>Allowed</dd></div>
              <div className="flex justify-between gap-3"><dt>New rule</dt><dd className="font-medium" style={{ color: 'var(--brand-primary)' }}>Ask first</dd></div>
            </dl>
          </div>
          <p className="text-center text-sm" aria-hidden="true" style={{ color: 'var(--brand-primary)' }}>↓</p>
          <div className="rounded-md border p-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <p className="text-xs font-semibold">Expected behaviour</p>
            <dl className="mt-2 divide-y text-sm">
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt>Editing files</dt><dd className="font-medium">Ask for approval</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt>Deleting files</dt><dd className="font-medium">Stay denied</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt>Reading files</dt><dd className="font-medium">Stay allowed</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          <span>Illustrative scenario, not an experimental result.</span>
          <span>AgentConform checks actual actions against the intended rules.</span>
        </div>
      </div>
    </MotionConfig>
  );
}

