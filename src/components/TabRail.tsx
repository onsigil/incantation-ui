import type { KeyboardEvent } from 'react';

export interface TabRailItem<T extends string = string> {
  id: T;
  label: string;
  meta?: string;
  color?: string;
}

export interface TabRailProps<T extends string = string> {
  items: TabRailItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  orientation?: 'vertical' | 'horizontal';
  idPrefix?: string;
  panelId?: string;
  className?: string;
}

export function TabRail<T extends string = string>({
  items,
  activeId,
  onChange,
  ariaLabel,
  orientation = 'vertical',
  idPrefix = 'tab',
  panelId,
  className = '',
}: TabRailProps<T>) {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIndex = (index + 1) % items.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + items.length) % items.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = items[nextIndex];
      onChange(target.id);
      document.getElementById(`${idPrefix}-${target.id}`)?.focus();
    }
  };

  if (orientation === 'horizontal') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        className={`flex flex-wrap items-center gap-1.5 border-b border-[#E7E9E6] pb-px ${className}`.trim()}
      >
        {items.map((item, idx) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              id={`${idPrefix}-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-[13.5px] tracking-[-0.01em] border-b-2 -mb-px transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
                selected
                  ? 'border-[#0A0A0A] text-[#0A0A0A] font-medium'
                  : 'border-transparent text-[#6B706B] hover:text-[#0A0A0A]'
              }`}
            >
              {item.color && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: item.color }}
                  className={`h-[7px] w-[7px] shrink-0 ring-1 ring-inset ring-black/10 transition-opacity ${
                    selected ? 'opacity-100' : 'opacity-45'
                  }`}
                />
              )}
              <span>{item.label}</span>
              {item.meta && (
                <span className="font-mono text-[10.5px] text-[#838983]">{item.meta}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="vertical"
      className={`flex flex-col ${className}`.trim()}
    >
      {items.map((item, idx) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            id={`${idPrefix}-${item.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`group flex items-center justify-between gap-3 py-3 text-left border-b transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
              selected
                ? 'border-[#0A0A0A] text-[#0A0A0A] font-medium'
                : 'border-[#E7E9E6] text-[#8C918C] hover:text-[#181A1B]'
            }`}
          >
            <span className="text-[14.5px] tracking-[-0.015em] flex items-center gap-2.5 min-w-0">
              <span className="truncate">{item.label}</span>
              {item.meta && (
                <span className="font-mono text-[10.5px] text-[#838983] shrink-0">
                  {item.meta}
                </span>
              )}
            </span>

            <span
              aria-hidden="true"
              style={{ backgroundColor: item.color ?? '#0A0A0A' }}
              className={`h-[8px] w-[8px] shrink-0 ring-1 ring-inset ring-black/10 transition-opacity duration-200 ${
                selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-45'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
