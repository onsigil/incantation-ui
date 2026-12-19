import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

/* -------------------------------------------------------------------------- */
/*  Slider (single value or [min, max] range)                                 */
/* -------------------------------------------------------------------------- */

export interface SliderProps {
  value: number | [number, number];
  onChange: (next: number | [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  unit = '',
  disabled = false,
  className = '',
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const activeThumbRef = useRef<0 | 1 | null>(null);
  const isRange = Array.isArray(value);
  const low = isRange ? value[0] : min;
  const high = isRange ? value[1] : value;

  const snap = (raw: number) => {
    const clamped = Math.min(max, Math.max(min, raw));
    const stepped = Math.round((clamped - min) / step) * step + min;
    const decimals = String(step).includes('.') ? String(step).split('.')[1].length : 0;
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(decimals));
  };

  const ratioOf = (v: number) => ((v - min) / (max - min || 1)) * 100;

  const valueFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return min;
    const frac = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return snap(min + frac * (max - min));
  };

  const commit = (thumb: 0 | 1, nextVal: number) => {
    if (!isRange) {
      onChange(nextVal);
      return;
    }
    if (thumb === 0) {
      onChange([Math.min(nextVal, value[1]), value[1]]);
    } else {
      onChange([value[0], Math.max(nextVal, value[0])]);
    }
  };

  const handleTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const targetVal = valueFromClientX(e.clientX);
    let thumb: 0 | 1 = 1;
    if (isRange) {
      const distLow = Math.abs(targetVal - value[0]);
      const distHigh = Math.abs(targetVal - value[1]);
      thumb = distLow <= distHigh ? 0 : 1;
    }
    activeThumbRef.current = thumb;
    e.currentTarget.setPointerCapture(e.pointerId);
    commit(thumb, targetVal);
  };

  const handleTrackPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || activeThumbRef.current === null) return;
    commit(activeThumbRef.current, valueFromClientX(e.clientX));
  };

  const handleTrackPointerUp = () => {
    activeThumbRef.current = null;
  };

  const handleThumbKey = (thumb: 0 | 1) => (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const current = isRange ? value[thumb] : value;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commit(thumb, snap(current + step));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commit(thumb, snap(current - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      commit(thumb, min);
    } else if (e.key === 'End') {
      e.preventDefault();
      commit(thumb, max);
    }
  };

  const leftPct = isRange ? ratioOf(low) : 0;
  const rightPct = ratioOf(high);

  return (
    <div className={`space-y-2.5 ${disabled ? 'opacity-50' : ''} ${className}`.trim()}>
      {(label || true) && (
        <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.07em]">
          <span className="text-[#4C514C]">{label ?? 'Value'}</span>
          <span className="text-[#0A0A0A] tabular-nums">
            {isRange ? `${low}${unit} â€“ ${high}${unit}` : `${high}${unit}`}
          </span>
        </div>
      )}

      <div
        ref={trackRef}
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerUp}
        className={`relative h-[22px] flex items-center touch-none select-none ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        <div className="h-[3px] w-full bg-[#E7E9E6]" />
        <div
          style={{ left: `${leftPct}%`, width: `${Math.max(0, rightPct - leftPct)}%` }}
          className="absolute h-[3px] bg-[#0A0A0A]"
        />

        {isRange && (
          <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={label ? `${label} minimum` : 'Minimum value'}
            aria-valuemin={min}
            aria-valuemax={value[1]}
            aria-valuenow={value[0]}
            aria-disabled={disabled}
            onKeyDown={handleThumbKey(0)}
            style={{ left: `${leftPct}%` }}
            className="absolute -translate-x-1/2 h-[14px] w-[14px] bg-[#0A0A0A] border-2 border-white ring-1 ring-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
          />
        )}

        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={isRange ? (label ? `${label} maximum` : 'Maximum value') : label ?? 'Value'}
          aria-valuemin={isRange ? value[0] : min}
          aria-valuemax={max}
          aria-valuenow={high}
          aria-disabled={disabled}
          onKeyDown={handleThumbKey(1)}
          style={{ left: `${rightPct}%` }}
          className="absolute -translate-x-1/2 h-[14px] w-[14px] bg-[#0A0A0A] border-2 border-white ring-1 ring-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  InputOtp                                                                  */
/* -------------------------------------------------------------------------- */

export interface InputOtpProps {
  length?: number;
  value: string;
  onChange: (next: string) => void;
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}

export function InputOtp({
  length = 6,
  value,
  onChange,
  label = 'Verification code',
  disabled = false,
  invalid = false,
  className = '',
}: InputOtpProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? '');

  const setCharAt = (idx: number, char: string) => {
    const arr = Array.from({ length }, (_, i) => value[i] ?? '');
    arr[idx] = char;
    onChange(arr.join('').slice(0, length));
  };

  const handleChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setCharAt(idx, '');
      return;
    }
    if (clean.length > 1) {
      const merged = (value.slice(0, idx) + clean).slice(0, length);
      onChange(merged);
      const targetIdx = Math.min(length - 1, idx + clean.length);
      refs.current[targetIdx]?.focus();
      return;
    }
    setCharAt(idx, clean);
    if (idx < length - 1) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      e.preventDefault();
      refs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      refs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault();
      refs.current[idx + 1]?.focus();
    }
  };

  return (
    <div className={className} role="group" aria-label={label}>
      <div className="flex items-center gap-2">
        {digits.map((d, idx) => (
          <input
            key={idx}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? 'one-time-code' : 'off'}
            aria-label={`${label} digit ${idx + 1}`}
            disabled={disabled}
            value={d}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onFocus={(e) => e.currentTarget.select()}
            className={`h-[44px] w-[40px] sm:w-[44px] text-center font-mono text-[16px] tabular-nums bg-white border text-[#0A0A0A] focus:outline-none focus:ring-1 disabled:opacity-50 ${
              invalid
                ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]'
                : 'border-[#DCDEDB] focus:border-[#0A0A0A] focus:ring-[#0A0A0A]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  InputGroup                                                                */
/* -------------------------------------------------------------------------- */

export interface InputGroupProps {
  prefix?: ReactNode;
  suffix?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function InputGroup({ prefix, suffix, children, className = '' }: InputGroupProps) {
  return (
    <div
      className={`flex items-stretch w-full border border-[#DCDEDB] bg-white focus-within:border-[#0A0A0A] focus-within:ring-1 focus-within:ring-[#0A0A0A] transition-colors ${className}`.trim()}
    >
      {prefix && (
        <span className="shrink-0 inline-flex items-center px-3 border-r border-[#E7E9E6] bg-[#F3F5F2] font-mono text-[11px] uppercase tracking-[0.05em] text-[#4C514C]">
          {prefix}
        </span>
      )}
      <div className="flex-1 min-w-0 [&_input]:border-0 [&_input]:focus:ring-0">
        {children}
      </div>
      {suffix && (
        <span className="shrink-0 inline-flex items-center px-3 border-l border-[#E7E9E6] bg-[#F3F5F2] font-mono text-[11px] text-[#4C514C]">
          {suffix}
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ToggleGroup & ButtonGroup                                                 */
/* -------------------------------------------------------------------------- */

export interface ToggleOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface ToggleGroupProps {
  type?: 'single' | 'multiple';
  value: string | string[];
  onChange: (next: string | string[]) => void;
  options: ToggleOption[];
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function ToggleGroup({
  type = 'single',
  value,
  onChange,
  options,
  ariaLabel = 'Options',
  size = 'md',
  className = '',
}: ToggleGroupProps) {
  const isPressed = (val: string) =>
    type === 'multiple' ? Array.isArray(value) && value.includes(val) : value === val;

  const handleClick = (val: string) => {
    if (type === 'multiple') {
      const current = Array.isArray(value) ? value : [];
      const next = current.includes(val)
        ? current.filter((v) => v !== val)
        : [...current, val];
      onChange(next);
    } else {
      onChange(val);
    }
  };

  const sizeCls = size === 'sm' ? 'h-[32px] px-2.5 text-[11.5px]' : 'h-[38px] px-3.5 text-[12.5px]';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap border border-[#DCDEDB] bg-white ${className}`.trim()}
    >
      {options.map((opt) => {
        const active = isPressed(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            disabled={opt.disabled}
            onClick={() => handleClick(opt.value)}
            className={`${sizeCls} font-mono uppercase tracking-[0.06em] border-r border-[#DCDEDB] last:border-r-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${
              active
                ? 'bg-[#0A0A0A] text-white'
                : 'bg-white text-[#4C514C] hover:bg-[#F3F5F2] hover:text-[#0A0A0A]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function ButtonGroup({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="group"
      className={`inline-flex items-stretch border border-[#DCDEDB] bg-white divide-x divide-[#DCDEDB] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  TagInput                                                                  */
/* -------------------------------------------------------------------------- */

export interface TagInputProps {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  className?: string;
}

export function TagInput({
  values,
  onChange,
  placeholder = 'Add tag and press Enter',
  maxTags = 12,
  disabled = false,
  className = '',
}: TagInputProps) {
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const clean = raw.trim().replace(/,+$/, '');
    if (!clean || values.includes(clean) || values.length >= maxTags) {
      setDraft('');
      return;
    }
    onChange([...values, clean]);
    setDraft('');
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === 'Backspace' && draft === '' && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  return (
    <div
      className={`min-h-[44px] w-full border border-[#DCDEDB] bg-white px-2.5 py-1.5 flex flex-wrap items-center gap-1.5 focus-within:border-[#0A0A0A] focus-within:ring-1 focus-within:ring-[#0A0A0A] transition-colors ${
        disabled ? 'opacity-50' : ''
      } ${className}`.trim()}
    >
      {values.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1.5 bg-[#F3F5F2] border border-[#DCDEDB] px-2 py-0.5 font-mono text-[11px] text-[#0A0A0A]"
        >
          <span>{tag}</span>
          {!disabled && (
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(values.filter((v) => v !== tag))}
              className="text-[#6B706B] hover:text-[#0A0A0A] cursor-pointer leading-none"
            >
              &times;
            </button>
          )}
        </span>
      ))}
      <input
        type="text"
        disabled={disabled || values.length >= maxTags}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (draft.trim()) addTag(draft);
        }}
        placeholder={values.length >= maxTags ? 'Max tags reached' : placeholder}
        className="flex-1 min-w-[120px] bg-transparent border-0 p-1 text-[16px] sm:text-[14px] text-[#0A0A0A] placeholder:text-[#9BA09B] focus:outline-none"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  FileDropzone                                                              */
/* -------------------------------------------------------------------------- */

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  type?: string;
}

export interface FileDropzoneProps {
  files: UploadedFileItem[];
  onAddFiles: (files: File[]) => void;
  onRemoveFile?: (id: string) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeBytes?: number;
  hint?: string;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileDropzone({
  files,
  onAddFiles,
  onRemoveFile,
  accept,
  multiple = true,
  maxSizeBytes = 25 * 1024 * 1024,
  hint = 'Drop files here or click to browse',
  className = '',
}: FileDropzoneProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ingest = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const list = Array.from(incoming);
    const oversized = list.find((f) => f.size > maxSizeBytes);
    if (oversized) {
      setError(`${oversized.name} exceeds ${formatBytes(maxSizeBytes)}.`);
      return;
    }
    setError(null);
    onAddFiles(list);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    ingest(e.dataTransfer.files);
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    ingest(e.target.files);
    e.target.value = '';
  };

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`block border border-dashed px-5 py-7 text-center transition-colors cursor-pointer ${
          dragging
            ? 'border-[#0A0A0A] bg-[#F3F5F2]'
            : 'border-[#C8CCC6] bg-[#FAFBF9] hover:border-[#0A0A0A]'
        }`}
      >
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInput}
          className="sr-only"
        />
        <div className="font-mono text-[11px] uppercase tracking-[0.075em] text-[#0A0A0A]">
          {dragging ? 'Release to attach' : hint}
        </div>
        <div className="mt-1.5 text-[12.5px] text-[#6B706B]">
          Max {formatBytes(maxSizeBytes)} per file{accept ? ` Â· ${accept}` : ''}
        </div>
      </label>

      {error && (
        <p role="alert" className="text-[12.5px] text-[#B42318]">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="border border-[#E7E9E6] divide-y divide-[#EFEFED] bg-white m-0 p-0 list-none">
          {files.map((file) => (
            <li
              key={file.id}
              className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13px]"
            >
              <div className="min-w-0">
                <div className="font-mono text-[12px] text-[#0A0A0A] truncate">{file.name}</div>
                <div className="font-mono text-[10.5px] text-[#6B706B] tabular-nums">
                  {formatBytes(file.size)}
                  {file.type ? ` Â· ${file.type}` : ''}
                </div>
              </div>
              {onRemoveFile && (
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => onRemoveFile(file.id)}
                  className="shrink-0 h-7 w-7 border border-[#E7E9E6] text-[#6B706B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] font-mono text-[12px] flex items-center justify-center cursor-pointer"
                >
                  &times;
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
