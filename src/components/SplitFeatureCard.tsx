import type { ReactNode } from 'react';

export interface SplitFeatureCardProps {
  headerLead: string;
  headerDetail?: string;
  accentColor?: string;
  bodyBg?: string;
  bodyTone?: 'light' | 'dark';
  footer?: ReactNode;
  minHeight?: string;
  className?: string;
  children: ReactNode;
}

export function SplitFeatureCard({
  headerLead,
  headerDetail,
  accentColor = '#0A0A0A',
  bodyBg = '#FFFFFF',
  bodyTone = 'dark',
  footer,
  minHeight = 'min-h-[240px]',
  className = '',
  children,
}: SplitFeatureCardProps) {
  const isLightInk = bodyTone === 'light';

  return (
    <div
      className={`${minHeight} flex flex-col overflow-hidden border border-black/[0.06] ${className}`.trim()}
    >
      <div className="bg-[#F3F5F2] px-6 py-3.5 border-b border-black/[0.06] flex items-center justify-between gap-3">
        <span className="text-[13px] tracking-[-0.01em] truncate">
          <span className="text-[#0A0A0A] font-medium">{headerLead}</span>
          {headerDetail && <span className="text-[#6F746F]">{` â€” ${headerDetail}`}</span>}
        </span>
        <span
          aria-hidden="true"
          style={{ backgroundColor: accentColor }}
          className="h-[7px] w-[7px] shrink-0 ring-1 ring-inset ring-black/10"
        />
      </div>

      <div
        style={{ backgroundColor: bodyBg }}
        className={`flex-1 px-6 py-6 flex flex-col justify-between ${
          isLightInk ? 'text-white' : 'text-[#0E110E]'
        }`}
      >
        <div>{children}</div>

        {footer && (
          <div
            className={`mt-6 pt-4 border-t ${
              isLightInk ? 'border-white/22' : 'border-black/14'
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
