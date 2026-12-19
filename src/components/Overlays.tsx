import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  children,
  className = '',
}: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevActive = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      prevActive?.focus();
    };
  }, [open, onClose]);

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
        className={`relative z-10 w-full max-w-[480px] bg-white border border-[#0A0A0A] shadow-[6px_6px_0_rgba(10,10,10,0.12)] sigil-menu-enter focus:outline-none ${className}`.trim()}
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
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="h-[28px] w-[28px] shrink-0 border border-[#E7E9E6] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] font-mono text-[13px] flex items-center justify-center transition-colors cursor-pointer"
          >
            &times;
          </button>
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

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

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
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="h-[28px] w-[28px] shrink-0 border border-[#E7E9E6] text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] font-mono text-[13px] flex items-center justify-center transition-colors cursor-pointer"
          >
            &times;
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 text-[14.5px] leading-[1.6] text-[#181A1B]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  placement?: 'top' | 'bottom';
  className?: string;
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  className = '',
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tipId = useId();

  return (
    <span
      className={`relative inline-flex ${className}`.trim()}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? tipId : undefined}
    >
      {children}
      {visible && (
        <span
          id={tipId}
          role="tooltip"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-40 whitespace-nowrap bg-[#0A0A0A] text-white px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.04em] ${
            placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          {content}
        </span>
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
        className="inline-flex h-[36px] items-center gap-2 border border-[#DCDEDB] bg-white px-3.5 text-[13px] font-medium text-[#0A0A0A] hover:border-[#0A0A0A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
      >
        <span>{label}</span>
        <svg
          width="8"
          height="6"
          viewBox="0 0 8 6"
          fill="none"
          aria-hidden="true"
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        >
          <polygon points="0,1 8,1 4,5.5" fill="currentColor" />
        </svg>
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={handleKeyDown}
          className={`absolute top-full mt-1.5 z-40 min-w-[210px] bg-white border border-[#0A0A0A] p-1 shadow-[4px_4px_0_rgba(10,10,10,0.1)] sigil-menu-enter ${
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
