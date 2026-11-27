import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyCommandProps {
  command: string;
  label?: string;
}

export default function CopyCommand({ command, label }: CopyCommandProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-code)' }}
    >
      {label && (
        <div
          className="flex items-center justify-between border-b px-3.5 py-2 text-xs font-medium"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--ink-secondary)',
          }}
        >
          <span>{label}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors hover:border-[var(--brand-accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-primary)',
            }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" style={{ color: 'var(--status-pass-dot)' }} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      <div className="flex items-center justify-between gap-2 px-3.5 py-3">
        <pre
          tabIndex={0}
          className="m-0 border-0 bg-transparent p-0 text-xs sm:text-sm"
          style={{ color: 'var(--ink-primary)' }}
        >
          <code>{command}</code>
        </pre>
        {!label && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy command"
            className="shrink-0 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Command copied to clipboard.' : ''}
      </span>
    </div>
  );
}

