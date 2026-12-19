import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { DropdownTriangle } from './GeometricArrow';

export interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function Field({
  id,
  label,
  required = false,
  hint,
  error,
  className = '',
  children,
}: FieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <label
        htmlFor={id}
        className="font-mono text-[11px] uppercase tracking-[0.07em] text-[#3A3E3A] flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-[#146AFF]">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[12.5px] text-[#B42318] leading-[1.4]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12px] text-[#6B706B] leading-[1.4]">{hint}</p>
      ) : null}
    </div>
  );
}

const CONTROL_BASE =
  'w-full bg-white border border-[#DCDEDB] px-3.5 text-[16px] sm:text-[14.5px] text-[#0A0A0A] placeholder:text-[#9BA09B] focus:outline-none focus:border-[#0A0A0A] focus:ring-1 focus:ring-[#0A0A0A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

export function Input({
  className = '',
  invalid = false,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={`${CONTROL_BASE} h-[44px] ${
        invalid ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]' : ''
      } ${className}`.trim()}
      {...rest}
    />
  );
}

export function Textarea({
  className = '',
  invalid = false,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={`${CONTROL_BASE} py-3 min-h-[124px] resize-y leading-[1.55] ${
        invalid ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]' : ''
      } ${className}`.trim()}
      {...rest}
    />
  );
}

export function Select({
  className = '',
  invalid = false,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <div className="group relative w-full">
      <select
        aria-invalid={invalid || undefined}
        className={`${CONTROL_BASE} h-[44px] appearance-none pr-10 cursor-pointer ${
          invalid ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]' : ''
        } ${className}`.trim()}
        {...rest}
      >
        {children}
      </select>
      <DropdownTriangle className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B706B] group-hover:text-[#0A0A0A] group-focus-within:text-[#0A0A0A]" />
    </div>
  );
}

export interface TopicOption<T extends string = string> {
  id: T;
  label: string;
}

export function TopicPills<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel = 'Select topic',
  className = '',
}: {
  options: TopicOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`flex flex-wrap gap-2 ${className}`.trim()}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={`px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
              active
                ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                : 'bg-white text-[#3A3E3A] border-[#DCDEDB] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function FormNotice({
  tone = 'success',
  title,
  children,
  className = '',
}: {
  tone?: 'success' | 'info';
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const accent = tone === 'success' ? '#546E52' : '#146AFF';
  const bg = tone === 'success' ? 'bg-[#F0F4EF] border-[#C5D8C3]' : 'bg-[#EEF4FF] border-[#C4DAFF]';
  return (
    <div
      role="status"
      style={{ borderLeftColor: accent }}
      className={`border border-l-[3px] p-5 ${bg} ${className}`.trim()}
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#0A0A0A] font-medium">
        {title}
      </div>
      <div className="mt-2 text-[14px] leading-[1.55] text-[#2A2E2A]">{children}</div>
    </div>
  );
}
