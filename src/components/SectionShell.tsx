import type { ReactNode } from 'react';

export type ShellSurface = 'white' | 'paper' | 'black' | 'navy';
export type ShellSpacing = 'none' | 'sm' | 'md' | 'lg';

export interface SectionShellProps {
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  surface?: ShellSurface;
  spacing?: ShellSpacing;
  borderTop?: boolean;
  borderBottom?: boolean;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}

const SURFACE_CLASSES: Record<ShellSurface, string> = {
  white: 'bg-white text-[#0A0A0A]',
  paper: 'bg-[#F3F5F2] text-[#0A0A0A]',
  black: 'bg-black text-white',
  navy: 'bg-[#0F1E3F] text-white',
};

const SPACING_CLASSES: Record<ShellSpacing, string> = {
  none: 'py-0',
  sm: 'py-10 sm:py-14',
  md: 'py-14 sm:py-20 lg:py-24',
  lg: 'py-16 sm:py-24 lg:py-28',
};

export function SectionShell({
  id,
  ariaLabel,
  ariaLabelledBy,
  surface = 'white',
  spacing = 'md',
  borderTop = false,
  borderBottom = false,
  className = '',
  innerClassName = '',
  children,
}: SectionShellProps) {
  const isDark = surface === 'black' || surface === 'navy';
  const borderColor = isDark ? 'border-white/12' : 'border-[#E7E9E6]';

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={`${SURFACE_CLASSES[surface]} ${borderTop ? `border-t ${borderColor}` : ''} ${
        borderBottom ? `border-b ${borderColor}` : ''
      } ${className}`.trim()}
    >
      <div
        className={`max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 ${SPACING_CLASSES[spacing]} ${innerClassName}`.trim()}
      >
        {children}
      </div>
    </section>
  );
}
