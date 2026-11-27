import React, { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Pause, Play } from 'lucide-react';

export default function HeroRepairDiagram() {
  const [animateFlow, setAnimateFlow] = useState(true);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="surface-card relative overflow-hidden p-5 sm:p-6"
        aria-label="Diagram: Original configuration to targeted transformation to independently observed outcomes"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            Remediation Verification Pipeline
          </span>
          <button
            type="button"
            onClick={() => setAnimateFlow((v) => !v)}
            aria-pressed={!animateFlow}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium"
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
          className="w-full h-auto"
          role="img"
          aria-labelledby="hero-diagram-title hero-diagram-desc"
        >
          <title id="hero-diagram-title">
            Original configuration, targeted transformation, and independently observed outcomes
          </title>
          <desc id="hero-diagram-desc">
            Configuration C undergoes targeted transformation T(C) to produce C prime. Independent probes verify three properties: edit confirmation changed as intended, unrelated delete denial preserved, and permitted read utility retained.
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
              Original Config (C)
            </text>
            <text x="26" y="85" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              baseline state
            </text>

            <rect x="24" y="102" width="144" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="34" y="124" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
              edit: allow
            </text>

            <rect x="24" y="148" width="144" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="34" y="170" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
              delete: deny
            </text>

            <rect x="24" y="194" width="144" height="36" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <text x="34" y="216" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-mono)">
              read: allow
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
              Repair C&prime; = T(C)
            </text>
            <text x="252" y="122" fill="var(--ink-secondary)" fontSize="10.5" fontFamily="var(--font-sans)">
              Targeted rule update
            </text>
            <rect x="250" y="138" width="126" height="44" rx="6" fill="var(--bg-surface)" stroke="var(--brand-accent)" strokeWidth="1" />
            <text x="260" y="157" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              - edit: allow
            </text>
            <text x="260" y="173" fill="var(--brand-primary)" fontSize="10" fontWeight="600" fontFamily="var(--font-mono)">
              + edit: ask
            </text>
            <text x="252" y="206" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
              delete &amp; read untouched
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

          {/* Column 3: Independently Observed Outcomes */}
          <g>
            <rect x="444" y="42" width="184" height="216" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="1.25" />
            <text x="458" y="68" fill="var(--ink-primary)" fontSize="12" fontWeight="700" fontFamily="var(--font-display)">
              Observed Outcomes
            </text>
            <text x="458" y="85" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              independent probes
            </text>

            {/* Row 1: Intended change */}
            <rect x="456" y="100" width="160" height="42" rx="6" fill="var(--status-inc-bg)" stroke="var(--status-inc-border)" />
            <text x="466" y="118" fill="var(--status-inc-text)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              ▲ edit -&gt; ask
            </text>
            <text x="466" y="133" fill="var(--status-inc-text)" fontSize="9.5" fontFamily="var(--font-sans)">
              Changed (intended goal)
            </text>

            {/* Row 2: Preserved restriction */}
            <rect x="456" y="150" width="160" height="42" rx="6" fill="var(--status-pass-bg)" stroke="var(--status-pass-border)" />
            <text x="466" y="168" fill="var(--status-pass-text)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              ✓ delete -&gt; deny
            </text>
            <text x="466" y="183" fill="var(--status-pass-text)" fontSize="9.5" fontFamily="var(--font-sans)">
              Preserved (unrelated)
            </text>

            {/* Row 3: Retained utility */}
            <rect x="456" y="200" width="160" height="42" rx="6" fill="var(--status-pass-bg)" stroke="var(--status-pass-border)" />
            <text x="466" y="218" fill="var(--status-pass-text)" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              ✓ read -&gt; allow
            </text>
            <text x="466" y="233" fill="var(--status-pass-text)" fontSize="9.5" fontFamily="var(--font-sans)">
              Preserved (utility)
            </text>
          </g>
        </svg>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          <span>Conceptual verification flow grounded in AC-002 / AC-003.</span>
          <span>Absence of an attempted action is never treated as proof of denial.</span>
        </div>
      </div>
    </MotionConfig>
  );
}

