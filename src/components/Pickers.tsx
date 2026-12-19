import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { DropdownTriangle, LeftTriangle, RightTriangle } from './GeometricArrow';

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
  disabled?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Combobox                                                                  */
/* -------------------------------------------------------------------------- */

export interface ComboboxProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Select option',
  searchPlaceholder = 'Filter options...',
  emptyMessage = 'No matching options.',
  disabled = false,
  className = '',
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.meta?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    setActiveIdx(0);
    inputRef.current?.focus();

    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIdx];
      if (target && !target.disabled) {
        onChange(target.value);
        setOpen(false);
        setQuery('');
      }
    }
  };

  return (
    <div ref={rootRef} className={`relative w-full ${className}`.trim()}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setQuery('');
          setOpen((v) => !v);
        }}
        className="group w-full h-[44px] bg-white border border-[#DCDEDB] pl-3.5 pr-10 text-left flex items-center justify-between gap-2 text-[14.5px] hover:border-[#0A0A0A] focus-visible:outline-none focus-visible:border-[#0A0A0A] focus-visible:ring-1 focus-visible:ring-[#0A0A0A] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer relative"
      >
        <span className={`truncate ${selected ? 'text-[#0A0A0A]' : 'text-[#8C918C]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <DropdownTriangle
          open={open}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B706B] group-hover:text-[#0A0A0A]"
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 z-40 bg-white border border-[#0A0A0A] shadow-[4px_4px_0_rgba(10,10,10,0.1)] sigil-menu-enter">
          <div className="p-2 border-b border-[#EFEFED]">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={searchPlaceholder}
              className="w-full h-[36px] px-2.5 bg-[#F3F5F2] border border-[#E7E9E6] text-[16px] sm:text-[13.5px] text-[#0A0A0A] placeholder:text-[#9BA09B] focus:outline-none focus:border-[#0A0A0A]"
            />
          </div>
          <ul role="listbox" className="max-h-[220px] overflow-y-auto p-1 m-0 list-none">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-[13px] text-[#6B706B]">{emptyMessage}</li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === activeIdx;
                return (
                  <li key={opt.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      disabled={opt.disabled}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`w-full px-2.5 py-2 flex items-center justify-between gap-3 text-left text-[13.5px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isHighlighted ? 'bg-[#F3F5F2] text-[#0A0A0A]' : 'text-[#181A1B]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`h-[12px] w-[12px] shrink-0 border flex items-center justify-center ${
                            isSelected
                              ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white'
                              : 'border-[#C8CCC6]'
                          }`}
                        >
                          {isSelected && <span className="h-[4px] w-[4px] bg-white" />}
                        </span>
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {opt.meta && (
                        <span className="font-mono text-[10.5px] text-[#6B706B] shrink-0">
                          {opt.meta}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  MultiSelect                                                               */
/* -------------------------------------------------------------------------- */

export interface MultiSelectProps {
  options: SelectOption[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  maxVisibleTags?: number;
  disabled?: boolean;
  className?: string;
}

export function MultiSelect({
  options,
  values,
  onChange,
  placeholder = 'Select one or more',
  searchPlaceholder = 'Filter options...',
  maxVisibleTags = 2,
  disabled = false,
  className = '',
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.meta?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const toggleVal = (val: string) => {
    onChange(values.includes(val) ? values.filter((v) => v !== val) : [...values, val]);
  };

  const selectedOptions = values
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is SelectOption => Boolean(o));
  const shownTags = selectedOptions.slice(0, maxVisibleTags);
  const overflowCount = selectedOptions.length - shownTags.length;

  return (
    <div ref={rootRef} className={`relative w-full ${className}`.trim()}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-disabled={disabled}
        onClick={() => {
          if (!disabled) setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        className={`group relative min-h-[44px] w-full bg-white border border-[#DCDEDB] pl-2.5 pr-10 py-1.5 flex flex-wrap items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:border-[#0A0A0A] focus-visible:ring-1 focus-visible:ring-[#0A0A0A] ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#0A0A0A]'
        }`}
      >
        {selectedOptions.length === 0 ? (
          <span className="px-1 text-[14.5px] text-[#8C918C]">{placeholder}</span>
        ) : (
          <>
            {shownTags.map((opt) => (
              <span
                key={opt.value}
                className="inline-flex items-center gap-1 bg-[#F3F5F2] border border-[#DCDEDB] px-2 py-0.5 font-mono text-[11px] text-[#0A0A0A]"
              >
                <span className="truncate max-w-[140px]">{opt.label}</span>
                <button
                  type="button"
                  aria-label={`Remove ${opt.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleVal(opt.value);
                  }}
                  className="text-[#6B706B] hover:text-[#0A0A0A] cursor-pointer leading-none"
                >
                  &times;
                </button>
              </span>
            ))}
            {overflowCount > 0 && (
              <span className="font-mono text-[10.5px] text-[#6B706B] px-1 tabular-nums">
                +{overflowCount}
              </span>
            )}
          </>
        )}

        <DropdownTriangle
          open={open}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B706B] group-hover:text-[#0A0A0A]"
        />
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1 z-40 bg-white border border-[#0A0A0A] shadow-[4px_4px_0_rgba(10,10,10,0.1)] sigil-menu-enter">
          <div className="p-2 border-b border-[#EFEFED] flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="flex-1 min-w-0 h-[36px] px-2.5 bg-[#F3F5F2] border border-[#E7E9E6] text-[16px] sm:text-[13.5px] text-[#0A0A0A] placeholder:text-[#9BA09B] focus:outline-none focus:border-[#0A0A0A]"
            />
            {values.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-[#6B706B] hover:text-[#0A0A0A] px-1.5 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <ul role="listbox" aria-multiselectable="true" className="max-h-[220px] overflow-y-auto p-1 m-0 list-none">
            {filtered.map((opt) => {
              const checked = values.includes(opt.value);
              return (
                <li key={opt.value} role="option" aria-selected={checked}>
                  <button
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => toggleVal(opt.value)}
                    className="w-full px-2.5 py-2 flex items-center justify-between gap-3 text-left text-[13.5px] text-[#181A1B] hover:bg-[#F3F5F2] cursor-pointer disabled:opacity-40"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-[14px] w-[14px] shrink-0 border flex items-center justify-center ${
                          checked ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white' : 'border-[#B9BDB7]'
                        }`}
                      >
                        {checked && (
                          <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                            <path d="M1.8 5.2L4 7.4L8.3 2.6" stroke="currentColor" strokeWidth="1.6" />
                          </svg>
                        )}
                      </span>
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {opt.meta && (
                      <span className="font-mono text-[10.5px] text-[#6B706B] shrink-0">
                        {opt.meta}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Calendar                                                                  */
/* -------------------------------------------------------------------------- */

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export interface CalendarProps {
  mode?: 'single' | 'range';
  selected?: Date | null;
  range?: DateRange;
  onSelectDate?: (date: Date) => void;
  onSelectRange?: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function stripTime(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function sameDay(a: Date | null | undefined, b: Date): boolean {
  if (!a) return false;
  return stripTime(a) === stripTime(b);
}

function formatDateIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function Calendar({
  mode = 'single',
  selected,
  range,
  onSelectDate,
  onSelectRange,
  minDate,
  maxDate,
  className = '',
}: CalendarProps) {
  const anchor = selected ?? range?.from ?? new Date();
  const [viewYear, setViewYear] = useState(anchor.getFullYear());
  const [viewMonth, setViewMonth] = useState(anchor.getMonth());
  const today = new Date();

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(viewYear, viewMonth, day));

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (day: Date) => {
    if (mode === 'single') {
      onSelectDate?.(day);
      return;
    }
    const from = range?.from ?? null;
    const to = range?.to ?? null;
    if (!from || (from && to)) {
      onSelectRange?.({ from: day, to: null });
    } else if (stripTime(day) < stripTime(from)) {
      onSelectRange?.({ from: day, to: from });
    } else {
      onSelectRange?.({ from, to: day });
    }
  };

  return (
    <div className={`w-full max-w-[296px] bg-white border border-[#E7E9E6] p-3.5 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEFED]">
        <button
          type="button"
          aria-label="Previous month"
          onClick={prevMonth}
          className="h-7 w-7 border border-[#E7E9E6] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
        >
          <LeftTriangle />
        </button>
        <span className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-[#0A0A0A]">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={nextMonth}
          className="h-7 w-7 border border-[#E7E9E6] flex items-center justify-center text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
        >
          <RightTriangle />
        </button>
      </div>

      <div className="mt-2.5 grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#8C918C]">
            {wd}
          </div>
        ))}
        {cells.map((day, idx) => {
          if (!day) return <div key={`blank-${idx}`} className="h-9" />;
          const ts = stripTime(day);
          const isDisabled =
            (minDate ? ts < stripTime(minDate) : false) ||
            (maxDate ? ts > stripTime(maxDate) : false);
          const isSingleSelected = mode === 'single' && sameDay(selected, day);
          const isRangeStart = mode === 'range' && sameDay(range?.from, day);
          const isRangeEnd = mode === 'range' && sameDay(range?.to, day);
          const isEdge = isSingleSelected || isRangeStart || isRangeEnd;
          const inRange =
            mode === 'range' &&
            range?.from &&
            range?.to &&
            ts > stripTime(range.from) &&
            ts < stripTime(range.to);
          const isToday = sameDay(today, day);

          return (
            <button
              key={ts}
              type="button"
              disabled={isDisabled}
              aria-pressed={isEdge}
              aria-label={formatDateIso(day)}
              onClick={() => handleDayClick(day)}
              className={`relative h-9 font-mono text-[12px] tabular-nums transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${
                isEdge
                  ? 'bg-[#0A0A0A] text-white'
                  : inRange
                    ? 'bg-[#EEF4FF] text-[#0A0A0A]'
                    : 'text-[#181A1B] hover:bg-[#F3F5F2]'
              }`}
            >
              {day.getDate()}
              {isToday && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 left-1/2 -translate-x-1/2 h-[3px] w-[3px] ${
                    isEdge ? 'bg-white' : 'bg-[#146AFF]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DatePicker                                                                */
/* -------------------------------------------------------------------------- */

export interface DatePreset {
  label: string;
  getValue: () => Date | DateRange;
}

export interface DatePickerProps {
  mode?: 'single' | 'range';
  value?: Date | null;
  range?: DateRange;
  onChangeDate?: (date: Date | null) => void;
  onChangeRange?: (range: DateRange) => void;
  placeholder?: string;
  presets?: DatePreset[];
  className?: string;
}

export function DatePicker({
  mode = 'single',
  value,
  range,
  onChangeDate,
  onChangeRange,
  placeholder,
  presets,
  className = '',
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const displayLabel =
    mode === 'range'
      ? range?.from
        ? range.to
          ? `${formatDateIso(range.from)} â†’ ${formatDateIso(range.to)}`
          : `${formatDateIso(range.from)} â†’ ...`
        : (placeholder ?? 'Select date range')
      : value
        ? formatDateIso(value)
        : (placeholder ?? 'Select date');

  const hasValue = mode === 'range' ? Boolean(range?.from) : Boolean(value);

  return (
    <div ref={rootRef} className={`relative inline-block w-full max-w-[320px] ${className}`.trim()}>
      <div className="flex items-stretch">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="group relative flex-1 h-[44px] bg-white border border-[#DCDEDB] pl-3.5 pr-10 text-left flex items-center hover:border-[#0A0A0A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:border-[#0A0A0A] focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
        >
          <span
            className={`font-mono text-[12.5px] tabular-nums truncate ${
              hasValue ? 'text-[#0A0A0A]' : 'text-[#8C918C]'
            }`}
          >
            {displayLabel}
          </span>
          <DropdownTriangle
            open={open}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B706B] group-hover:text-[#0A0A0A]"
          />
        </button>
        {hasValue && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => {
              if (mode === 'range') onChangeRange?.({ from: null, to: null });
              else onChangeDate?.(null);
            }}
            className="w-[38px] shrink-0 border border-l-0 border-[#DCDEDB] bg-white text-[#6B706B] hover:text-[#0A0A0A] hover:bg-[#F3F5F2] cursor-pointer"
          >
            &times;
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-40 bg-white border border-[#0A0A0A] shadow-[4px_4px_0_rgba(10,10,10,0.1)] max-w-[calc(100vw-2.5rem)] sigil-menu-enter flex flex-col sm:flex-row">
          {presets && presets.length > 0 && (
            <div className="border-b sm:border-b-0 sm:border-r border-[#EFEFED] p-2 flex sm:flex-col gap-1 overflow-x-auto">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    const next = preset.getValue();
                    if (mode === 'range' && !(next instanceof Date)) {
                      onChangeRange?.(next);
                      setOpen(false);
                    } else if (mode === 'single' && next instanceof Date) {
                      onChangeDate?.(next);
                      setOpen(false);
                    }
                  }}
                  className="shrink-0 px-2.5 py-1.5 text-left font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#4C514C] hover:bg-[#F3F5F2] hover:text-[#0A0A0A] whitespace-nowrap cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <Calendar
            mode={mode}
            selected={value}
            range={range}
            className="border-0"
            onSelectDate={(date) => {
              onChangeDate?.(date);
              setOpen(false);
            }}
            onSelectRange={(nextRange) => {
              onChangeRange?.(nextRange);
              if (nextRange.from && nextRange.to) setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
