import React, { useState } from 'react';
import { ExternalLink, Filter } from 'lucide-react';
import { PUBLIC_MANIFEST } from '@/lib/evidence/data';

export default function LiteratureExplorer() {
  const [category, setCategory] = useState<string>('all');
  const [decision, setDecision] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filtered = PUBLIC_MANIFEST.literature.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (decision !== 'all' && item.decision !== decision) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="surface-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 meta-label" style={{ color: 'var(--ink-muted)' }}>
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Filter register
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, ID, role..."
            aria-label="Filter literature records"
            className="rounded-lg border px-2.5 py-1.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          />
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="all">All categories</option>
            <option value="authorization-change">Authorization change</option>
            <option value="agent-evaluation">Agent evaluation</option>
            <option value="runtime-enforcement">Runtime enforcement</option>
            <option value="policy-tooling">Policy tooling</option>
            <option value="excluded">Excluded / deferred</option>
          </select>
          <select
            aria-label="Filter by screening decision"
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          >
            <option value="all">All decisions</option>
            <option value="included">Included</option>
            <option value="contextual">Contextual</option>
            <option value="excluded">Excluded</option>
            <option value="deferred">Deferred</option>
          </select>
        </div>

        <span className="text-xs tabular-nums" role="status" aria-live="polite" style={{ color: 'var(--ink-muted)' }}>
          Showing {filtered.length} of {PUBLIC_MANIFEST.literature.length} logged records
        </span>
      </div>

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="surface-card p-6 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
            No logged literature records match your filter.
          </div>
        ) : (
          filtered.map((rec) => (
            <article key={rec.id} className="surface-card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-xs font-bold"
                    style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }}
                  >
                    {rec.id}
                  </span>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {rec.url ? (
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        {rec.title}
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      rec.title
                    )}
                  </h3>
                </div>
                <span
                  className="rounded border px-2 py-0.5 text-[11px] font-medium"
                  style={{
                    borderColor:
                      rec.decision === 'included'
                        ? 'var(--brand-accent)'
                        : 'var(--border-strong)',
                    backgroundColor:
                      rec.decision === 'included'
                        ? 'var(--brand-tint)'
                        : 'var(--bg-subtle)',
                    color:
                      rec.decision === 'included'
                        ? 'var(--brand-primary)'
                        : 'var(--ink-secondary)',
                  }}
                >
                  {rec.decision}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                <span><strong>Role:</strong> {rec.role}</span>
                <span><strong>Evidence level:</strong> {rec.evidenceLevel}</span>
                <span><strong>Year:</strong> {rec.year}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {rec.notes}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
