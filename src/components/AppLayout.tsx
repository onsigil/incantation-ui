import {
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Link } from '../lib/LinkProvider';
import { DropdownTriangle } from './GeometricArrow';

/* -------------------------------------------------------------------------- */
/*  Card primitives                                                           */
/* -------------------------------------------------------------------------- */

export interface CardProps {
  variant?: 'framed' | 'paper' | 'flat';
  className?: string;
  children: ReactNode;
}

export function Card({ variant = 'framed', className = '', children }: CardProps) {
  const variantCls =
    variant === 'paper'
      ? 'bg-[#F3F5F2] border border-[#E7E9E6]'
      : variant === 'flat'
        ? 'bg-white border-0'
        : 'bg-white border border-[#E7E9E6]';
  return <div className={`${variantCls} min-w-0 ${className}`.trim()}>{children}</div>;
}

export function CardHeader({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`px-4 sm:px-5 py-4 border-b border-[#EFEFED] ${className}`.trim()}>
      {children}
    </div>
  );
}

export function CardContent({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`p-4 sm:p-5 ${className}`.trim()}>{children}</div>;
}

export function CardFooter({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`px-4 sm:px-5 py-3 border-t border-[#EFEFED] bg-[#FAFBF9] flex flex-wrap items-center justify-between gap-3 ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tabs                                                                      */
/* -------------------------------------------------------------------------- */

export interface TabsItem {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  items: TabsItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: 'underline' | 'boxed';
  ariaLabel?: string;
  className?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'underline',
  ariaLabel = 'Tabs',
  className = '',
}: TabsProps) {
  const uid = useId();
  const [internal, setInternal] = useState<string>(defaultValue ?? items[0]?.id ?? '');
  const activeId = value ?? internal;
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  const selectTab = (id: string) => {
    if (value === undefined) setInternal(id);
    onChange?.(id);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const enabled = items
      .map((item, i) => ({ item, i }))
      .filter((entry) => !entry.item.disabled);
    if (enabled.length === 0) return;
    const pos = enabled.findIndex((entry) => entry.i === idx);
    if (pos === -1) return;

    let next: (typeof enabled)[number] | null = null;
    if (e.key === 'ArrowRight') next = enabled[(pos + 1) % enabled.length];
    else if (e.key === 'ArrowLeft') next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (e.key === 'Home') next = enabled[0];
    else if (e.key === 'End') next = enabled[enabled.length - 1];

    if (next) {
      e.preventDefault();
      selectTab(next.item.id);
      document.getElementById(`${uid}-tab-${next.item.id}`)?.focus();
    }
  };

  const listCls =
    variant === 'boxed'
      ? 'flex overflow-x-auto border border-[#DCDEDB] bg-[#F3F5F2] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
      : 'flex overflow-x-auto border-b border-[#E7E9E6] gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

  return (
    <div className={className}>
      <div role="tablist" aria-label={ariaLabel} className={listCls}>
        {items.map((item, idx) => {
          const selected = item.id === activeItem?.id;
          const btnCls =
            variant === 'boxed'
              ? `shrink-0 px-3.5 py-2 text-[13px] font-medium whitespace-nowrap border-r border-[#DCDEDB] last:border-r-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  selected
                    ? 'bg-[#0A0A0A] text-white'
                    : 'bg-transparent text-[#4C514C] hover:text-[#0A0A0A]'
                }`
              : `shrink-0 px-3 py-2.5 text-[13.5px] whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  selected
                    ? 'border-[#0A0A0A] text-[#0A0A0A] font-medium'
                    : 'border-transparent text-[#6B706B] hover:text-[#0A0A0A]'
                }`;
          return (
            <button
              key={item.id}
              id={`${uid}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${btnCls}`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono text-[10px] tabular-nums px-1.5 py-0.5 ${
                    selected && variant === 'boxed'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#E7E9E6] text-[#3A3E3A]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          id={`${uid}-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${activeItem.id}`}
          className="pt-4"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Collapsible                                                               */
/* -------------------------------------------------------------------------- */

export interface CollapsibleProps {
  title: ReactNode;
  summary?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}

export function Collapsible({
  title,
  summary,
  defaultOpen = false,
  open,
  onOpenChange,
  children,
  className = '',
}: CollapsibleProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const panelId = useId();
  const isOpen = open ?? internal;

  const toggle = () => {
    const next = !isOpen;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };

  return (
    <div className={`border border-[#E7E9E6] bg-white ${className}`.trim()}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        className="w-full px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-[#FAFBF9] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2"
      >
        <div className="min-w-0">
          <div className="text-[14px] font-medium text-[#0A0A0A]">{title}</div>
          {summary && <div className="mt-0.5 text-[12.5px] text-[#6B706B]">{summary}</div>}
        </div>
        <DropdownTriangle open={isOpen} className="text-[#6B706B]" />
      </button>
      {isOpen && (
        <div id={panelId} className="px-4 py-4 border-t border-[#EFEFED] text-[14px] leading-[1.6] text-[#181A1B]">
          {children}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ScrollArea                                                                */
/* -------------------------------------------------------------------------- */

export interface ScrollAreaProps {
  maxHeight?: string | number;
  orientation?: 'vertical' | 'horizontal' | 'both';
  children: ReactNode;
  className?: string;
}

export function ScrollArea({
  maxHeight = 240,
  orientation = 'vertical',
  children,
  className = '',
}: ScrollAreaProps) {
  const overflowCls =
    orientation === 'horizontal'
      ? 'overflow-x-auto overflow-y-hidden'
      : orientation === 'both'
        ? 'overflow-auto'
        : 'overflow-y-auto overflow-x-hidden';

  return (
    <div
      style={{ maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }}
      className={`${overflowCls} [scrollbar-width:thin] [scrollbar-color:#C8CCC6_transparent] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ResizableSplit                                                            */
/* -------------------------------------------------------------------------- */

export interface ResizableSplitProps {
  left: ReactNode;
  right: ReactNode;
  defaultRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  height?: number;
  className?: string;
}

export function ResizableSplit({
  left,
  right,
  defaultRatio = 0.48,
  minRatio = 0.25,
  maxRatio = 0.75,
  height = 240,
  className = '',
}: ResizableSplitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(defaultRatio);
  const draggingRef = useRef(false);

  const clampRatio = (r: number) => Math.min(maxRatio, Math.max(minRatio, r));

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    setRatio(clampRatio((clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setRatio((r) => clampRatio(r - 0.04));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setRatio((r) => clampRatio(r + 0.04));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setRatio(minRatio);
    } else if (e.key === 'End') {
      e.preventDefault();
      setRatio(maxRatio);
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ minHeight: `${height}px` }}
      className={`border border-[#E7E9E6] bg-white flex flex-col sm:flex-row overflow-hidden ${className}`.trim()}
    >
      <div
        style={{ flexBasis: `${(ratio * 100).toFixed(2)}%` }}
        className="min-w-0 sm:shrink-0 sm:grow-0 p-4 border-b sm:border-b-0 border-[#E7E9E6] overflow-auto"
      >
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panes"
        aria-valuenow={Math.round(ratio * 100)}
        aria-valuemin={Math.round(minRatio * 100)}
        aria-valuemax={Math.round(maxRatio * 100)}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => setRatio(defaultRatio)}
        onKeyDown={handleKeyDown}
        className="hidden sm:flex w-[9px] shrink-0 items-center justify-center border-x border-[#E7E9E6] bg-[#FAFBF9] hover:bg-[#ECEEEB] cursor-col-resize select-none focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2"
      >
        <span className="flex flex-col gap-[3px]" aria-hidden="true">
          <span className="h-[3px] w-[3px] bg-[#9BA09B]" />
          <span className="h-[3px] w-[3px] bg-[#9BA09B]" />
          <span className="h-[3px] w-[3px] bg-[#9BA09B]" />
        </span>
      </div>

      <div className="min-w-0 flex-1 p-4 overflow-auto">{right}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sidebar & AppShell                                                        */
/* -------------------------------------------------------------------------- */

export interface SidebarItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  active?: boolean;
  onClick?: () => void;
  to?: string;
}

export interface SidebarGroup {
  label?: string;
  items: SidebarItem[];
}

export interface SidebarProps {
  header?: ReactNode;
  groups: SidebarGroup[];
  footer?: ReactNode;
  collapsed?: boolean;
  className?: string;
}

export function Sidebar({
  header,
  groups,
  footer,
  collapsed = false,
  className = '',
}: SidebarProps) {
  return (
    <aside
      className={`h-full flex flex-col bg-[#FAFBF9] border-r border-[#E7E9E6] transition-[width] duration-200 ${
        collapsed ? 'w-[56px]' : 'w-[232px]'
      } ${className}`.trim()}
    >
      {header && (
        <div
          className={`h-[52px] shrink-0 border-b border-[#E7E9E6] flex items-center ${
            collapsed ? 'justify-center px-2' : 'px-4'
          }`}
        >
          {header}
        </div>
      )}

      <nav className="flex-1 overflow-y-auto py-3 space-y-5">
        {groups.map((group, gIdx) => (
          <div key={group.label ?? gIdx}>
            {!collapsed && group.label && (
              <div className="px-4 mb-1.5 font-mono text-[9.5px] uppercase tracking-[0.085em] text-[#8C918C]">
                {group.label}
              </div>
            )}
            <ul className="space-y-0.5 m-0 p-0 list-none">
              {group.items.map((item) => {
                const itemCls = `relative w-full flex items-center ${
                  collapsed ? 'justify-center px-2' : 'justify-between px-4'
                } py-2 text-[13.5px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${
                  item.active
                    ? 'bg-white text-[#0A0A0A] font-medium'
                    : 'text-[#4C514C] hover:bg-[#F3F5F2] hover:text-[#0A0A0A]'
                }`;
                const inner = (
                  <>
                    {item.active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2px] bg-[#0A0A0A]"
                      />
                    )}
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      {item.icon && <span className="shrink-0 flex items-center">{item.icon}</span>}
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {!collapsed && item.badge !== undefined && (
                      <span className="font-mono text-[10px] tabular-nums text-[#6B706B] bg-[#EFEFED] px-1.5 py-0.5 shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </>
                );

                return (
                  <li key={item.id}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        onClick={item.onClick}
                        title={collapsed ? item.label : undefined}
                        aria-current={item.active ? 'page' : undefined}
                        className={itemCls}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={item.onClick}
                        title={collapsed ? item.label : undefined}
                        aria-current={item.active ? 'page' : undefined}
                        className={itemCls}
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {footer && (
        <div
          className={`shrink-0 border-t border-[#E7E9E6] py-3 ${
            collapsed ? 'px-2 flex justify-center' : 'px-4'
          }`}
        >
          {footer}
        </div>
      )}
    </aside>
  );
}

export interface AppShellProps {
  sidebar: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  children: ReactNode;
  embedded?: boolean;
  collapsible?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

export function AppShell({
  sidebar,
  headerLeft,
  headerRight,
  children,
  embedded = false,
  collapsible = false,
  onToggleCollapse,
  className = '',
}: AppShellProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  return (
    <div
      className={`relative flex bg-white border border-[#E7E9E6] overflow-hidden ${
        embedded ? 'min-h-[480px]' : 'min-h-screen'
      } ${className}`.trim()}
    >
      {/* Desktop sidebar */}
      <div className="hidden md:block shrink-0">{sidebar}</div>

      {/* Mobile slide-over sidebar */}
      {mobileDrawerOpen && (
        <div className="md:hidden absolute inset-0 z-40 flex">
          <div
            aria-hidden="true"
            onClick={() => setMobileDrawerOpen(false)}
            className="absolute inset-0 bg-black/25"
          />
          <div className="relative z-10 h-full bg-[#FAFBF9] shadow-[8px_0_24px_rgba(0,0,0,0.12)]">
            {sidebar}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-[52px] shrink-0 px-4 border-b border-[#E7E9E6] bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileDrawerOpen((v) => !v)}
              className="md:hidden h-8 w-8 border border-[#E7E9E6] flex items-center justify-center text-[#0A0A0A] cursor-pointer shrink-0"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 3.5H12M2 7H12M2 10.5H12" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>

            {collapsible && onToggleCollapse && (
              <button
                type="button"
                aria-label="Collapse sidebar"
                onClick={onToggleCollapse}
                className="hidden md:inline-flex h-8 w-8 border border-[#E7E9E6] items-center justify-center text-[#4C514C] hover:border-[#0A0A0A] hover:text-[#0A0A0A] transition-colors cursor-pointer shrink-0"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <rect x="1.5" y="2" width="11" height="10" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="5" y1="2" x2="5" y2="12" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </button>
            )}

            <div className="min-w-0">{headerLeft}</div>
          </div>

          {headerRight && (
            <div className="flex items-center gap-2 shrink-0">{headerRight}</div>
          )}
        </header>

        <div className="flex-1 min-w-0 p-4 sm:p-5 bg-white overflow-auto">{children}</div>
      </div>
    </div>
  );
}
