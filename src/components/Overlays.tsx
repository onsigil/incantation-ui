import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { DropdownTriangle } from './GeometricArrow';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

const DIALOG_SIZE_CLASSES = {
  sm: 'max-w-[420px]',
  md: 'max-w-[480px]',
  lg: 'max-w-[680px]',
} as const;

export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  children,
  className = '',
}: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prevActive = document.activeElement as HTMLElement | null;
    if (!panelRef.current?.contains(document.activeElement)) {
      panelRef.current?.focus();
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      prevActive?.focus();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-[4px] sigil-backdrop-enter"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`relative z-10 w-full ${DIALOG_SIZE_CLASSES[size]} max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white border border-[#0A0A0A] shadow-[6px_6px_0_rgba(10,10,10,0.12)] sigil-menu-enter focus:outline-none ${className}`.trim()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E7E9E6] px-5 py-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-[18px] font-medium tracking-[-0.02em] leading-[1.25] text-[#0A0A0A]"
            >
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-[13.5px] leading-[1.5] text-[#4C514C]">
                {description}
              </p>
            )}
          </div>
          <Tooltip content="Close" shortcut="Esc" placement="bottom" className="shrink-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="h-[28px] w-[28px] shrink-0 border border-[#E7E9E6] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] font-mono text-[13px] flex items-center justify-center transition-colors cursor-pointer"
            >
              &times;
            </button>
          </Tooltip>
        </div>

        <div className="px-5 py-5 text-[14.5px] leading-[1.6] text-[#181A1B]">{children}</div>

        {footer && (
          <div className="border-t border-[#E7E9E6] bg-[#FAFBF9] px-5 py-3.5 flex flex-wrap items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: 'left' | 'right';
  children: ReactNode;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  className = '',
}: DrawerProps) {
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/25 backdrop-blur-[3px] sigil-backdrop-enter"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 flex h-full w-full max-w-[380px] flex-col bg-white border-[#0A0A0A] ${
          side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'
        } ${className}`.trim()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E7E9E6] px-5 py-4">
          <h2
            id={titleId}
            className="text-[16px] font-medium tracking-[-0.015em] text-[#0A0A0A]"
          >
            {title}
          </h2>
          <Tooltip content="Close" shortcut="Esc" placement="bottom" className="shrink-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="h-[28px] w-[28px] shrink-0 border border-[#E7E9E6] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] font-mono text-[13px] flex items-center justify-center transition-colors cursor-pointer"
            >
              &times;
            </button>
          </Tooltip>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 text-[14.5px] leading-[1.6] text-[#181A1B]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: TooltipPlacement;
  shortcut?: string;
  delayMs?: number;
  disabled?: boolean;
  className?: string;
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  shortcut,
  delayMs = 160,
  disabled = false,
  className = '',
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    side: TooltipPlacement;
    arrowOffset: number;
  }>({ top: -9999, left: -9999, side: placement, arrowOffset: 12 });

  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const tipId = useId();

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    setVisible(false);
  }, [clearTimer]);

  const showWithDelay = useCallback(() => {
    if (disabled) return;
    clearTimer();
    if (delayMs <= 0) {
      setVisible(true);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setVisible(true);
    }, delayMs);
  }, [disabled, delayMs, clearTimer]);

  const showImmediate = useCallback(() => {
    if (disabled) return;
    clearTimer();
    setVisible(true);
  }, [disabled, clearTimer]);

  useEffect(() => {
    if (disabled) {
      hide();
    }
  }, [disabled, hide]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  useEffect(() => {
    if (!visible) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    const handleViewport = () => hide();
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleViewport, true);
    window.addEventListener('resize', handleViewport);
    return () => {
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleViewport, true);
      window.removeEventListener('resize', handleViewport);
    };
  }, [visible, hide]);

  useLayoutEffect(() => {
    if (!visible || typeof document === 'undefined') return;
    const trigger = triggerRef.current;
    const tip = tipRef.current;
    if (!trigger || !tip) return;

    const tr = trigger.getBoundingClientRect();
    const tp = tip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 7;
    const pad = 8;

    let side: TooltipPlacement = placement;
    if (side === 'top' && tr.top - gap - tp.height < pad && vh - tr.bottom - gap - tp.height >= pad) {
      side = 'bottom';
    } else if (side === 'bottom' && tr.bottom + gap + tp.height > vh - pad && tr.top - gap - tp.height >= pad) {
      side = 'top';
    } else if (side === 'left' && tr.left - gap - tp.width < pad && vw - tr.right - gap - tp.width >= pad) {
      side = 'right';
    } else if (side === 'right' && tr.right + gap + tp.width > vw - pad && tr.left - gap - tp.width >= pad) {
      side = 'left';
    }

    let top = 0;
    let left = 0;
    let arrowOffset = 12;

    if (side === 'top' || side === 'bottom') {
      top = side === 'top' ? tr.top - gap - tp.height : tr.bottom + gap;
      const desiredLeft = tr.left + tr.width / 2 - tp.width / 2;
      left = Math.max(pad, Math.min(vw - pad - tp.width, desiredLeft));
      arrowOffset = Math.max(8, Math.min(tp.width - 8, tr.left + tr.width / 2 - left));
    } else {
      left = side === 'left' ? tr.left - gap - tp.width : tr.right + gap;
      const desiredTop = tr.top + tr.height / 2 - tp.height / 2;
      top = Math.max(pad, Math.min(vh - pad - tp.height, desiredTop));
      arrowOffset = Math.max(8, Math.min(tp.height - 8, tr.top + tr.height / 2 - top));
    }

    setPos({ top, left, side, arrowOffset });
  }, [visible, placement, content, shortcut]);

  if (disabled) {
    return <>{children}</>;
  }

  const arrow =
    pos.side === 'top' ? (
      <svg
        width="6"
        height="4"
        viewBox="0 0 6 4"
        fill="none"
        aria-hidden="true"
        style={{ left: `${pos.arrowOffset - 3}px`, bottom: '-4px' }}
        className="absolute block"
      >
        <polygon points="0,0 6,0 3,4" fill="#0A0A0A" />
      </svg>
    ) : pos.side === 'bottom' ? (
      <svg
        width="6"
        height="4"
        viewBox="0 0 6 4"
        fill="none"
        aria-hidden="true"
        style={{ left: `${pos.arrowOffset - 3}px`, top: '-4px' }}
        className="absolute block"
      >
        <polygon points="0,4 6,4 3,0" fill="#0A0A0A" />
      </svg>
    ) : pos.side === 'left' ? (
      <svg
        width="4"
        height="6"
        viewBox="0 0 4 6"
        fill="none"
        aria-hidden="true"
        style={{ top: `${pos.arrowOffset - 3}px`, right: '-4px' }}
        className="absolute block"
      >
        <polygon points="0,0 4,3 0,6" fill="#0A0A0A" />
      </svg>
    ) : (
      <svg
        width="4"
        height="6"
        viewBox="0 0 4 6"
        fill="none"
        aria-hidden="true"
        style={{ top: `${pos.arrowOffset - 3}px`, left: '-4px' }}
        className="absolute block"
      >
        <polygon points="4,0 0,3 4,6" fill="#0A0A0A" />
      </svg>
    );

  return (
    <span
      ref={triggerRef}
      className={`inline-flex ${className}`.trim()}
      onMouseEnter={showWithDelay}
      onMouseLeave={hide}
      onPointerDown={hide}
      onFocus={showImmediate}
      onBlur={hide}
      aria-describedby={visible ? tipId : undefined}
    >
      {children}
      {visible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tipRef}
            id={tipId}
            role="tooltip"
            style={{ top: `${pos.top}px`, left: `${pos.left}px` }}
            className="fixed z-[140] pointer-events-none select-none sigil-tooltip-enter"
          >
            <div className="relative max-w-[260px] bg-[#0A0A0A] text-white border border-white/20 shadow-[3px_3px_0_rgba(10,10,10,0.14)] px-2.5 py-1.5 font-mono text-[10.5px] leading-[1.35] tracking-[0.04em] flex items-center">
              <span className="min-w-0 break-words">{content}</span>
              {shortcut && (
                <kbd className="ml-2 px-1 py-0.5 bg-white/15 text-white/90 text-[9.5px] leading-none shrink-0">
                  {shortcut}
                </kbd>
              )}
              {arrow}
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}

export interface DropdownMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuProps {
  label: string;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  className?: string;
}

export function DropdownMenu({
  label,
  items,
  align = 'left',
  className = '',
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([disabled])',
    );
    first?.focus();

    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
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
    } else if (e.key === 'Home') {
      e.preventDefault();
      enabled[0].focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      enabled[enabled.length - 1].focus();
    }
  };

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`.trim()}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="group inline-flex h-[38px] items-center justify-between gap-3 border border-[#DCDEDB] bg-white pl-3.5 pr-4 text-[13px] font-medium text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
      >
        <span>{label}</span>
        <DropdownTriangle open={open} className="group-hover:text-[#0A0A0A]" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={handleKeyDown}
          className={`absolute top-full mt-1.5 z-40 min-w-[210px] max-w-[calc(100vw-2.5rem)] bg-white border border-[#0A0A0A] p-1 shadow-[4px_4px_0_rgba(10,10,10,0.1)] sigil-menu-enter ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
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
                className="w-full px-2.5 py-1.5 flex items-center justify-between gap-3 text-left text-[13px] text-[#181A1B] hover:bg-[#F3F5F2] focus:bg-[#0A0A0A] focus:text-white focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer group"
              >
                <span>{item.label}</span>
                {item.shortcut && (
                  <span className="font-mono text-[10px] tracking-[0.05em] text-[#8C918C] group-focus:text-white/70">
                    {item.shortcut}
                  </span>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
