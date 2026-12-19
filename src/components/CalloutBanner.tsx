import type { ReactNode } from 'react';

export type CalloutTone = 'neutral' | 'blue' | 'purple' | 'stone' | 'sage' | 'navy';

export interface CalloutBannerProps {
  label?: string;
  tone?: CalloutTone;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

const ACCENT_BAR: Record<CalloutTone, string> = {
  neutral: '#0A0A0A',
  blue: '#146AFF',
  purple: '#8B3DFF',
  stone: '#8B8574',
  sage: '#546E52',
  navy: '#0F1E3F',
};

const BG_MAP: Record<CalloutTone, string> = {
  neutral: 'bg-[#F3F5F2] text-[#181A1B] border-[#E7E9E6]',
  blue: 'bg-[#EEF4FF] text-[#0A1E45] border-[#C9DCFF]',
  purple: 'bg-[#F4EEFF] text-[#280C57] border-[#DEC9FF]',
  stone: 'bg-[#F5F3EE] text-[#1E1C17] border-[#DFDACC]',
  sage: 'bg-[#F0F4EF] text-[#162216] border-[#CADBC8]',
  navy: 'bg-[#0F1E3F] text-white border-[#1E335E]',
};

export function CalloutBanner({
  label,
  tone = 'neutral',
  action,
  className = '',
  children,
}: CalloutBannerProps) {
  const isDark = tone === 'navy';
  return (
    <div
      style={{ borderLeftColor: ACCENT_BAR[tone] }}
      className={`border border-l-[3px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${BG_MAP[tone]} ${className}`.trim()}
    >
      <div className="min-w-0">
        {label && (
          <div
            className={`font-mono text-[10.5px] uppercase tracking-[0.08em] mb-1.5 ${
              isDark ? 'text-white/65' : 'text-[#4C514C]'
            }`}
          >
            {label}
          </div>
        )}
        <div className="text-[14px] leading-[1.55]">{children}</div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
