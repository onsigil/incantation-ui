import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Badge } from './Badge';
import { RightTriangle } from './GeometricArrow';
import { Tooltip } from './Overlays';

export interface WorkspaceOption {
  id: string;
  name: string;
  role: string;
  kind: 'personal' | 'organization';
  initials: string;
  imageUrl?: string;
  badge?: string;
}

export interface WorkspaceSwitcherProps {
  workspaces: WorkspaceOption[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreateWorkspace?: () => void;
  onManageWorkspace?: () => void;
  collapsed?: boolean;
  loading?: boolean;
  className?: string;
}

function WorkspaceAvatar({
  workspace,
  size = 'sm',
}: {
  workspace: WorkspaceOption;
  size?: 'sm' | 'md';
}) {
  const dim = size === 'md' ? 'h-[30px] w-[30px]' : 'h-[26px] w-[26px]';

  if (workspace.imageUrl) {
    return (
      <img
        src={workspace.imageUrl}
        alt={workspace.name}
        className={`${dim} object-cover border border-[#DCDEDB] shrink-0 block`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dim} shrink-0 font-mono text-[10px] font-medium tracking-[0.04em] inline-flex items-center justify-center ${
        workspace.kind === 'organization'
          ? 'bg-[#F3F5F2] text-[#0A0A0A] border border-[#DCDEDB]'
          : 'bg-[#0A0A0A] text-white'
      }`}
    >
      {workspace.initials}
    </span>
  );
}

function StackedTriangles() {
  return (
    <svg
      width="8"
      height="12"
      viewBox="0 0 8 12"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-[#8C918C]"
    >
      <polygon points="4,0.5 7.5,4.5 0.5,4.5" fill="currentColor" />
      <polygon points="0.5,7.5 7.5,7.5 4,11.5" fill="currentColor" />
    </svg>
  );
}

export function WorkspaceSwitcher({
  workspaces,
  activeId,
  onSelect,
  onCreateWorkspace,
  onManageWorkspace,
  collapsed = false,
  loading = false,
  className = '',
}: WorkspaceSwitcherProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 64,
    left: 12,
    width: 244,
  });

  const active = workspaces.find((item) => item.id === activeId) ?? workspaces[0];

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const menuWidth = Math.max(244, Math.round(rect.width));
    if (collapsed) {
      setCoords({
        top: Math.max(8, Math.min(rect.top, window.innerHeight - 280)),
        left: Math.min(rect.right + 8, window.innerWidth - menuWidth - 8),
        width: menuWidth,
      });
    } else {
      setCoords({
        top: rect.bottom + 6,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8)),
        width: menuWidth,
      });
    }
  }, [collapsed]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleViewportChange = () => setOpen(false);

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updatePosition]);

  if (!active) return null;

  const personalWorkspaces = workspaces.filter((w) => w.kind === 'personal');
  const orgWorkspaces = workspaces.filter((w) => w.kind === 'organization');

  const handleToggle = () => {
    if (!open) updatePosition();
    setOpen((prev) => !prev);
  };

  const handlePick = (id: string) => {
    setOpen(false);
    if (id !== active.id) {
      onSelect(id);
    }
  };

  const popover =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="Switch workspace"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="fixed z-[120] bg-white border border-[#0A0A0A] shadow-[4px_4px_0_rgba(10,10,10,0.08)] sigil-menu-enter"
          >
            <div className="bg-[#FAFBF9] border-b border-[#EFEFED] px-3 py-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#6B706B]">
                Workspaces
              </span>
              {loading && (
                <span className="font-mono text-[9px] uppercase tracking-[0.07em] text-[#8C918C]">
                  Syncing
                </span>
              )}
            </div>

            <div className="py-1 max-h-[260px] overflow-y-auto">
              {personalWorkspaces.map((ws) => {
                const selected = ws.id === active.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => handlePick(ws.id)}
                    className={`w-full px-3 py-2 text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F3F5F2] text-[#0A0A0A]'
                        : 'text-[#181A1B] hover:bg-[#FAFBF9]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-[#0A0A0A] truncate leading-[1.2]">
                        {ws.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#6B706B] truncate">
                        {ws.role}
                      </div>
                    </div>
                    {selected && (
                      <span aria-hidden="true" className="h-[6px] w-[6px] bg-[#0A0A0A] shrink-0" />
                    )}
                  </button>
                );
              })}

              {orgWorkspaces.length > 0 && (
                <>
                  <div className="my-1 border-t border-[#EFEFED]" />
                  <div className="px-3 pt-1.5 pb-1 font-mono text-[9px] uppercase tracking-[0.085em] text-[#8C918C]">
                    Organizations
                  </div>
                  {orgWorkspaces.map((ws) => {
                    const selected = ws.id === active.id;
                    return (
                      <button
                        key={ws.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => handlePick(ws.id)}
                        className={`w-full px-3 py-2 text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#F3F5F2] text-[#0A0A0A]'
                            : 'text-[#181A1B] hover:bg-[#FAFBF9]'
                        }`}
                      >
                        <WorkspaceAvatar workspace={ws} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[13px] font-medium text-[#0A0A0A] truncate leading-[1.2]">
                              {ws.name}
                            </span>
                            {ws.badge && <Badge tone="sage">{ws.badge}</Badge>}
                          </div>
                          <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#6B706B] truncate">
                            {ws.role}
                          </div>
                        </div>
                        {selected && (
                          <span aria-hidden="true" className="h-[6px] w-[6px] bg-[#0A0A0A] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {(onCreateWorkspace || onManageWorkspace) && (
              <div className="py-1 border-t border-[#EFEFED]">
                {onManageWorkspace && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      onManageWorkspace();
                    }}
                    className="w-full px-3 py-2 text-left text-[12.5px] text-[#181A1B] hover:bg-[#F3F5F2] hover:text-[#0A0A0A] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span>Manage workspace</span>
                    <RightTriangle className="text-[#9BA09B]" />
                  </button>
                )}
                {onCreateWorkspace && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      onCreateWorkspace();
                    }}
                    className="w-full px-3 py-2 text-left text-[12.5px] font-medium text-[#0A0A0A] hover:bg-[#F3F5F2] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <span>+ Create workspace</span>
                    <RightTriangle className="text-[#9BA09B]" />
                  </button>
                )}
              </div>
            )}
          </div>,
          document.body,
        )
      : null;

  if (collapsed) {
    return (
      <>
        <Tooltip content={active.name} placement="right" disabled={open}>
          <button
            ref={triggerRef}
            type="button"
            onClick={handleToggle}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label={`Workspace: ${active.name}`}
            className={`flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${className}`.trim()}
          >
            <WorkspaceAvatar workspace={active} size="md" />
          </button>
        </Tooltip>
        {popover}
      </>
    );
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Active workspace: ${active.name}. Switch workspace`}
        className={`w-full ${
          active.kind === 'organization' ? 'px-2' : 'px-2.5'
        } py-1.5 border border-[#DCDEDB] bg-white hover:border-[#0A0A0A] flex items-center gap-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${className}`.trim()}
      >
        {active.kind === 'organization' && <WorkspaceAvatar workspace={active} />}
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-medium text-[#0A0A0A] truncate leading-[1.2]">
            {active.name}
          </div>
          <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-[#6B706B] truncate">
            {active.kind === 'organization' ? active.role : active.role}
          </div>
        </div>
        <StackedTriangles />
      </button>
      {popover}
    </>
  );
}
