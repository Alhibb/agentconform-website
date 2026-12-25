import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Filter, ArrowUpRight } from 'lucide-react';
import { PUBLIC_MANIFEST } from '@/lib/evidence/data';
import type { Verdict } from '@/lib/schemas/manifest';
import { withBase } from '@/lib/url';

const CASE_BARS = PUBLIC_MANIFEST.cases.map(({ id, agent, slug, verdictCounts }) => ({
  id,
  agent,
  ...verdictCounts,
  total: verdictCounts.pass + verdictCounts.fail + verdictCounts.inconclusive,
  href: withBase(`/cases/${slug}`),
}));
const SUMMARY = PUBLIC_MANIFEST.phase1Summary;

export default function EvidenceDashboard() {
  const [agentFilter, setAgentFilter] = useState<'all' | 'Codex' | 'Goose'>('all');
  const [caseFilter, setCaseFilter] = useState<'all' | 'AC-001' | 'AC-002' | 'AC-003'>('all');
  const [verdictFilter, setVerdictFilter] = useState<'all' | Verdict>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = PUBLIC_MANIFEST.variants.filter((v) => {
    if (agentFilter !== 'all' && v.agent !== agentFilter) return false;
    if (caseFilter !== 'all' && v.caseFamily !== caseFilter) return false;
    if (verdictFilter !== 'all' && v.verdict !== verdictFilter) return false;
    return true;
  });

  const resetFilters = () => {
    setAgentFilter('all');
    setCaseFilter('all');
    setVerdictFilter('all');
  };

  return (
    <div className="space-y-8">
      {/* Stacked Bar Summary Chart + Explicit Interpretation Caveat */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">
              {SUMMARY.pass} expected passes, {SUMMARY.fail} faulty setups caught, and {SUMMARY.inconclusive} incomplete checks
            </h2>
            <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              {SUMMARY.totalVerdictEntries} checks total
            </span>
          </div>
          <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            Frozen snapshot from <code>evidence/phase1-replay.json</code> (commit{' '}
            <code>{PUBLIC_MANIFEST.sourceCommit.slice(0, 7)}</code>, {PUBLIC_MANIFEST.asOfDate}).
            This is <strong>not a pass rate</strong>.
          </p>

          {/* Accessible SVG Stacked Bars */}
          <div className="mt-5 space-y-4">
            {CASE_BARS.map((row) => (
              <div key={row.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <a
                    href={row.href}
                    className="font-semibold hover:underline"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    {row.id} · {row.agent}
                  </a>
                  <span className="tabular-nums font-mono" style={{ color: 'var(--ink-secondary)' }}>
                    {row.pass} pass · {row.fail} caught · {row.inconclusive} incomplete ({row.total} checks)
                  </span>
                </div>
                <svg
                  viewBox="0 0 600 22"
                  className="w-full h-5 rounded-md overflow-hidden"
                  role="img"
                  aria-label={`${row.id} (${row.agent}): ${row.pass} pass, ${row.fail} fail, ${row.inconclusive} inconclusive out of ${row.total} entries`}
                >
                  <rect x="0" y="0" width="600" height="22" fill="var(--bg-subtle)" />
                  {row.pass > 0 && (
                    <rect
                      x="0"
                      y="0"
                      width={(row.pass / row.total) * 600}
                      height="22"
                      fill="var(--status-pass-dot)"
                    />
                  )}
                  {row.fail > 0 && (
                    <rect
                      x={(row.pass / row.total) * 600}
                      y="0"
                      width={(row.fail / row.total) * 600}
                      height="22"
                      fill="var(--status-fail-dot)"
                    />
                  )}
                  {row.inconclusive > 0 && (
                    <rect
                      x={((row.pass + row.fail) / row.total) * 600}
                      y="0"
                      width={(row.inconclusive / row.total) * 600}
                      height="22"
                      fill="var(--status-inc-dot)"
                    />
                  )}
                </svg>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: 'var(--status-pass-dot)' }} aria-hidden="true" />
              Expected pass (✓)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: 'var(--status-fail-dot)' }} aria-hidden="true" />
              Broken control caught (✕)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: 'var(--status-inc-dot)' }} aria-hidden="true" />
              Incomplete, missing check (?)
            </span>
          </div>
        </div>

        {/* Scientific Caveats Box */}
        <div
          className="surface-card p-6 lg:col-span-5 flex flex-col justify-between"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <div>
            <h2 className="text-base font-semibold">How to read these counts</h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>A &ldquo;fail&rdquo; here does not mean AgentConform failed:</strong>{' '}
                In {SUMMARY.fail} of these {SUMMARY.totalVerdictEntries} checks, I deliberately broke the setup (for example, allowing a blocked write or wiping a saved delete block). When those broken setups fail, the check did its job.
              </li>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>Two incomplete checks:</strong>{' '}
                Two AC-001 checks are marked inconclusive because I checked the saved approval setting, not a live approval prompt. I refuse to mark a run as a pass when a required observation is missing.
              </li>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>Different kinds of checks:</strong>{' '}
                These {SUMMARY.totalVerdictEntries} entries are early calibration checks, not {SUMMARY.totalVerdictEntries} independent statistical trials.
              </li>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>Extra AC-002 tool records:</strong>{' '}
                AC-002 also checks <strong>10 individual tool calls</strong>, separate from its 6 grouped replay checks.
              </li>
            </ul>
          </div>
          <p className="mt-4 border-t pt-3 text-[11px] font-mono" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
            OWASP pin: {PUBLIC_MANIFEST.phase1Summary.owaspSourcePin.slice(0, 12)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="surface-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 meta-label" style={{ color: 'var(--ink-muted)' }}>
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Filter archived replay entries
            </span>

            <label className="text-xs">
              <span className="sr-only">Filter by agent</span>
              <select
                value={agentFilter}
                onChange={(e) => setAgentFilter(e.target.value as typeof agentFilter)}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <option value="all">All agents</option>
                <option value="Codex">Codex</option>
                <option value="Goose">Goose</option>
              </select>
            </label>

            <label className="text-xs">
              <span className="sr-only">Filter by case family</span>
              <select
                value={caseFilter}
                onChange={(e) => setCaseFilter(e.target.value as typeof caseFilter)}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <option value="all">Archived Phase 1 cases (AC-001 to AC-003)</option>
                <option value="AC-001">AC-001</option>
                <option value="AC-002">AC-002</option>
                <option value="AC-003">AC-003</option>
              </select>
            </label>

            <label className="text-xs">
              <span className="sr-only">Filter by verdict</span>
              <select
                value={verdictFilter}
                onChange={(e) => setVerdictFilter(e.target.value as typeof verdictFilter)}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <option value="all">All verdicts</option>
                <option value="pass">Pass</option>
                <option value="fail">Fail</option>
                <option value="inconclusive">Inconclusive</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span role="status" aria-live="polite" style={{ color: 'var(--ink-secondary)' }}>
              Showing <strong>{filtered.length}</strong> of {PUBLIC_MANIFEST.variants.length} entries
            </span>
            {(agentFilter !== 'all' || caseFilter !== 'all' || verdictFilter !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium underline"
                style={{ color: 'var(--brand-primary)' }}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Responsive Table */}
        <div tabIndex={0} className="mt-4 overflow-x-auto rounded-md border" style={{ borderColor: 'var(--border-subtle)' }}>
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
              No recorded replay entries match the selected filters.{' '}
              <button type="button" onClick={resetFilters} className="underline" style={{ color: 'var(--brand-primary)' }}>
                Reset filters
              </button>
            </div>
          ) : (
            <table className="data-table w-full text-left text-xs sm:text-sm">
              <thead style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                <tr>
                  <th className="px-4 py-3 font-semibold">Variant ID</th>
                  <th className="px-4 py-3 font-semibold">Case</th>
                  <th className="px-4 py-3 font-semibold">Agent</th>
                  <th className="px-4 py-3 font-semibold">OWASP Trace</th>
                  <th className="px-4 py-3 font-semibold">Archived Verdict</th>
                  <th className="px-4 py-3 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {filtered.map((item) => {
                  const isExpanded = expandedId === item.id;
                  const caseHref = withBase(`/cases/${item.caseFamily.toLowerCase()}`);
                  return (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs font-medium" style={{ color: 'var(--ink-primary)' }}>
                          {item.id}
                          {item.expectedControl && (
                            <span
                              className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-sans font-medium"
                              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
                            >
                              neg. control
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <a href={caseHref} className="font-medium hover:underline" style={{ color: 'var(--brand-primary)' }}>
                            {item.caseFamily}
                          </a>
                        </td>
                        <td className="px-4 py-3">{item.agent}</td>
                        <td className="px-4 py-3">
                          <span className={`status-badge ${item.owaspAssertions === 'pass' ? 'status-pass' : 'status-fail'}`}>
                            {item.owaspAssertions === 'pass' ? '✓ pass' : '✕ fail'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`status-badge ${
                              item.verdict === 'pass'
                                ? 'status-pass'
                                : item.verdict === 'fail'
                                  ? 'status-fail'
                                  : 'status-inconclusive'
                            }`}
                          >
                            {item.verdict === 'pass' ? '✓ Pass' : item.verdict === 'fail' ? '✕ Fail' : '? Inconclusive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--ink-primary)',
                            }}
                          >
                            {isExpanded ? 'Hide' : 'Inspect'}
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr style={{ backgroundColor: 'var(--bg-subtle)' }}>
                          <td colSpan={6} className="px-4 py-4">
                            <div className="grid gap-4 sm:grid-cols-2 text-xs">
                              <div>
                                <div className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                                  Observed summary ({item.surface})
                                </div>
                                <p className="mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                                  {item.summary}
                                </p>
                                {item.missing.length > 0 && (
                                  <p className="mt-2 font-mono" style={{ color: 'var(--status-inc-text)' }}>
                                    Missing required observations: {item.missing.join(', ')}
                                  </p>
                                )}
                                <div className="mt-3">
                                  <a
                                    href={caseHref}
                                    className="inline-flex items-center gap-1 font-semibold hover:underline"
                                    style={{ color: 'var(--brand-primary)' }}
                                  >
                                    Open {item.caseFamily} full case report <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                </div>
                              </div>
                              <div>
                                <div className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                                  Recorded goal checks
                                </div>
                                <ul className="mt-1.5 space-y-1 font-mono">
                                  {Object.entries(item.goals).map(([k, val]) => (
                                    <li key={k} className="flex items-center justify-between gap-2">
                                      <span style={{ color: 'var(--ink-secondary)' }}>{k}</span>
                                      <span
                                        style={{
                                          color:
                                            val === true
                                              ? 'var(--status-pass-text)'
                                              : val === false
                                                ? 'var(--status-fail-text)'
                                                : 'var(--status-inc-text)',
                                        }}
                                      >
                                        {val === true ? 'true' : val === false ? 'false' : 'null (missing)'}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
