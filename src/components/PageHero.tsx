import type { ReactNode } from 'react';
import { Link } from '../lib/LinkProvider';
import { Kicker } from './Kicker';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface PageHeroProps {
  kicker?: string;
  kickerWithMark?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  meta?: { label: string; value: string }[];
  align?: 'left' | 'center';
  accentColor?: string;
  borderBottom?: boolean;
  className?: string;
}

export function PageHero({
  kicker,
  kickerWithMark = false,
  breadcrumbs,
  title,
  subtitle,
  actions,
  aside,
  meta,
  align = 'left',
  accentColor,
  borderBottom = true,
  className = '',
}: PageHeroProps) {
  const isCentered = align === 'center' && !aside;

  return (
    <section
      className={`bg-white ${borderBottom ? 'border-b border-[#E7E9E6]' : ''} ${className}`.trim()}
    >
      {accentColor && (
        <div
          aria-hidden="true"
          style={{ backgroundColor: accentColor }}
          className="h-[3px] w-full"
        />
      )}

      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-12 sm:pb-16">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className={`mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.07em] text-[#6B706B] ${
              isCentered ? 'justify-center' : ''
            }`}
          >
            {breadcrumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-[#0A0A0A] transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#0A0A0A]">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div
          className={
            aside
              ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] gap-10 lg:gap-14 items-end'
              : isCentered
                ? 'max-w-[780px] mx-auto text-center'
                : 'max-w-[920px]'
          }
        >
          <div>
            {kicker && (
              <div className={isCentered ? 'flex justify-center' : ''}>
                <Kicker
                  variant={kickerWithMark ? 'dark' : 'light'}
                  withMark={kickerWithMark}
                  bracketed={!kickerWithMark}
                >
                  {kicker}
                </Kicker>
              </div>
            )}

            <h1 className="mt-5 sigil-display text-[clamp(2.4rem,5vw,4.35rem)] text-[#0A0A0A]">
              {title}
            </h1>

            {subtitle && (
              <p
                className={`mt-5 sigil-body text-[16px] sm:text-[17px] leading-[1.55] text-[#3A3E3A] ${
                  isCentered ? 'max-w-[580px] mx-auto' : 'max-w-[600px]'
                }`}
              >
                {subtitle}
              </p>
            )}

            {actions && (
              <div
                className={`mt-8 flex flex-wrap items-center gap-3 ${
                  isCentered ? 'justify-center' : ''
                }`}
              >
                {actions}
              </div>
            )}
          </div>

          {aside && <div className="min-w-0">{aside}</div>}
        </div>

        {meta && meta.length > 0 && (
          <div className="mt-10 pt-6 border-t border-[#E7E9E6] grid grid-cols-2 sm:grid-cols-4 gap-6">
            {meta.map((entry) => (
              <div key={entry.label}>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.075em] text-[#6B706B]">
                  {entry.label}
                </div>
                <div className="mt-1.5 text-[15px] font-medium tracking-[-0.015em] text-[#0A0A0A]">
                  {entry.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
