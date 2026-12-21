import type { ReactNode } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from './AppLayout';
import { Badge, type BadgeTone } from './Badge';
import { Button } from './Button';
import { Input } from './FormControls';

export const PLATFORM_FEE_RATE = 0.05;

export interface DepositBreakdown {
  depositCents: number;
  feeCents: number;
  totalCents: number;
  feeRate: number;
}

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUsd(cents: number): string {
  const safe = Number.isFinite(cents) ? cents : 0;
  return USD_FORMATTER.format(safe / 100);
}

export function computeDepositBreakdown(
  depositCents: number,
  feeRate: number = PLATFORM_FEE_RATE,
): DepositBreakdown {
  const cleanDeposit = Math.max(0, Math.round(depositCents));
  const feeCents = Math.round(cleanDeposit * feeRate);
  return {
    depositCents: cleanDeposit,
    feeCents,
    totalCents: cleanDeposit + feeCents,
    feeRate,
  };
}

export interface CreditBalanceCardProps {
  balanceCents: number;
  workspaceName: string;
  badge?: string;
  badgeTone?: BadgeTone;
  feeRate?: number;
  lastDepositLabel?: string;
  onAddCredits?: () => void;
  addCreditsLabel?: string;
  footer?: ReactNode;
  className?: string;
}

export function CreditBalanceCard({
  balanceCents,
  workspaceName,
  badge,
  badgeTone = 'neutral',
  lastDepositLabel,
  onAddCredits,
  addCreditsLabel = 'Add credits',
  footer,
  className = '',
}: CreditBalanceCardProps) {
  return (
    <Card className={`flex flex-col ${className}`.trim()}>
      <CardHeader className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6B706B]">
            CREDIT BALANCE
          </div>
          <div className="mt-1 text-[13.5px] text-[#4C514C] truncate">{workspaceName}</div>
        </div>
        {badge && <Badge tone={badgeTone}>{badge}</Badge>}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col justify-between gap-5">
        <div>
          <div className="text-[36px] sm:text-[42px] font-normal tracking-[-0.03em] leading-[1.02] text-[#0A0A0A] tabular-nums">
            {formatUsd(balanceCents)}
          </div>
          <p className="mt-2.5 text-[13.5px] leading-[1.5] text-[#4C514C]">
            Prepaid inference balance available across API keys scoped to this workspace.
          </p>
        </div>

        <div className="border-t border-[#EFEFED] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            {lastDepositLabel && (
              <div className="font-mono text-[10.5px] text-[#8C918C]">{lastDepositLabel}</div>
            )}
          </div>

          {onAddCredits && (
            <Button variant="primary" size="sm" onClick={onAddCredits} className="shrink-0">
              {addCreditsLabel}
            </Button>
          )}
        </div>
      </CardContent>

      {footer && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
}

export interface DepositAmountSelectorProps {
  presetsCents?: readonly number[];
  valueCents: number;
  onChange: (cents: number) => void;
  minCents?: number;
  maxCents?: number;
  error?: string;
  inputId?: string;
  className?: string;
}

const DEFAULT_PRESETS_CENTS = [1000, 2500, 5000, 10000, 25000] as const;

export function DepositAmountSelector({
  presetsCents = DEFAULT_PRESETS_CENTS,
  valueCents,
  onChange,
  minCents = 500,
  maxCents = 500000,
  error,
  inputId = 'deposit-amount-input',
  className = '',
}: DepositAmountSelectorProps) {
  const displayDollars =
    valueCents > 0 ? (valueCents % 100 === 0 ? String(valueCents / 100) : (valueCents / 100).toFixed(2)) : '';

  const handleCustomChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    if (!cleaned) {
      onChange(0);
      return;
    }
    const parsed = Number.parseFloat(cleaned);
    if (Number.isNaN(parsed)) {
      onChange(0);
      return;
    }
    onChange(Math.round(parsed * 100));
  };

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <div className="font-mono text-[10.5px] uppercase tracking-[0.075em] text-[#6B706B]">
        Deposit amount (USD)
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2" role="group" aria-label="Preset deposit amounts">
        {presetsCents.map((cents) => {
          const active = valueCents === cents;
          return (
            <button
              key={cents}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(cents)}
              className={`h-[38px] border font-mono text-[12px] tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
                active
                  ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                  : 'border-[#DCDEDB] bg-white text-[#181A1B] hover:border-[#0A0A0A]'
              }`}
            >
              {formatUsd(cents).replace(/\.00$/, '')}
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block font-mono text-[10px] uppercase tracking-[0.075em] text-[#6B706B]"
        >
          Custom amount
        </label>
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="absolute left-3.5 font-mono text-[13px] text-[#6B706B] pointer-events-none"
          >
            $
          </span>
          <Input
            id={inputId}
            type="text"
            inputMode="decimal"
            value={displayDollars}
            onChange={(e) => handleCustomChange(e.target.value)}
            placeholder="25"
            invalid={Boolean(error)}
            className="pl-7 font-mono tabular-nums"
          />
        </div>
        {error ? (
          <p role="alert" className="text-[12.5px] text-[#B42318]">
            {error}
          </p>
        ) : (
          <p className="font-mono text-[10.5px] text-[#6B706B]">
            Min {formatUsd(minCents)} &middot; Max {formatUsd(maxCents)}
          </p>
        )}
      </div>
    </div>
  );
}

export interface FeeBreakdownProps {
  depositCents: number;
  feeRate?: number;
  depositLabel?: string;
  className?: string;
}

export function FeeBreakdown({
  depositCents,
  feeRate = PLATFORM_FEE_RATE,
  depositLabel = 'Credit deposit',
  className = '',
}: FeeBreakdownProps) {
  const { feeCents, totalCents } = computeDepositBreakdown(depositCents, feeRate);
  const feePct = Math.round(feeRate * 100);

  return (
    <div
      className={`border border-[#E7E9E6] bg-[#FAFBF9] divide-y divide-[#EFEFED] ${className}`.trim()}
    >
      <div className="px-4 py-2.5 flex items-center justify-between gap-4 text-[13px]">
        <span className="text-[#4C514C]">{depositLabel}</span>
        <span className="font-mono text-[12.5px] text-[#0A0A0A] tabular-nums">
          {formatUsd(depositCents)}
        </span>
      </div>
      <div className="px-4 py-2.5 flex items-center justify-between gap-4 text-[13px]">
        <span className="text-[#4C514C]">Platform fee ({feePct}%)</span>
        <span className="font-mono text-[12.5px] text-[#0A0A0A] tabular-nums">
          {formatUsd(feeCents)}
        </span>
      </div>
      <div className="px-4 py-3 flex items-center justify-between gap-4 bg-white">
        <span className="text-[13.5px] font-medium text-[#0A0A0A]">Total due</span>
        <span className="font-mono text-[14px] font-medium text-[#0A0A0A] tabular-nums">
          {formatUsd(totalCents)}
        </span>
      </div>
    </div>
  );
}
