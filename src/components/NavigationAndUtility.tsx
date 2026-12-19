import { useEffect, useState, type ReactNode } from 'react';
import { Link } from '../lib/LinkProvider';
import { RightTriangle } from './GeometricArrow';

export interface TrailItem {
  label: string;
  to?: string;
}

export interface BreadcrumbsProps {
  items: TrailItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.07em] text-[#6B706B]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="hover:text-[#0A0A0A] hover:underline underline-offset-4 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-[#0A0A0A]' : ''}>
                  {item.label}
                </span>
              )}
              {!isLast && <RightTriangle className="text-[#B9BDB7]" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  className = '',
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(safeTotal, Math.max(1, page));
  const pages = Array.from({ length: safeTotal }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination" className={`flex flex-wrap items-center gap-1.5 ${className}`.trim()}>
      <button
        type="button"
        disabled={safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
        className="h-[34px] px-3 border border-[#E7E9E6] bg-white font-mono text-[11px] uppercase tracking-[0.06em] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        Prev
      </button>

      {pages.map((num) => {
        const current = num === safePage;
        return (
          <button
            key={num}
            type="button"
            aria-current={current ? 'page' : undefined}
            onClick={() => onPageChange(num)}
            className={`h-[34px] min-w-[34px] px-2 border font-mono text-[11.5px] tabular-nums transition-colors cursor-pointer ${
              current
                ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                : 'border-[#E7E9E6] bg-white text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
            }`}
          >
            {num}
          </button>
        );
      })}

      <button
        type="button"
        disabled={safePage >= safeTotal}
        onClick={() => onPageChange(safePage + 1)}
        className="h-[34px] px-3 border border-[#E7E9E6] bg-white font-mono text-[11px] uppercase tracking-[0.06em] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        Next
      </button>
    </nav>
  );
}

export interface StatProps {
  label: string;
  value: ReactNode;
  detail?: string;
  className?: string;
}

export function Stat({ label, value, detail, className = '' }: StatProps) {
  return (
    <div className={`border-t border-[#E7E9E6] pt-3.5 ${className}`.trim()}>
      <div className="font-mono text-[10.5px] uppercase tracking-[0.075em] text-[#6B706B]">
        {label}
      </div>
      <div className="mt-1.5 text-[28px] font-normal tracking-[-0.03em] leading-[1.1] text-[#0A0A0A] tabular-nums">
        {value}
      </div>
      {detail && <div className="mt-1 text-[13px] text-[#6B706B]">{detail}</div>}
    </div>
  );
}

export interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className = '' }: KbdProps) {
  return (
    <kbd
      className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 bg-[#F3F5F2] border border-[#DCDEDB] font-mono text-[10.5px] text-[#0A0A0A] leading-none ${className}`.trim()}
    >
      {children}
    </kbd>
  );
}

export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-live="polite"
      className={`inline-flex h-[32px] items-center px-3 border font-mono text-[10.5px] uppercase tracking-[0.07em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
        copied
          ? 'border-[#146AFF] bg-[#EEF4FF] text-[#146AFF]'
          : 'border-[#DCDEDB] bg-white text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
      } ${className}`.trim()}
    >
      {copied ? copiedLabel : label}
    </button>
  );
}

export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  className?: string;
}

export function Separator({
  orientation = 'horizontal',
  label,
  className = '',
}: SeparatorProps) {
  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={`inline-block w-px self-stretch bg-[#E7E9E6] ${className}`.trim()}
      />
    );
  }

  if (label) {
    return (
      <div
        role="separator"
        className={`flex items-center gap-3 ${className}`.trim()}
      >
        <span className="h-px flex-1 bg-[#E7E9E6]" />
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6B706B] shrink-0">
          {label}
        </span>
        <span className="h-px flex-1 bg-[#E7E9E6]" />
      </div>
    );
  }

  return (
    <hr
      className={`border-0 h-px w-full bg-[#E7E9E6] ${className}`.trim()}
    />
  );
}
