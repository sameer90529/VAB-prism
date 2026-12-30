import { useEffect, useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import type {
  CodeFormat,
  ComponentItem,
  CustomizationState,
} from '../../types/component';
import {
  generateCodeAsync,
  type GeneratedCodeResult,
} from '../../utils/codeGenerator';
import { downloadTextFile } from '../../utils/download';

interface CodePanelProps {
  component: ComponentItem;
  settings: CustomizationState;
}

export function CodePanel({ component, settings }: CodePanelProps) {
  const [format, setFormat] = useState<CodeFormat>('react');
  const [generated, setGenerated] = useState<GeneratedCodeResult | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [dlError, setDlError] = useState(false);

  useEffect(() => {
    let active = true;
    setGenError(null);
    generateCodeAsync(component, format, settings)
      .then((result) => {
        if (active) setGenerated(result);
      })
      .catch((err: unknown) => {
        if (active) {
          setGenerated(null);
          setGenError(
            err instanceof Error ? err.message : 'Failed to generate code.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, [component, format, settings]);

  async function handleCopy() {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.code);
      setCopyError(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = generated.code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          setCopyError(false);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
          return;
        }
      } catch {
        // Fall through to error indicator
      }
      setCopyError(true);
      window.setTimeout(() => setCopyError(false), 2500);
    }
  }

  function handleDownload() {
    if (!generated) return;
    const ok = downloadTextFile(generated.filename, generated.code);
    if (!ok) {
      setDlError(true);
      window.setTimeout(() => setDlError(false), 2500);
    }
  }

  return (
    <section
      className="overflow-hidden rounded-2xl border"
      style={{
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      aria-label="Generated component source code panel"
    >
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
        style={{
          backgroundColor: 'var(--bg-code-header)',
          borderColor: 'rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg p-0.5"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
            role="tablist"
            aria-label="Code framework format"
          >
            <button
              type="button"
              role="tab"
              aria-selected={format === 'react'}
              onClick={() => setFormat('react')}
              className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor:
                  format === 'react' ? 'rgba(139, 108, 255, 0.25)' : 'transparent',
                color: format === 'react' ? '#ffffff' : '#a0a8ba',
              }}
            >
              React + TS + Tailwind
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={format === 'html'}
              onClick={() => setFormat('html')}
              className="cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor:
                  format === 'html' ? 'rgba(96, 165, 250, 0.22)' : 'transparent',
                color: format === 'html' ? '#ffffff' : '#a0a8ba',
              }}
            >
              HTML + CSS + JS
            </button>
          </div>

          {generated && (
            <span className="hidden items-center gap-1.5 font-mono text-[11px] text-slate-400 sm:inline-flex">
              <Terminal className="h-3.5 w-3.5" />
              {generated.filename}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!generated}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ borderColor: 'rgba(255,255,255,0.14)' }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : copyError ? (
              <>
                <Copy className="h-3.5 w-3.5 text-amber-400" />
                Copy failed
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Code
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!generated}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <Download className="h-3.5 w-3.5" />
            {dlError ? 'Download failed' : 'Download'}
          </button>
        </div>
      </div>

      <div
        className="prism-scrollbar max-h-[420px] min-h-[160px] overflow-auto p-5"
        style={{ backgroundColor: 'var(--bg-code)' }}
      >
        {genError ? (
          <p role="alert" className="text-sm text-amber-400">
            {genError}
          </p>
        ) : !generated ? (
          <p className="text-xs text-slate-400" role="status">
            Generating source code...
          </p>
        ) : (
          <pre
            className="m-0 font-mono text-[12.5px] leading-relaxed"
            style={{ color: 'var(--text-code)' }}
          >
            <code>{generated.code}</code>
          </pre>
        )}
      </div>
    </section>
  );
}
