import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight, FileText, FlaskConical, BookOpen, ShieldCheck, Layers } from 'lucide-react';

interface SearchEntry {
  title: string;
  href: string;
  section: 'Research' | 'Evidence' | 'Interactive' | 'Documentation' | 'Project';
  keywords: string;
}

const APPROVED_INDEX: SearchEntry[] = [
  { title: 'Home — Research Overview', href: '/', section: 'Research', keywords: 'overview hero repair semantic permission drift' },
  { title: 'Research Overview & Hypotheses', href: '/research', section: 'Research', keywords: 'RQ1 RQ6 H1 H6 hypothesis prior art limitations' },
  { title: 'Formal Mathematical Model', href: '/research/formal-model', section: 'Research', keywords: 'katex equations invariant P(C,a,v,e) verdict rule synthetic' },
  { title: 'Literature Register & Competitor Matrix', href: '/research/literature', section: 'Research', keywords: 'ACtests HarnessSecurity-Bench OWASP Cedar OPA AuthBench CapScope FAVA' },
  { title: 'Experimental Methodology', href: '/methodology', section: 'Research', keywords: 'baseline control repair threat model isolation replay runtime' },
  { title: 'Five-Layer Architecture & Option C', href: '/architecture', section: 'Research', keywords: 'L1 L2 L3 L4 L5 declared resolved authorization enforcement outcome' },
  { title: 'Recorded Corpus Dashboard', href: '/benchmarks', section: 'Evidence', keywords: 'phase 1 15 verdicts 8 pass 5 fail 2 inconclusive corpus' },
  { title: 'AC-001 — Codex Configuration Repair', href: '/cases/ac-001', section: 'Evidence', keywords: 'codex approval_policy on-request faulty_workspace inconclusive' },
  { title: 'AC-002 — Goose Saved Permissions & Dispatch', href: '/cases/ac-002', section: 'Evidence', keywords: 'goose mode-only targeted repair reset-all dispatch 10 records' },
  { title: 'AC-003 — Codex Approval & Dispatch', href: '/cases/ac-003', section: 'Evidence', keywords: 'codex command-rule app-server 6 cases journal rpc' },
  { title: 'Permission Repair Laboratory', href: '/lab', section: 'Interactive', keywords: 'simulator deterministic ac-002 invariant explorer allow once deny once' },
  { title: 'Documentation (Starlight)', href: '/docs', section: 'Documentation', keywords: 'quick start replay runtime schema v0.1 prerequisites' },
  { title: 'Roadmap & Historical Master Plan', href: '/roadmap', section: 'Project', keywords: 'phase 1 phase 2 release readiness 167-task master plan' },
  { title: 'About & Authorship', href: '/about', section: 'Project', keywords: 'Ibrahim Rabiu Alhibb independent sole author' },
  { title: 'Contribute & Responsible Disclosure', href: '/contribute', section: 'Project', keywords: 'apache-2.0 citation upstream integration security disclosure' },
  { title: 'Verified Project Changelog', href: '/changelog', section: 'Project', keywords: 'PR 1 2 3 4 5 6 7 8 9 10 commits history' },
  { title: 'Privacy Notice', href: '/privacy', section: 'Project', keywords: 'no analytics localStorage theme privacy' },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return APPROVED_INDEX;
    return APPROVED_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('agentconform:open-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('agentconform:open-search', onCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 10);
    } else {
      setQuery('');
    }
  }, [open]);

  if (!open) return null;

  const navigate = (href: string) => {
    setOpen(false);
    window.location.href = href;
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      navigate(results[activeIndex].href);
    }
  };

  const iconFor = (section: SearchEntry['section']) => {
    switch (section) {
      case 'Interactive':
        return <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'Documentation':
        return <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'Evidence':
        return <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />;
      case 'Research':
        return <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />;
      default:
        return <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search approved AgentConform pages"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-muted)' }} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search approved pages, cases, equations, docs..."
            aria-label="Search approved pages"
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--ink-primary)' }}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-xs transition-colors"
            style={{ color: 'var(--ink-muted)' }}
            aria-label="Close search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul
          className="max-h-80 overflow-y-auto p-2"
          role="listbox"
          aria-label="Search results"
        >
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
              No matching approved pages found for “{query}”.
            </li>
          ) : (
            results.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <li key={item.href} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--brand-tint)' : 'transparent',
                      color: active ? 'var(--brand-primary)' : 'var(--ink-primary)',
                    }}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {iconFor(item.section)}
                      <span className="truncate font-medium">{item.title}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      <span>{item.section}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div
          className="flex items-center justify-between border-t px-4 py-2 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--ink-muted)',
            backgroundColor: 'var(--bg-subtle)',
          }}
        >
          <span>Searches approved local pages only (no private repository data).</span>
          <span className="hidden sm:inline">↑↓ navigate · ↵ open · Esc close</span>
        </div>
      </div>
    </div>
  );
}
