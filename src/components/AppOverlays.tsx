import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Kbd } from './NavigationAndUtility';

/* -------------------------------------------------------------------------- */
/*  CommandPalette                                                            */
/* -------------------------------------------------------------------------- */

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  keywords?: string[];
  shortcut?: string;
  meta?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
  placeholder?: string;
  emptyMessage?: string;
}

export function CommandPalette({
  open,
  onClose,
  items,
  placeholder = 'Type a command or search...',
  emptyMessage = 'No matching commands.',
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.meta?.toLowerCase().includes(q) ?? false) ||
        (item.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false),
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIdx: number }[]>();
    filtered.forEach((item, flatIdx) => {
      const bucket = map.get(item.group) ?? [];
      bucket.push({ item, flatIdx });
      map.set(item.group, bucket);
    });
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    const prev = document.activeElement as HTMLElement | null;
    window.requestAnimationFrame(() => inputRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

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
      if (target) {
        onClose();
        target.onSelect();
      }
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-start justify-center pt-[12vh] px-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-[4px] sigil-backdrop-enter"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-[540px] bg-white border border-[#0A0A0A] shadow-[8px_8px_0_rgba(10,10,10,0.14)] sigil-menu-enter overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 border-b border-[#E7E9E6]">
          <span aria-hidden="true" className="font-mono text-[12px] text-[#6B706B]">
            &gt;_
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-0 h-[48px] bg-transparent text-[16px] sm:text-[14.5px] text-[#0A0A0A] placeholder:text-[#9BA09B] focus:outline-none"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto py-2">
          {grouped.length === 0 ? (
            <div className="px-4 py-8 text-center text-[13.5px] text-[#6B706B]">
              {emptyMessage}
            </div>
          ) : (
            grouped.map(([groupName, entries]) => (
              <div key={groupName} className="mb-2 last:mb-0">
                <div className="px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8C918C]">
                  {groupName}
                </div>
                {entries.map(({ item, flatIdx }) => {
                  const active = flatIdx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(flatIdx)}
                      onClick={() => {
                        onClose();
                        item.onSelect();
                      }}
                      className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left text-[13.5px] cursor-pointer transition-colors ${
                        active ? 'bg-[#0A0A0A] text-white' : 'text-[#181A1B]'
                      }`}
                    >
                      <span className="min-w-0 truncate">{item.label}</span>
                      <span className="flex items-center gap-2 shrink-0">
                        {item.meta && (
                          <span
                            className={`font-mono text-[10.5px] ${
                              active ? 'text-white/65' : 'text-[#8C918C]'
                            }`}
                          >
                            {item.meta}
                          </span>
                        )}
                        {item.shortcut && (
                          <span
                            className={`font-mono text-[10px] px-1.5 py-0.5 border ${
                              active
                                ? 'border-white/30 text-white'
                                : 'border-[#DCDEDB] bg-[#F3F5F2] text-[#0A0A0A]'
                            }`}
                          >
                            {item.shortcut}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/*  Popover                                                                   */
/* -------------------------------------------------------------------------- */

export interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
  placement?: 'bottom' | 'top';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  contentClassName?: string;
}

export function Popover({
  trigger,
  children,
  align = 'left',
  placement = 'bottom',
  open,
  onOpenChange,
  className = '',
  contentClassName = '',
}: PopoverProps) {
  const [internal, setInternal] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const isOpen = open ?? internal;

  const setNext = (next: boolean) => {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setNext(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNext(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  });

  const posCls = `${placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'} ${
    align === 'right' ? 'right-0' : 'left-0'
  }`;

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`.trim()}>
      <div
        onClick={() => setNext(!isOpen)}
        className="inline-flex cursor-pointer"
      >
        {trigger}
      </div>
      {isOpen && (
        <div
          role="dialog"
          className={`absolute z-40 min-w-[240px] max-w-[calc(100vw-2rem)] bg-white border border-[#0A0A0A] p-4 shadow-[4px_4px_0_rgba(10,10,10,0.1)] sigil-menu-enter ${posCls} ${contentClassName}`.trim()}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  HoverCard                                                                 */
/* -------------------------------------------------------------------------- */

export interface HoverCardProps {
  trigger: ReactNode;
  children: ReactNode;
  align?: 'left' | 'right';
  openDelayMs?: number;
  closeDelayMs?: number;
  className?: string;
}

export function HoverCard({
  trigger,
  children,
  align = 'left',
  openDelayMs = 180,
  closeDelayMs = 120,
  className = '',
}: HoverCardProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clear, []);

  const show = () => {
    clear();
    timerRef.current = window.setTimeout(() => setOpen(true), openDelayMs);
  };

  const hide = () => {
    clear();
    timerRef.current = window.setTimeout(() => setOpen(false), closeDelayMs);
  };

  return (
    <span
      className={`relative inline-flex ${className}`.trim()}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {trigger}
      {open && (
        <div
          role="region"
          className={`absolute top-full mt-2 z-40 w-[280px] max-w-[calc(100vw-2rem)] bg-white border border-[#0A0A0A] p-4 shadow-[4px_4px_0_rgba(10,10,10,0.1)] sigil-menu-enter ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {children}
        </div>
      )}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  ContextMenu                                                               */
/* -------------------------------------------------------------------------- */

export interface ContextMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect: () => void;
}

export interface ContextMenuProps {
  items: ContextMenuItem[];
  children: ReactNode;
  className?: string;
}

export function ContextMenu({ items, children, className = '' }: ContextMenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const menuW = 220;
    const x = Math.min(Math.max(12, e.clientX), Math.max(12, window.innerWidth - menuW - 12));
    const y = Math.max(12, e.clientY);
    setCoords({ x, y });
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (!open || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const maxY = Math.max(12, window.innerHeight - rect.height - 12);
    if (rect.top > maxY) {
      setCoords((cur) => ({ ...cur, y: maxY }));
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])');
    first?.focus();

    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const enabled = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
    );
    if (enabled.length === 0) return;
    const idx = enabled.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      enabled[(idx + 1) % enabled.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      enabled[(idx - 1 + enabled.length) % enabled.length].focus();
    }
  };

  return (
    <div onContextMenu={handleContextMenu} className={className}>
      {children}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            onKeyDown={handleKeyDown}
            style={{ left: `${coords.x}px`, top: `${coords.y}px` }}
            className="fixed z-[120] w-[220px] bg-white border border-[#0A0A0A] p-1 shadow-[4px_4px_0_rgba(10,10,10,0.12)] sigil-menu-enter"
          >
            {items.map((item) => (
              <div key={item.id}>
                {item.separatorBefore && <div className="my-1 border-t border-[#ECEEEB]" />}
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className={`w-full px-2.5 py-1.5 flex items-center justify-between gap-3 text-left text-[13px] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none group ${
                    item.tone === 'danger'
                      ? 'text-[#B42318] hover:bg-[#FEF3F2] focus:bg-[#B42318] focus:text-white'
                      : 'text-[#181A1B] hover:bg-[#F3F5F2] focus:bg-[#0A0A0A] focus:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <span className="font-mono text-[10px] text-[#8C918C] group-focus:text-white/70">
                      {item.shortcut}
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  AlertDialog                                                               */
/* -------------------------------------------------------------------------- */

export interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  className?: string;
}

export function AlertDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  className = '',
}: AlertDialogProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/35 backdrop-blur-[3px] sigil-backdrop-enter"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className={`relative z-10 w-full max-w-[440px] bg-white border border-[#0A0A0A] shadow-[6px_6px_0_rgba(10,10,10,0.14)] sigil-menu-enter ${className}`.trim()}
      >
        <div className="p-5">
          <h2 id={titleId} className="text-[18px] font-medium tracking-[-0.02em] text-[#0A0A0A]">
            {title}
          </h2>
          <p id={descId} className="mt-2 text-[14px] leading-[1.55] text-[#4C514C]">
            {description}
          </p>
        </div>

        <div className="px-5 py-3.5 border-t border-[#E7E9E6] bg-[#FAFBF9] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-[36px] px-4 border border-[#DCDEDB] bg-white text-[13px] font-medium text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`h-[36px] px-4 text-[13px] font-medium text-white transition-colors cursor-pointer ${
              tone === 'danger'
                ? 'bg-[#B42318] hover:bg-[#912018]'
                : 'bg-[#0A0A0A] hover:bg-[#2A2D2A]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/*  ToastProvider & useToast                                                  */
/* -------------------------------------------------------------------------- */

export type ToastTone = 'default' | 'info' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

interface ToastRecord extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_ACCENT: Record<ToastTone, string> = {
  default: '#0A0A0A',
  info: '#146AFF',
  success: '#22C55E',
  warning: '#B45309',
  danger: '#B42318',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastRecord[]>([]);
  const seqRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setItems((cur) => cur.filter((entry) => entry.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      seqRef.current += 1;
      const id = `inc-toast-${seqRef.current}`;
      const record: ToastRecord = { ...options, id, tone: options.tone ?? 'default' };
      setItems((cur) => [...cur.slice(-4), record]);
      const duration = options.durationMs ?? 4200;
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== 'undefined' &&
        items.length > 0 &&
        createPortal(
          <div
            aria-live="polite"
            aria-label="Notifications"
            className="fixed bottom-4 right-4 z-[130] flex flex-col gap-2 w-[calc(100vw-2rem)] sm:w-[360px]"
          >
            {items.map((item) => (
              <div
                key={item.id}
                role="status"
                style={{ borderLeftColor: TOAST_ACCENT[item.tone ?? 'default'] }}
                className="bg-white border border-[#0A0A0A] border-l-[3px] p-3.5 shadow-[4px_4px_0_rgba(10,10,10,0.12)] sigil-std-enter flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-[#0A0A0A]">{item.title}</div>
                  {item.description && (
                    <div className="mt-1 text-[12.5px] leading-[1.45] text-[#4C514C]">
                      {item.description}
                    </div>
                  )}
                  {item.actionLabel && item.onAction && (
                    <button
                      type="button"
                      onClick={() => {
                        item.onAction?.();
                        dismiss(item.id);
                      }}
                      className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#0A0A0A] underline underline-offset-4 cursor-pointer"
                    >
                      {item.actionLabel}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(item.id)}
                  className="shrink-0 h-6 w-6 text-[#6B706B] hover:text-[#0A0A0A] font-mono text-[14px] leading-none cursor-pointer"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider>.');
  }
  return ctx;
}
