import { useEffect, useRef, useState } from 'react';
import { Copy, Check, AlertCircle } from 'lucide-react';

interface CopyCommandProps {
  command: string;
  label?: string;
}

export default function CopyCommand({ command, label }: CopyCommandProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(command);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timerRef.current = setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <div className="overflow-hidden rounded-md border border-line bg-code">
      {label && (
        <div className="flex items-center justify-between border-b border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink-secondary">
          <span>{label}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-canvas px-2 py-1 text-xs font-medium text-ink transition-colors hover:border-line-strong"
          >
            {status === 'copied' ? (
              <>
                <Check className="h-3.5 w-3.5 text-pass-text" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : status === 'error' ? (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-fail-text" aria-hidden="true" />
                <span>Copy failed</span>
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
        <pre tabIndex={0} className="m-0 border-0 bg-transparent p-0 text-xs sm:text-sm text-ink">
          <code>{command}</code>
        </pre>
        {!label && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy command"
            className="shrink-0 inline-flex items-center gap-1 rounded-sm border border-line bg-surface px-2 py-1 text-xs text-ink"
          >
            {status === 'copied' ? (
              <Check className="h-3.5 w-3.5 text-pass-text" aria-hidden="true" />
            ) : status === 'error' ? (
              <AlertCircle className="h-3.5 w-3.5 text-fail-text" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{status === 'copied' ? 'Copied' : status === 'error' ? 'Failed' : 'Copy'}</span>
          </button>
        )}
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {status === 'copied'
          ? 'Command copied to clipboard.'
          : status === 'error'
            ? 'Could not copy command to clipboard.'
            : ''}
      </span>
    </div>
  );
}
