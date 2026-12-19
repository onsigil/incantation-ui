import type { ReactNode } from 'react';
import { Link } from '../lib/LinkProvider';

export interface EditorialPageProps {
  children: ReactNode;
  className?: string;
}

export function EditorialPage({ children, className = '' }: EditorialPageProps) {
  return (
    <div
      className={`bg-white max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 sm:pt-20 lg:pt-24 pb-16 sm:pb-32 ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export interface EditorialColumnProps {
  wide?: boolean;
  children: ReactNode;
  className?: string;
}

export function EditorialColumn({
  wide = false,
  children,
  className = '',
}: EditorialColumnProps) {
  return (
    <div className={`${wide ? 'max-w-[740px]' : 'max-w-[660px]'} mx-auto ${className}`.trim()}>
      {children}
    </div>
  );
}

export interface EditorialRailLayoutProps {
  leftRail?: ReactNode;
  rightRail?: ReactNode;
  wide?: boolean;
  children: ReactNode;
  className?: string;
}

export function EditorialRailLayout({
  leftRail,
  rightRail,
  wide = false,
  children,
  className = '',
}: EditorialRailLayoutProps) {
  const gridCols = wide
    ? rightRail
      ? 'lg:grid-cols-[190px_minmax(0,860px)] xl:grid-cols-[190px_minmax(0,860px)_210px]'
      : 'lg:grid-cols-[190px_minmax(0,860px)]'
    : rightRail
      ? 'lg:grid-cols-[190px_minmax(0,660px)] xl:grid-cols-[190px_minmax(0,660px)_210px]'
      : 'lg:grid-cols-[190px_minmax(0,660px)]';

  return (
    <div
      className={`grid grid-cols-1 ${gridCols} justify-center gap-y-10 lg:gap-x-10 xl:gap-x-12 ${className}`.trim()}
    >
      {leftRail && <aside className="min-w-0">{leftRail}</aside>}
      <div className="min-w-0">{children}</div>
      {rightRail && <aside className="hidden xl:block min-w-0">{rightRail}</aside>}
    </div>
  );
}

export interface EditorialIndexRowProps {
  meta: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function EditorialIndexRow({
  meta,
  title,
  subtitle,
  to,
  href,
  onClick,
  className = '',
}: EditorialIndexRowProps) {
  const inner = (
    <div className="grid grid-cols-1 sm:grid-cols-[124px_minmax(0,1fr)] gap-y-1 sm:gap-x-6 items-baseline">
      <div className="font-mono text-[12px] leading-[1.5] text-[#6B706B] tabular-nums">
        {meta}
      </div>
      <div className="min-w-0">
        <div className="text-[17px] font-medium leading-[1.4] tracking-[-0.015em] text-[#0A0A0A] group-hover:underline underline-offset-4 decoration-[#0A0A0A]/45">
          {title}
        </div>
        {subtitle && (
          <div className="mt-1 text-[14px] leading-[1.5] text-[#6B706B]">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );

  const rowCls = `block py-5 border-b border-[#EFEFED] group transition-colors focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${className}`.trim();

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={rowCls}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={onClick} className={rowCls}>
        {inner}
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${rowCls} w-full text-left cursor-pointer`}>
        {inner}
      </button>
    );
  }

  return <div className={rowCls}>{inner}</div>;
}
