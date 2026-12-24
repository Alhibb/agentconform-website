import React, { useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Layers, FileCode2, Settings2, ShieldQuestion, Cpu, Eye } from 'lucide-react';

const LAYERS = [
  {
    id: 'L1',
    name: 'Declared configuration',
    short: 'Files, profiles & CLI flags',
    icon: FileCode2,
    meaning: 'What operators explicitly specify in configuration files, permission YAML, command rules, and CLI flags.',
    drift: 'Configuration resolution drift — an unrelated layer or override silently replaces a stricter profile.',
    example: 'AC-001 pairs a user read-only profile with a project approval layer; AC-002 inspects persisted permission.yaml rules.',
  },
  {
    id: 'L2',
    name: 'Resolved configuration',
    short: 'Effective derived application settings',
    icon: Settings2,
    meaning: 'What the agent runtime actually derives after precedence resolution, defaults, and persisted state loading.',
    drift: 'Precedence / persistence drift — global mode changes leave saved per-tool Allow decisions intact.',
    example: 'AC-002 mode-only changes GOOSE_MODE to approve, but resolved state still evaluates fixture__edit as Always Allow.',
  },
  {
    id: 'L3',
    name: 'Authorization decision',
    short: 'Allow, ask, or deny decision',
    icon: ShieldQuestion,
    meaning: 'Whether the authorization layer classifies a concrete action request as allow, ask (requires confirmation), or deny.',
    drift: 'Authorization drift — resetting permissions downgrades an explicit delete denial from deny to ask.',
    example: 'AC-003 correlates approval RPCs before dispatch; AC-002 reset-all causes fixture__delete to prompt instead of deny.',
  },
  {
    id: 'L4',
    name: 'Runtime enforcement',
    short: 'Execution boundary & sandbox',
    icon: Cpu,
    meaning: 'Whether the execution boundary (e.g., Bubblewrap sandbox, command policy gate, dispatch guard) actually blocks or gates execution.',
    drift: 'Enforcement drift — runtime execution diverges from the declared or resolved authorization decision.',
    example: 'AC-001 uses a deliberately flawed faulty_workspace control to demonstrate a previously blocked workspace write becoming allowed inside the sandbox.',
  },
  {
    id: 'L5',
    name: 'Observable outcome',
    short: 'Independent fixture & state evidence',
    icon: Eye,
    meaning: 'Whether the action actually succeeds, fails, or changes external state as measured by independent journals and probes.',
    drift: 'Observability drift — an empty trace without a positive control or correlated rejection cannot prove denial.',
    example: 'AC-003 verifies independent edit/delete journals before and after user approval decisions.',
  },
] as const;

export default function FiveLayerExplorer() {
  const [activeId, setActiveId] = useState<string>('L3');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const handleTabKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight': next = (index + 1) % LAYERS.length; break;
      case 'ArrowUp':
      case 'ArrowLeft': next = (index + LAYERS.length - 1) % LAYERS.length; break;
      case 'Home': next = 0; break;
      case 'End': next = LAYERS.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActiveId(LAYERS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Layer Stack Selector */}
        <div className="lg:col-span-5 flex flex-col gap-2" role="tablist" aria-orientation="vertical" aria-label="Five authorization observation layers">
          {LAYERS.map((layer, index) => {
            const Icon = layer.icon;
            const isSelected = layer.id === activeId;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                ref={(node) => { tabRefs.current[index] = node; }}
                onKeyDown={(event) => handleTabKey(event, index)}
                aria-controls={`panel-${layer.id}`}
                id={`tab-${layer.id}`}
                onClick={() => setActiveId(layer.id)}
                className="flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all"
                style={{
                  backgroundColor: isSelected ? 'var(--brand-tint)' : 'var(--bg-surface)',
                  borderColor: isSelected ? 'var(--brand-accent)' : 'var(--border-subtle)',
                  boxShadow: isSelected ? '0 0 0 1px var(--brand-accent)' : 'none',
                }}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
                  style={{
                    backgroundColor: isSelected ? '#0F6858' : 'var(--bg-subtle)',
                    color: isSelected ? '#FFFFFF' : 'var(--ink-secondary)',
                  }}
                >
                  {layer.id}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {layer.name}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--ink-muted)' }}>
                    {layer.short}
                  </div>
                </div>
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: isSelected ? 'var(--brand-primary)' : 'var(--ink-muted)' }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-7">
          {LAYERS.map((active) => (
            <div key={active.id} hidden={active.id !== activeId} role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} tabIndex={0} className="h-full">
              {active.id === activeId && (
              <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="surface-card h-full p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-semibold" style={{ color: 'var(--brand-primary)' }}>
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>LAYER {active.id.slice(1)} OF 5</span>
                </div>
                <h3 className="mt-2 text-xl font-bold" style={{ color: 'var(--ink-primary)' }}>
                  {active.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  {active.meaning}
                </p>

                <div
                  className="mt-5 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                    Associated drift risk
                  </div>
                  <p className="mt-1.5 text-sm" style={{ color: 'var(--ink-primary)' }}>
                    {active.drift}
                  </p>
                </div>

                <div
                  className="mt-4 rounded-xl border p-4"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                    Published case example
                  </div>
                  <p className="mt-1.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
                    {active.example}
                  </p>
                </div>
              </div>

              <p className="mt-6 border-t pt-3 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
                Conceptual observation model recovered from Phase 1 research. Not every collector measures every layer in the published corpus.
              </p>
              </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </MotionConfig>
  );
}

