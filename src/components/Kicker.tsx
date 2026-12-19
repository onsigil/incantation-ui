import type { ReactNode } from 'react';
import { SigilMark } from './SigilLogo';

export type KickerVariant = 'light' | 'dark' | 'outline' | 'inverted';

export interface KickerProps {
  children: ReactNode;
  variant?: KickerVariant;
  withMark?: boolean;
  bracketed?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<KickerVariant, string> = {
  light: 'bg-[#F3F5F2] text-[#181A1B]',
  dark: 'bg-[#0A0A0A] text-white',
  outline: 'bg-white text-[#181A1B] border border-[#E2E4E0]',
  inverted: 'bg-white text-[#0A0A0A]',
};

export function Kicker({
  children,
  variant = 'light',
  withMark = false,
  bracketed = !withMark,
  fullWidth = false,
  className = '',
}: KickerProps) {
  return (
    <span
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex'
      } items-center gap-2 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] leading-none ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {withMark && <SigilMark className="h-[11px] w-[11px] shrink-0" />}
      <span>{bracketed ? <>[ {children} ]</> : children}</span>
    </span>
  );
}
