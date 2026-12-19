import { useState } from 'react';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';
export type AvatarStatus = 'online' | 'busy' | 'idle' | 'offline';

export interface AvatarProps {
  src?: string;
  alt: string;
  initials?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}

const AVATAR_SIZE_CLS: Record<AvatarSize, { box: string; text: string; dot: string }> = {
  xs: { box: 'h-6 w-6', text: 'text-[9.5px]', dot: 'h-[6px] w-[6px]' },
  sm: { box: 'h-8 w-8', text: 'text-[11px]', dot: 'h-[7px] w-[7px]' },
  md: { box: 'h-10 w-10', text: 'text-[12px]', dot: 'h-[8px] w-[8px]' },
  lg: { box: 'h-12 w-12', text: 'text-[13.5px]', dot: 'h-[9px] w-[9px]' },
};

const AVATAR_STATUS_COLOR: Record<AvatarStatus, string> = {
  online: 'bg-[#22C55E]',
  busy: 'bg-[#B42318]',
  idle: 'bg-[#B45309]',
  offline: 'bg-[#8C918C]',
};

function deriveInitials(alt: string, explicit?: string): string {
  if (explicit && explicit.trim()) {
    return explicit.trim().slice(0, 2).toUpperCase();
  }
  const parts = alt
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function Avatar({
  src,
  alt,
  initials,
  size = 'md',
  status,
  className = '',
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const cfg = AVATAR_SIZE_CLS[size];
  const showImage = Boolean(src) && !imgFailed;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center bg-[#F3F5F2] border border-[#DCDEDB] font-mono font-medium tracking-[0.04em] text-[#0A0A0A] select-none ${cfg.box} ${cfg.text} ${className}`.trim()}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-label={alt}>{deriveInitials(alt, initials)}</span>
      )}
      {status && (
        <span
          aria-hidden="true"
          className={`absolute -bottom-[2px] -right-[2px] ${cfg.dot} ${AVATAR_STATUS_COLOR[status]} ring-2 ring-white`}
        />
      )}
    </span>
  );
}

export interface AvatarGroupItem {
  src?: string;
  alt: string;
  initials?: string;
}

export interface AvatarGroupProps {
  items: AvatarGroupItem[];
  max?: number;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export function AvatarGroup({
  items,
  max = 4,
  size = 'sm',
  className = '',
}: AvatarGroupProps) {
  const visible = items.slice(0, Math.max(1, max));
  const overflow = items.length - visible.length;
  const cfg = AVATAR_SIZE_CLS[size];

  return (
    <div className={`inline-flex items-center ${className}`.trim()}>
      {visible.map((item, idx) => (
        <div
          key={`${item.alt}-${idx}`}
          className={idx > 0 ? '-ml-1.5 ring-2 ring-white' : 'ring-2 ring-white'}
        >
          <Avatar src={item.src} alt={item.alt} initials={item.initials} size={size} />
        </div>
      ))}
      {overflow > 0 && (
        <span
          aria-label={`${overflow} more`}
          className={`-ml-1.5 inline-flex shrink-0 items-center justify-center bg-[#0A0A0A] text-white font-mono font-medium ring-2 ring-white ${cfg.box} ${cfg.text}`}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}

export type StatusDotState = 'online' | 'degraded' | 'offline' | 'idle' | 'info';

export interface StatusDotProps {
  status: StatusDotState;
  label?: string;
  pulse?: boolean;
  className?: string;
}

const STATUS_DOT_COLOR: Record<StatusDotState, string> = {
  online: 'bg-[#22C55E]',
  degraded: 'bg-[#B45309]',
  offline: 'bg-[#B42318]',
  idle: 'bg-[#8C918C]',
  info: 'bg-[#146AFF]',
};

export function StatusDot({
  status,
  label,
  pulse = false,
  className = '',
}: StatusDotProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`.trim()}>
      <span className="relative inline-flex h-[7px] w-[7px] shrink-0" aria-hidden="true">
        {pulse && (
          <span
            className={`absolute inset-0 ${STATUS_DOT_COLOR[status]} opacity-50 motion-safe:animate-ping motion-reduce:hidden`}
          />
        )}
        <span className={`relative inline-block h-[7px] w-[7px] ${STATUS_DOT_COLOR[status]}`} />
      </span>
      {label && (
        <span className="font-mono text-[10.5px] uppercase tracking-[0.075em] text-[#3A3E3A]">
          {label}
        </span>
      )}
    </span>
  );
}

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const SPINNER_SIZE: Record<'sm' | 'md' | 'lg', number> = {
  sm: 14,
  md: 18,
  lg: 26,
};

export function Spinner({ size = 'md', label = 'Loading', className = '' }: SpinnerProps) {
  const px = SPINNER_SIZE[size];
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-flex items-center justify-center shrink-0 text-[#0A0A0A] ${className}`.trim()}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className="motion-safe:animate-spin motion-reduce:animate-none"
      >
        <rect x="2" y="2" width="6" height="6" fill="currentColor" opacity="1" />
        <rect x="12" y="2" width="6" height="6" fill="currentColor" opacity="0.65" />
        <rect x="12" y="12" width="6" height="6" fill="currentColor" opacity="0.38" />
        <rect x="2" y="12" width="6" height="6" fill="currentColor" opacity="0.16" />
      </svg>
    </span>
  );
}
