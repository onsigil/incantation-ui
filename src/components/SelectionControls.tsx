import { useId } from 'react';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = '',
}: SwitchProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const descId = description ? `${controlId}-desc` : undefined;

  return (
    <div className={`flex items-start justify-between gap-4 ${className}`.trim()}>
      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              htmlFor={controlId}
              className={`block text-[14px] font-medium leading-[1.35] ${
                disabled ? 'text-[#8C918C] cursor-not-allowed' : 'text-[#0A0A0A] cursor-pointer'
              }`}
            >
              {label}
            </label>
          )}
          {description && (
            <p id={descId} className="mt-1 text-[13px] leading-[1.5] text-[#6B706B]">
              {description}
            </p>
          )}
        </div>
      )}

      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={descId}
        disabled={disabled}
        onClick={() => {
          if (!disabled) onChange(!checked);
        }}
        className={`relative inline-flex h-[22px] w-[40px] shrink-0 items-center border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
          checked
            ? 'bg-[#0A0A0A] border-[#0A0A0A]'
            : 'bg-[#F3F5F2] border-[#C8CCC6] hover:border-[#0A0A0A]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`block h-[14px] w-[14px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            checked ? 'translate-x-[21px] bg-white' : 'translate-x-[3px] bg-[#0A0A0A]'
          }`}
        />
      </button>
    </div>
  );
}

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = '',
}: CheckboxProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const descId = description ? `${controlId}-desc` : undefined;

  return (
    <label
      htmlFor={controlId}
      className={`flex items-start gap-3 ${
        disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'
      } ${className}`.trim()}
    >
      <span className="relative mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center">
        <input
          id={controlId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-describedby={descId}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`h-[16px] w-[16px] border flex items-center justify-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-black peer-focus-visible:outline-offset-2 ${
            checked
              ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white'
              : 'bg-white border-[#B9BDB7] hover:border-[#0A0A0A]'
          }`}
        >
          {checked && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path
                d="M1.8 5.2L4 7.4L8.3 2.6"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
          )}
        </span>
      </span>

      <span className="min-w-0">
        <span className="block text-[14px] leading-[1.35] text-[#0A0A0A]">{label}</span>
        {description && (
          <span id={descId} className="mt-0.5 block text-[13px] leading-[1.45] text-[#6B706B]">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export interface RadioOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  name?: string;
  label?: string;
  value: T;
  onChange: (value: T) => void;
  options: RadioOption<T>[];
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

export function RadioGroup<T extends string = string>({
  name,
  label,
  value,
  onChange,
  options,
  orientation = 'vertical',
  className = '',
}: RadioGroupProps<T>) {
  const autoName = useId();
  const groupName = name ?? autoName;

  return (
    <fieldset className={`border-0 p-0 m-0 ${className}`.trim()}>
      {label && (
        <legend className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.075em] text-[#4C514C]">
          {label}
        </legend>
      )}
      <div
        role="radiogroup"
        className={
          orientation === 'horizontal'
            ? 'flex flex-wrap gap-x-6 gap-y-3'
            : 'flex flex-col gap-3'
        }
      >
        {options.map((opt) => {
          const selected = opt.value === value;
          const optId = `${groupName}-${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={optId}
              className={`flex items-start gap-2.5 ${
                opt.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              }`}
            >
              <span className="relative mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center">
                <input
                  id={optId}
                  type="radio"
                  name={groupName}
                  value={opt.value}
                  checked={selected}
                  disabled={opt.disabled}
                  onChange={() => onChange(opt.value)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`h-[16px] w-[16px] border flex items-center justify-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-black peer-focus-visible:outline-offset-2 ${
                    selected ? 'border-[#0A0A0A] bg-white' : 'border-[#B9BDB7] bg-white'
                  }`}
                >
                  {selected && <span className="h-[8px] w-[8px] bg-[#0A0A0A]" />}
                </span>
              </span>

              <span className="min-w-0">
                <span className="block text-[14px] leading-[1.35] text-[#0A0A0A]">
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="mt-0.5 block text-[13px] leading-[1.45] text-[#6B706B]">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
