import type { ReactNode } from 'react';

export type AlertTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const ALERT_STYLES: Record<AlertTone, { wrap: string; bar: string; label: string }> = {
  neutral: {
    wrap: 'bg-[#F3F5F2] border-[#DCDEDB] text-[#181A1B]',
    bar: 'bg-[#0A0A0A]',
    label: 'NOTE',
  },
  info: {
    wrap: 'bg-[#EEF4FF] border-[#B9D3FF] text-[#081F4D]',
    bar: 'bg-[#146AFF]',
    label: 'INFO',
  },
  success: {
    wrap: 'bg-[#F0F5EF] border-[#C8DAC6] text-[#1F2B1E]',
    bar: 'bg-[#546E52]',
    label: 'OK',
  },
  warning: {
    wrap: 'bg-[#F8F7F3] border-[#D6D1C2] text-[#2E2B24]',
    bar: 'bg-[#8B8574]',
    label: 'CAUTION',
  },
  danger: {
    wrap: 'bg-[#FDF2F2] border-[#E8C5C5] text-[#4D1212]',
    bar: 'bg-[#B91C1C]',
    label: 'ERROR',
  },
};

export function Alert({
  tone = 'neutral',
  title,
  children,
  onDismiss,
  className = '',
}: AlertProps) {
  const styles = ALERT_STYLES[tone];

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`border flex items-stretch ${styles.wrap} ${className}`.trim()}
    >
      <div aria-hidden="true" className={`w-[3px] shrink-0 ${styles.bar}`} />
      <div className="flex-1 min-w-0 px-4 py-3.5 text-[13.5px] leading-[1.55]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] opacity-75">
              {styles.label}
            </span>
            {title && (
              <div className="mt-0.5 font-medium text-[14px] leading-[1.35]">{title}</div>
            )}
            <div className={title ? 'mt-1' : 'mt-0.5'}>{children}</div>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notice"
              className="shrink-0 font-mono text-[14px] leading-none opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
            >
              &times;
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  tone?: 'ink' | 'blue' | 'purple' | 'sage';
  className?: string;
}

const PROGRESS_TONES = {
  ink: 'bg-[#0A0A0A]',
  blue: 'bg-[#146AFF]',
  purple: 'bg-[#8B3DFF]',
  sage: 'bg-[#546E52]',
} as const;

export function Progress({
  value,
  max = 100,
  label,
  showValue = true,
  tone = 'ink',
  className = '',
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, max > 0 ? (value / max) * 100 : 0));

  return (
    <div className={`w-full ${className}`.trim()}>
      {(label || showValue) && (
        <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#4C514C]">
          <span>{label ?? 'Progress'}</span>
          {showValue && <span className="tabular-nums text-[#0A0A0A]">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label ?? 'Progress'}
        className="h-[6px] w-full bg-[#ECEEEB] overflow-hidden"
      >
        <div
          style={{ width: `${pct}%` }}
          className={`h-full ${PROGRESS_TONES[tone]} transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none`}
        />
      </div>
    </div>
  );
}

export interface MeterProps {
  value: number;
  segments?: number;
  label?: string;
  valueLabel?: string;
  color?: string;
  className?: string;
}

export function Meter({
  value,
  segments = 10,
  label,
  valueLabel,
  color = '#146AFF',
  className = '',
}: MeterProps) {
  const clamped = Math.min(segments, Math.max(0, Math.round(value)));

  return (
    <div className={`w-full ${className}`.trim()}>
      {(label || valueLabel) && (
        <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#4C514C]">
          <span>{label}</span>
          {valueLabel && <span className="tabular-nums text-[#0A0A0A]">{valueLabel}</span>}
        </div>
      )}
      <div
        role="meter"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={segments}
        aria-label={label ?? 'Meter'}
        className="flex items-center gap-1"
      >
        {Array.from({ length: segments }, (_, i) => (
          <span
            key={i}
            style={{ backgroundColor: i < clamped ? color : '#ECEEEB' }}
            className="h-[10px] flex-1 transition-colors duration-200"
          />
        ))}
      </div>
    </div>
  );
}

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`bg-[#ECEEEB] animate-pulse motion-reduce:animate-none ${className}`.trim()}
    />
  );
}

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`border border-[#E7E9E6] bg-[#FAFBF9] px-6 py-10 text-center ${className}`.trim()}
    >
      <div className="mx-auto mb-3 h-[8px] w-[8px] bg-[#0A0A0A]" aria-hidden="true" />
      <h3 className="text-[16px] font-medium tracking-[-0.015em] text-[#0A0A0A]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-[380px] text-[13.5px] leading-[1.55] text-[#6B706B]">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
