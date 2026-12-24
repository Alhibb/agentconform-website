import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Lock,
  ArrowUpRight,
  ChevronDown,
  FlaskConical,
  BookOpen,
  FileCheck2,
} from 'lucide-react';
import { SITE_SEARCH_INDEX } from '@/lib/evidence/data';
import { withBase } from '@/lib/url';

interface HeaderProps {
  currentPath: string;
}

const NAV_GROUPS = [
  {
    label: 'Research',
    items: [
      { label: 'Research Overview', href: '/research', desc: 'Questions, hypotheses & prior art' },
      { label: 'Formal Model', href: '/research/formal-model', desc: 'Equations, invariants & verdicts' },
      { label: 'Literature & Prior Art', href: '/research/literature', desc: 'Screening ledger & competitor matrix' },
      { label: 'Methodology', href: '/methodology', desc: 'Controls, isolation & replay' },
      { label: 'Architecture', href: '/architecture', desc: 'Five-layer model & Option C' },
    ],
  },
  {
    label: 'Evidence',
    items: [
      { label: 'Experiments', href: '/#experiments', desc: 'Seven experiment summaries' },
      { label: 'Evidence Corpus', href: '/benchmarks', desc: 'November 2026 archived evidence' },
      { label: 'AC-001 · Codex Config', href: '/cases/ac-001', desc: 'Archived configuration repair' },
      { label: 'AC-002 · Goose Dispatch', href: '/cases/ac-002', desc: 'Archived saved-permission checks' },
      { label: 'AC-003 · Codex Approval', href: '/cases/ac-003', desc: 'Archived approval and dispatch checks' },
      { label: 'AC-004 · Goose Restart', href: '/benchmarks#ac-004', desc: 'Archived restart validation' },
      { label: 'AC-005 · Codex Reproduction', href: '/benchmarks#ac-005', desc: 'Archived approval and reproduction' },
      { label: 'AC-006 · Cancellation', href: '/#ac-006', desc: 'Test purpose and expected behaviour' },
      { label: 'AC-007 · Permission Change', href: '/#ac-007', desc: 'Test purpose and expected behaviour' },
    ],
  },
  {
    label: 'Project',
    items: [
      { label: 'Roadmap', href: '/roadmap', desc: 'Archived research priorities and follow-up scope' },
      { label: 'About', href: '/about', desc: 'Sole author & independent mission' },
      { label: 'Contribute', href: '/contribute', desc: 'Workflow, disclosure & citation' },
      { label: 'Changelog', href: '/changelog', desc: 'Verified repository milestones' },
    ],
  },
];

function normalizePath(path: string) {
  return path.replace(/\/$/, '') || '/';
}

type Modal = 'search' | 'navigation';

export default function Header({ currentPath }: HeaderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeModal, setActiveModal] = useState<Modal | null>(null);
  const mobileOpen = activeModal === 'navigation';
  const searchOpen = activeModal === 'search';
  const [query, setQuery] = useState('');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const current = normalizePath(currentPath);

  const isCurrentPage = (href: string) =>
    !href.includes('#') && current === normalizePath(withBase(href));

  const isCurrentSection = (href: string) => {
    if (href.includes('#')) return false;
    const path = normalizePath(withBase(href));
    return current === path || current.startsWith(path + '/');
  };

  const openModal = (modal: Modal) => {
    if (!activeModal) returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (modal === 'search') setQuery('');
    setOpenDropdown(null);
    setActiveModal(modal);
  };

  const closeModal = () => setActiveModal(null);
  const closeForNavigation = () => {
    returnFocusRef.current = null;
    closeModal();
  };

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setTheme(current);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeModal === 'search') closeModal();
        else openModal('search');
      } else if (e.key === 'Escape') {
        if (activeModal) {
          e.preventDefault();
          closeModal();
        } else if (openDropdown) {
          setOpenDropdown(null);
          const trigger = document.getElementById('nav-disclosure-' + openDropdown.toLowerCase());
          trigger?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, openDropdown]);

  useEffect(() => {
    if (!activeModal) {
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      if (target?.isConnected && target.getClientRects().length > 0) target.focus({ preventScroll: true });
      return;
    }

    // Keep modal focus and screen-reader traversal inside the active dialog.
    const background = [
      headerRef.current,
      ...document.querySelectorAll<HTMLElement>('main, footer, .skip-link'),
    ].filter((element): element is HTMLElement => element !== null);
    const saved = background.map((element) => ({ element, inert: element.inert }));
    background.forEach((element) => { element.inert = true; });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.requestAnimationFrame(() => {
      (activeModal === 'search' ? searchInputRef.current : mobileCloseRef.current)?.focus();
    });
    const trapTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const controls = [...dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((element) => element.getClientRects().length > 0);
      if (controls.length === 0) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      const outside = !dialogRef.current.contains(document.activeElement);
      if (e.shiftKey && (outside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapTab);

    const desktop = window.matchMedia('(min-width: 1024px)');
    const onResize = () => {
      if (activeModal === 'navigation' && desktop.matches) closeModal();
    };
    desktop.addEventListener('change', onResize);
    onResize();

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', trapTab);
      desktop.removeEventListener('change', onResize);
      saved.forEach(({ element, inert }) => { element.inert = inert; });
      document.body.style.overflow = overflow;
    };
  }, [activeModal]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('agentconform-theme', next);
    } catch {
      // Ignore storage failures in restricted browsers
    }
  };

  const filteredResults = SITE_SEARCH_INDEX.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b backdrop-blur-md no-print"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href={withBase('/')}
            className="flex items-center gap-2 rounded-md focus-visible:outline-2"
            aria-label="AgentConform home"
            aria-current={isCurrentPage('/') ? 'page' : undefined}
          >
            <img
              src={withBase('/approved-assets/AgentConform.svg')}
              alt="AgentConform — Open Agent Security Verification"
              className="h-9 w-auto dark:hidden"
              width={180}
              height={50}
            />
            <img
              src={withBase('/approved-assets/AgentConform-dark.svg')}
              alt="AgentConform — Open Agent Security Verification"
              className="hidden h-9 w-auto dark:block"
              width={180}
              height={50}
            />
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_GROUPS.map((group) => {
              const isOpen = openDropdown === group.label;
              const groupActive = group.items.some((item) => isCurrentSection(item.href));
              return (
                <div
                  key={group.label}
                  className="relative"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      setOpenDropdown((open) => open === group.label ? null : open);
                    }
                  }}
                >
                  <button
                    type="button"
                    id={'nav-disclosure-' + group.label.toLowerCase()}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? 'nav-links-' + group.label.toLowerCase() : undefined}
                    onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                    className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors"
                    style={{
                      color: groupActive ? 'var(--brand-primary)' : 'var(--ink-secondary)',
                      backgroundColor: isOpen ? 'var(--bg-subtle)' : 'transparent',
                    }}
                  >
                    {group.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      className="absolute left-0 top-full pt-1.5 w-72"
                      id={'nav-links-' + group.label.toLowerCase()}
                    >
                      <div
                        className="max-h-[70vh] overflow-y-auto rounded-xl border p-2"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          boxShadow: 'var(--shadow-elevated)',
                        }}
                      >
                        {group.items.map((item) => (
                          <a
                            key={item.href}
                            href={withBase(item.href)}
                            aria-current={isCurrentPage(item.href) ? 'page' : undefined}
                            onClick={() => setOpenDropdown(null)}
                            className="block rounded-lg px-3 py-2 transition-colors hover:bg-[var(--bg-subtle)]"
                          >
                            <div
                              className="text-sm font-medium"
                              style={{
                                color:
                                  isCurrentPage(item.href)
                                    ? 'var(--brand-primary)'
                                    : 'var(--ink-primary)',
                              }}
                            >
                              {item.label}
                            </div>
                            <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                              {item.desc}
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <a
              href={withBase('/lab')}
              aria-current={isCurrentPage('/lab') ? 'page' : undefined}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                color: isCurrentPage('/lab') ? 'var(--brand-primary)' : 'var(--ink-secondary)',
              }}
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Lab
            </a>

            <a
              href={withBase('/docs')}
              aria-current={isCurrentPage('/docs') ? 'page' : undefined}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                color: isCurrentSection('/docs') ? 'var(--brand-primary)' : 'var(--ink-secondary)',
              }}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Docs
            </a>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openModal('search')}
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-strong)]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <span className="sr-only sm:hidden">Search</span>
              <kbd
                aria-hidden="true"
                className="hidden rounded border px-1.5 py-0.5 text-[10px] sm:inline"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:border-[var(--border-strong)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <a
              href={withBase('/contribute#repository-access')}
              className="hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--brand-accent)] sm:inline-flex"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
                backgroundColor: 'var(--bg-surface)',
              }}
              title="Source repository is currently private (access restricted)"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Repo (Private)</span>
            </a>

            <button
              type="button"
              onClick={() => openModal('navigation')}
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? 'mobile-nav-drawer' : undefined}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border lg:hidden"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--ink-primary)',
              }}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={closeModal}
            aria-hidden="true"
          />
          <div
            className="relative z-10 flex h-full w-full max-w-xs flex-col overflow-y-auto border-l p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <span className="font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                Navigation
              </span>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={closeModal}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-primary)' }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div className="flex flex-col gap-1">
                <a
                  href={withBase('/lab')}
                  aria-current={isCurrentPage('/lab') ? 'page' : undefined}
                  onClick={closeForNavigation}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold"
                  style={{ backgroundColor: 'var(--brand-tint)', color: 'var(--brand-primary)' }}
                >
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  Permission Repair Lab
                </a>
                <a
                  href={withBase('/docs')}
                  aria-current={isCurrentPage('/docs') ? 'page' : undefined}
                  onClick={closeForNavigation}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Documentation
                </a>
              </div>

              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <div
                    className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {group.label}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => (
                      <a
                        key={item.href}
                        href={withBase(item.href)}
                        aria-current={isCurrentPage(item.href) ? 'page' : undefined}
                        onClick={closeForNavigation}
                        className="block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-[var(--bg-subtle)]"
                        style={{
                          color:
                            isCurrentPage(item.href)
                              ? 'var(--brand-primary)'
                              : 'var(--ink-primary)',
                        }}
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Command Palette Search Modal */}
      {searchOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Search approved AgentConform pages"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 py-4 sm:py-10 lg:py-20"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={closeModal}
            aria-hidden="true"
          />
          <div
            className="relative z-10 flex max-h-[calc(100dvh-2rem)] w-full max-w-xl flex-col overflow-hidden rounded-xl border sm:max-h-[calc(100dvh-5rem)] lg:max-h-[calc(100dvh-10rem)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              boxShadow: 'var(--shadow-elevated)',
            }}
          >
            <div
              className="flex shrink-0 items-center gap-3 border-b px-4 py-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-muted)' }} aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search approved pages, experiments (AC-001–AC-007), equations, docs..."
                aria-label="Search approved pages"
                className="w-full bg-transparent text-sm outline-none"
                style={{ color: 'var(--ink-primary)' }}
              />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close search"
                className="rounded px-1.5 py-0.5 text-xs"
                style={{ color: 'var(--ink-muted)', backgroundColor: 'var(--bg-subtle)' }}
              >
                ESC
              </button>
            </div>

            <div className="min-h-0 max-h-80 flex-1 overflow-y-auto p-2">
              {filteredResults.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
                  No approved pages match “{query}”.
                </p>
              ) : (
                <ul className="space-y-1">
                  {filteredResults.map((item) => (
                    <li key={item.href}>
                      <a
                        href={withBase(item.href)}
                        aria-current={isCurrentPage(item.href) ? 'page' : undefined}
                        onClick={closeForNavigation}
                        className="flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[var(--bg-subtle)]"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
                            <FileCheck2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                            {item.title}
                          </div>
                          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                            {item.description}
                          </p>
                        </div>
                        <span
                          className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium"
                          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
                        >
                          {item.section}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              className="flex shrink-0 items-center justify-between border-t px-4 py-2 text-[11px]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
            >
              <span>Searches approved public pages only.</span>
              <a
                href={withBase('/docs')}
                onClick={closeForNavigation}
                className="inline-flex items-center gap-0.5 font-medium hover:underline"
                style={{ color: 'var(--brand-primary)' }}
              >
                Docs <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

