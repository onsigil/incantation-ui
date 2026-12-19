import { useEffect, useState } from 'react';

export interface ColorSwatchCardProps {
  name: string;
  hex: string;
  rgb: string;
  cssVar?: string;
  role?: string;
  darkText?: boolean;
  compact?: boolean;
  onCopy?: (value: string, label: string) => void;
  className?: string;
}

export function ColorSwatchCard({
  name,
  hex,
  rgb,
  cssVar,
  role,
  darkText = true,
  compact = false,
  onCopy,
  className = '',
}: ColorSwatchCardProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(t);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
      setCopied(true);
      onCopy?.(hex.toUpperCase(), name);
    } catch {
      onCopy?.(hex.toUpperCase(), name);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${name} (${hex.toUpperCase()})`}
      style={{ backgroundColor: hex }}
      className={`group w-full text-left border border-black/[0.06] transition-opacity hover:opacity-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
        darkText ? 'text-[#0A0A0A]' : 'text-white'
      } ${compact ? 'h-[48px] px-3.5 flex items-center justify-between gap-2' : 'min-h-[144px] p-4 flex flex-col justify-between'} ${className}`.trim()}
    >
      <div className={compact ? 'flex items-center justify-between gap-2 w-full' : 'flex items-start justify-between gap-2 w-full'}>
        <span className={`${compact ? 'text-[12.5px]' : 'text-[14px]'} font-medium tracking-[-0.01em] truncate`}>
          {name}
        </span>
        <span
          className={`font-mono text-[11px] uppercase tracking-[0.04em] shrink-0 ${
            darkText ? 'text-black/65' : 'text-white/75'
          }`}
        >
          {copied ? 'COPIED' : hex.toUpperCase()}
        </span>
      </div>

      {!compact && (
        <div className="space-y-1">
          {role && (
            <p className={`text-[12px] leading-[1.4] ${darkText ? 'text-black/70' : 'text-white/75'}`}>
              {role}
            </p>
          )}
          <div
            className={`font-mono text-[10.5px] tracking-[0.04em] flex flex-wrap items-center gap-x-3 gap-y-0.5 ${
              darkText ? 'text-black/55' : 'text-white/60'
            }`}
          >
            <span>RGB {rgb}</span>
            {cssVar && <span>var({cssVar})</span>}
          </div>
        </div>
      )}
    </button>
  );
}
