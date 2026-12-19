import type { ReactNode } from 'react';

export type BadgeTone =
  | 'neutral'
  | 'dark'
  | 'blue'
  | 'purple'
  | 'stone'
  | 'sage'
  | 'navy'
  | 'status';

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  dotColor?: string;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F3F5F2] text-[#3A3E3A] border border-black/[0.06]',
  dark: 'bg-[#0A0A0A] text-white',
  blue: 'bg-[#146AFF] text-white',
  purple: 'bg-[#8B3DFF] text-white',
  stone: 'bg-[#D6D1C2] text-[#111210] border border-black/[0.08]',
  sage: 'bg-[#9BB698] text-[#0E110E] border border-black/[0.08]',
  navy: 'bg-[#0F1E3F] text-white',
  status: 'bg-[#0A0A0A] text-[#22C55E] border border-white/15',
};

export function Badge({
  children,
  tone = 'neutral',
  dotColor,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.07em] leading-none whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {(dotColor || tone === 'status') && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: dotColor ?? '#22C55E' }}
          className="h-[6px] w-[6px] shrink-0"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
