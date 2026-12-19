import type { ReactNode } from 'react';

export interface SpecGridItem {
  index: string;
  title: string;
  label?: string;
  description?: ReactNode;
  accentColor?: string;
  footer?: ReactNode;
}

export interface SpecGridProps {
  items: SpecGridItem[];
  columns?: 2 | 3 | 4;
  surface?: 'white' | 'paper' | 'dark';
  className?: string;
}

const COL_CLASSES: Record<2 | 3 | 4, string> = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export function SpecGrid({
  items,
  columns = 3,
  surface = 'white',
  className = '',
}: SpecGridProps) {
  const isDark = surface === 'dark';
  const borderCls = isDark ? 'border-white/12' : 'border-[#E7E9E6]';
  const bgCls =
    surface === 'paper'
      ? 'bg-[#F3F5F2]'
      : surface === 'dark'
        ? 'bg-[#0A0A0A]'
        : 'bg-white';

  return (
    <div
      className={`grid ${COL_CLASSES[columns]} border-t border-l ${borderCls} ${bgCls} ${className}`.trim()}
    >
      {items.map((item) => (
        <div
          key={`${item.index}-${item.title}`}
          className={`border-r border-b ${borderCls} p-6 sm:p-7 flex flex-col justify-between min-h-[168px]`}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <span
                className={`font-mono text-[11px] tracking-[0.06em] ${
                  isDark ? 'text-white/50' : 'text-[#838983]'
                }`}
              >
                {item.index}
              </span>
              {item.accentColor && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: item.accentColor }}
                  className="h-[7px] w-[7px] shrink-0 ring-1 ring-inset ring-black/10"
                />
              )}
            </div>

            <h3
              className={`mt-5 text-[20px] font-normal tracking-[-0.025em] leading-[1.2] ${
                isDark ? 'text-white' : 'text-[#0A0A0A]'
              }`}
            >
              {item.title}
            </h3>

            {item.label && (
              <div
                className={`mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.075em] ${
                  isDark ? 'text-white/55' : 'text-[#6B706B]'
                }`}
              >
                {item.label}
              </div>
            )}

            {item.description && (
              <p
                className={`mt-3 text-[14px] leading-[1.55] ${
                  isDark ? 'text-white/75' : 'text-[#4C514C]'
                }`}
              >
                {item.description}
              </p>
            )}
          </div>

          {item.footer && <div className="mt-5 pt-4 border-t border-current/10">{item.footer}</div>}
        </div>
      ))}
    </div>
  );
}
