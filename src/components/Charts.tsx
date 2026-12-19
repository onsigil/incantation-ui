import { useMemo, useState, type ReactNode } from 'react';
import { CHART_SERIES_COLORS } from '../tokens';

export interface ChartLegendItem {
  label: string;
  color: string;
  value?: string;
}

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  legend?: ChartLegendItem[];
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  badge,
  legend,
  actions,
  footer,
  children,
  className = '',
}: ChartCardProps) {
  return (
    <section
      className={`bg-white border border-[#E7E9E6] flex flex-col min-w-0 ${className}`.trim()}
    >
      <header className="px-4 sm:px-5 py-4 border-b border-[#EFEFED] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          {badge && (
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6B706B]">
              {badge}
            </div>
          )}
          <h3 className="text-[16px] font-medium tracking-[-0.015em] leading-[1.25] text-[#0A0A0A]">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-1 text-[13px] leading-[1.45] text-[#6B706B]">{subtitle}</p>
          )}
        </div>
        {actions && <div className="shrink-0 flex flex-wrap items-center gap-2">{actions}</div>}
      </header>

      {legend && legend.length > 0 && (
        <div className="px-4 sm:px-5 pt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2">
          {legend.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#4C514C]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: item.color }}
                className="h-[7px] w-[7px] shrink-0"
              />
              <span>{item.label}</span>
              {item.value && (
                <span className="text-[#0A0A0A] tabular-nums">{item.value}</span>
              )}
            </span>
          ))}
        </div>
      )}

      <div className="p-4 sm:p-5 flex-1 min-w-0">{children}</div>

      {footer && (
        <footer className="px-4 sm:px-5 py-3 border-t border-[#EFEFED] bg-[#FAFBF9] font-mono text-[10.5px] text-[#6B706B]">
          {footer}
        </footer>
      )}
    </section>
  );
}

export interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  showArea?: boolean;
  className?: string;
}

export function Sparkline({
  data,
  width = 96,
  height = 28,
  color = CHART_SERIES_COLORS[0],
  showArea = true,
  className = '',
}: SparklineProps) {
  if (data.length < 2) return null;
  const pad = 2.5;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = (width - pad * 2) / (data.length - 1);

  const coords = data.map((v, idx) => {
    const x = pad + idx * stepX;
    const y = height - pad - ((v - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });

  const linePoints = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const last = coords[coords.length - 1];
  const areaPath = `M ${coords[0][0].toFixed(1)} ${(height - pad).toFixed(1)} L ${coords
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' L ')} L ${last[0].toFixed(1)} ${(height - pad).toFixed(1)} Z`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      className={`block shrink-0 ${className}`.trim()}
    >
      {showArea && <path d={areaPath} fill={color} fillOpacity="0.12" />}
      <polyline
        points={linePoints}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="miter"
        strokeLinecap="square"
      />
      <rect x={last[0] - 2} y={last[1] - 2} width="4" height="4" fill={color} />
    </svg>
  );
}

export interface MetricCardProps {
  label: string;
  value: ReactNode;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  detail?: string;
  sparkline?: number[];
  sparklineColor?: string;
  className?: string;
}

const DELTA_CLS: Record<'positive' | 'negative' | 'neutral', string> = {
  positive: 'bg-[#F0F4EF] text-[#355233] border-[#C8DAC6]',
  negative: 'bg-[#FEF3F2] text-[#B42318] border-[#F4C7C3]',
  neutral: 'bg-[#F3F5F2] text-[#4C514C] border-[#E7E9E6]',
};

export function MetricCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  detail,
  sparkline,
  sparklineColor = CHART_SERIES_COLORS[0],
  className = '',
}: MetricCardProps) {
  return (
    <div
      className={`bg-white border border-[#E7E9E6] p-4 flex flex-col justify-between min-w-0 ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.075em] text-[#6B706B]">
          {label}
        </span>
        {delta && (
          <span
            className={`px-1.5 py-0.5 border font-mono text-[10px] tracking-[0.04em] tabular-nums shrink-0 ${DELTA_CLS[deltaTone]}`}
          >
            {delta}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="text-[26px] sm:text-[28px] font-normal tracking-[-0.03em] leading-[1.05] text-[#0A0A0A] tabular-nums">
          {value}
        </div>
        {sparkline && sparkline.length >= 2 && (
          <Sparkline data={sparkline} width={76} height={26} color={sparklineColor} />
        )}
      </div>

      {detail && <div className="mt-2.5 text-[12.5px] leading-[1.4] text-[#6B706B]">{detail}</div>}
    </div>
  );
}

export interface ChartDataPoint {
  label: string;
  [key: string]: string | number;
}

export interface ChartSeries {
  key: string;
  label: string;
  color?: string;
  strokeDasharray?: string;
}

export interface TimeSeriesChartProps {
  data: ChartDataPoint[];
  series: ChartSeries[];
  height?: number;
  yUnit?: string;
  showGrid?: boolean;
  className?: string;
}

function niceMax(value: number): number {
  if (value <= 0) return 10;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  const frac = value / exp;
  if (frac <= 1) return exp;
  if (frac <= 2) return 2 * exp;
  if (frac <= 5) return 5 * exp;
  return 10 * exp;
}

function formatTick(value: number): string {
  if (Math.abs(value) >= 1000) {
    return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function BaseSeriesChart({
  data,
  series,
  height = 240,
  yUnit = '',
  showGrid = true,
  filled,
  className = '',
}: TimeSeriesChartProps & { filled: boolean }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const vbW = 640;
  const vbH = height;
  const padL = 46;
  const padR = 16;
  const padT = 14;
  const padB = 30;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;

  const { maxVal, ticks } = useMemo(() => {
    let highest = 0;
    for (const row of data) {
      for (const s of series) {
        const v = Number(row[s.key] ?? 0);
        if (v > highest) highest = v;
      }
    }
    const ceiling = niceMax(highest * 1.08);
    return {
      maxVal: ceiling,
      ticks: [0, ceiling * 0.25, ceiling * 0.5, ceiling * 0.75, ceiling],
    };
  }, [data, series]);

  if (data.length === 0 || series.length === 0) return null;

  const xAt = (idx: number) =>
    data.length <= 1 ? padL + plotW / 2 : padL + (idx / (data.length - 1)) * plotW;
  const yAt = (val: number) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

  const labelStep = data.length > 8 ? Math.ceil(data.length / 6) : 1;
  const activeDatum = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className={`w-full ${className}`.trim()}>
      <div className="min-h-[26px] mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#4C514C]">
        {activeDatum ? (
          <>
            <span className="text-[#0A0A0A] font-medium uppercase tracking-[0.06em]">
              {activeDatum.label}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {series.map((s, sIdx) => {
                const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                return (
                  <span key={s.key} className="inline-flex items-center gap-1.5 tabular-nums">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: color }}
                      className="h-[6px] w-[6px] shrink-0"
                    />
                    <span className="text-[#6B706B]">{s.label}:</span>
                    <span className="text-[#0A0A0A]">
                      {formatTick(Number(activeDatum[s.key] ?? 0))}
                      {yUnit}
                    </span>
                  </span>
                );
              })}
            </div>
          </>
        ) : (
          <span className="text-[#8C918C] text-[10.5px] uppercase tracking-[0.06em]">
            Hover or tap points to inspect values
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`${filled ? 'Area' : 'Line'} chart showing ${series
          .map((s) => s.label)
          .join(', ')}`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {ticks.map((tick) => {
          const y = yAt(tick);
          return (
            <g key={tick}>
              {showGrid && (
                <line
                  x1={padL}
                  y1={y}
                  x2={vbW - padR}
                  y2={y}
                  stroke={tick === 0 ? '#DCDEDB' : '#E7E9E6'}
                  strokeWidth="1"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
              )}
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fill="#6B706B"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {formatTick(tick)}
                {yUnit}
              </text>
            </g>
          );
        })}

        {series.map((s, sIdx) => {
          const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
          const pts = data.map((row, idx) => [xAt(idx), yAt(Number(row[s.key] ?? 0))] as const);
          const linePath = pts
            .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
            .join(' ');
          const areaPath = `${linePath} L ${pts[pts.length - 1][0].toFixed(1)} ${(
            padT + plotH
          ).toFixed(1)} L ${pts[0][0].toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

          return (
            <g key={s.key}>
              {filled && <path d={areaPath} fill={color} fillOpacity="0.11" />}
              <path
                d={linePath}
                fill="none"
                stroke={color}
                strokeWidth="1.8"
                strokeDasharray={s.strokeDasharray}
                strokeLinejoin="miter"
              />
            </g>
          );
        })}

        {hoverIdx !== null && (
          <g>
            <line
              x1={xAt(hoverIdx)}
              y1={padT}
              x2={xAt(hoverIdx)}
              y2={padT + plotH}
              stroke="#0A0A0A"
              strokeWidth="1"
              strokeOpacity="0.35"
              strokeDasharray="2 2"
            />
            {series.map((s, sIdx) => {
              const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
              const cx = xAt(hoverIdx);
              const cy = yAt(Number(data[hoverIdx][s.key] ?? 0));
              return (
                <rect
                  key={s.key}
                  x={cx - 3.5}
                  y={cy - 3.5}
                  width="7"
                  height="7"
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              );
            })}
          </g>
        )}

        {data.map((row, idx) => {
          const x = xAt(idx);
          const showLabel = idx % labelStep === 0 || idx === data.length - 1;
          const colW = data.length <= 1 ? plotW : plotW / (data.length - 1);
          return (
            <g key={`${row.label}-${idx}`}>
              {showLabel && (
                <text
                  x={x}
                  y={vbH - 8}
                  textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
                  fill={hoverIdx === idx ? '#0A0A0A' : '#6B706B'}
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                >
                  {row.label}
                </text>
              )}
              <rect
                x={Math.max(padL, x - colW / 2)}
                y={padT}
                width={colW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
                onClick={() => setHoverIdx(idx)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function AreaChart(props: TimeSeriesChartProps) {
  return <BaseSeriesChart {...props} filled />;
}

export function LineChart(props: TimeSeriesChartProps) {
  return <BaseSeriesChart {...props} filled={false} />;
}

export interface BarChartProps {
  data: ChartDataPoint[];
  series: ChartSeries[];
  height?: number;
  orientation?: 'vertical' | 'horizontal';
  stacked?: boolean;
  yUnit?: string;
  className?: string;
}

export function BarChart({
  data,
  series,
  height = 240,
  orientation = 'vertical',
  stacked = false,
  yUnit = '',
  className = '',
}: BarChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const maxVal = useMemo(() => {
    let highest = 0;
    for (const row of data) {
      if (stacked) {
        const sum = series.reduce((acc, s) => acc + Math.max(0, Number(row[s.key] ?? 0)), 0);
        if (sum > highest) highest = sum;
      } else {
        for (const s of series) {
          const v = Math.max(0, Number(row[s.key] ?? 0));
          if (v > highest) highest = v;
        }
      }
    }
    return niceMax(highest * 1.05);
  }, [data, series, stacked]);

  if (data.length === 0 || series.length === 0) return null;

  const activeDatum = hoverIdx !== null ? data[hoverIdx] : null;

  if (orientation === 'horizontal') {
    return (
      <div className={`space-y-3 ${className}`.trim()}>
        {data.map((row, idx) => {
          const rowSum = series.reduce((acc, s) => acc + Math.max(0, Number(row[s.key] ?? 0)), 0);
          return (
            <div
              key={`${row.label}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="space-y-1.5"
            >
              <div className="flex items-center justify-between gap-3 text-[12.5px]">
                <span className="text-[#0A0A0A] truncate">{row.label}</span>
                <span className="font-mono text-[11.5px] text-[#4C514C] tabular-nums shrink-0">
                  {formatTick(rowSum)}
                  {yUnit}
                </span>
              </div>
              {stacked ? (
                <div className="flex h-[18px] w-full bg-[#F3F5F2] border border-[#E7E9E6]">
                  {series.map((s, sIdx) => {
                    const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                    const v = Math.max(0, Number(row[s.key] ?? 0));
                    const pct = (v / maxVal) * 100;
                    return (
                      <div
                        key={s.key}
                        style={{ width: `${pct}%`, backgroundColor: color }}
                        title={`${s.label}: ${formatTick(v)}${yUnit}`}
                        className="h-full transition-opacity duration-150"
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-1">
                  {series.map((s, sIdx) => {
                    const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                    const v = Math.max(0, Number(row[s.key] ?? 0));
                    const pct = (v / maxVal) * 100;
                    return (
                      <div key={s.key} className="h-[10px] w-full bg-[#F3F5F2]">
                        <div
                          style={{ width: `${pct}%`, backgroundColor: color }}
                          title={`${s.label}: ${formatTick(v)}${yUnit}`}
                          className="h-full"
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  const vbW = 640;
  const vbH = height;
  const padL = 46;
  const padR = 16;
  const padT = 14;
  const padB = 30;
  const plotW = vbW - padL - padR;
  const plotH = vbH - padT - padB;
  const ticks = [0, maxVal * 0.25, maxVal * 0.5, maxVal * 0.75, maxVal];
  const groupW = plotW / data.length;
  const barGap = 3;
  const innerW = Math.max(8, groupW * 0.66);

  return (
    <div className={`w-full ${className}`.trim()}>
      <div className="min-h-[26px] mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#4C514C]">
        {activeDatum ? (
          <>
            <span className="text-[#0A0A0A] font-medium uppercase tracking-[0.06em]">
              {activeDatum.label}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {series.map((s, sIdx) => {
                const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                return (
                  <span key={s.key} className="inline-flex items-center gap-1.5 tabular-nums">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: color }}
                      className="h-[6px] w-[6px] shrink-0"
                    />
                    <span className="text-[#6B706B]">{s.label}:</span>
                    <span className="text-[#0A0A0A]">
                      {formatTick(Number(activeDatum[s.key] ?? 0))}
                      {yUnit}
                    </span>
                  </span>
                );
              })}
            </div>
          </>
        ) : (
          <span className="text-[#8C918C] text-[10.5px] uppercase tracking-[0.06em]">
            Hover or tap bars to inspect values
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Bar chart showing ${series.map((s) => s.label).join(', ')}`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {ticks.map((tick) => {
          const y = padT + plotH - (tick / maxVal) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={vbW - padR}
                y2={y}
                stroke={tick === 0 ? '#DCDEDB' : '#E7E9E6'}
                strokeWidth="1"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fill="#6B706B"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {formatTick(tick)}
                {yUnit}
              </text>
            </g>
          );
        })}

        {data.map((row, idx) => {
          const gx = padL + idx * groupW;
          const startX = gx + (groupW - innerW) / 2;
          const isDimmed = hoverIdx !== null && hoverIdx !== idx;
          let stackCursor = padT + plotH;

          return (
            <g
              key={`${row.label}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
            >
              <rect
                x={gx}
                y={padT}
                width={groupW}
                height={plotH}
                fill={hoverIdx === idx ? '#F3F5F2' : 'transparent'}
                fillOpacity={0.7}
              />

              {stacked
                ? series.map((s, sIdx) => {
                    const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                    const v = Math.max(0, Number(row[s.key] ?? 0));
                    const barH = (v / maxVal) * plotH;
                    stackCursor -= barH;
                    return (
                      <rect
                        key={s.key}
                        x={startX}
                        y={stackCursor}
                        width={innerW}
                        height={Math.max(0, barH)}
                        fill={color}
                        opacity={isDimmed ? 0.38 : 1}
                      />
                    );
                  })
                : series.map((s, sIdx) => {
                    const color = s.color ?? CHART_SERIES_COLORS[sIdx % CHART_SERIES_COLORS.length];
                    const v = Math.max(0, Number(row[s.key] ?? 0));
                    const barH = (v / maxVal) * plotH;
                    const singleW = (innerW - barGap * (series.length - 1)) / series.length;
                    const bx = startX + sIdx * (singleW + barGap);
                    return (
                      <rect
                        key={s.key}
                        x={bx}
                        y={padT + plotH - barH}
                        width={Math.max(2, singleW)}
                        height={Math.max(0, barH)}
                        fill={color}
                        opacity={isDimmed ? 0.38 : 1}
                      />
                    );
                  })}

              <text
                x={gx + groupW / 2}
                y={vbH - 8}
                textAnchor="middle"
                fill={hoverIdx === idx ? '#0A0A0A' : '#6B706B'}
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {row.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  data: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
  valueUnit?: string;
  className?: string;
}

export function DonutChart({
  data,
  size = 180,
  thickness = 22,
  centerLabel = 'TOTAL',
  centerValue,
  valueUnit = '',
  className = '',
}: DonutChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const total = data.reduce((sum, item) => sum + Math.max(0, item.value), 0) || 1;
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const cx = size / 2;
  const cy = size / 2;

  let accOffset = 0;
  const segments = data.map((slice, idx) => {
    const val = Math.max(0, slice.value);
    const frac = val / total;
    const len = frac * circ;
    const offset = accOffset;
    accOffset += len;
    const color = slice.color ?? CHART_SERIES_COLORS[idx % CHART_SERIES_COLORS.length];
    return { ...slice, val, frac, len, offset, color };
  });

  const active = hoverIdx !== null ? segments[hoverIdx] : null;
  const displayLabel = active ? active.label.toUpperCase() : centerLabel;
  const displayValue = active
    ? `${Math.round(active.frac * 100)}%`
    : (centerValue ?? `${formatTick(total)}${valueUnit}`);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center gap-6 ${className}`.trim()}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Distribution chart totaling ${formatTick(total)}${valueUnit}`}
          className="-rotate-90 block"
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#EFEFED"
            strokeWidth={thickness}
          />
          {segments.map((seg, idx) => (
            <circle
              key={`${seg.label}-${idx}`}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={hoverIdx === idx ? thickness + 3 : thickness}
              strokeDasharray={`${Math.max(0, seg.len - 1.5)} ${circ}`}
              strokeDashoffset={-seg.offset}
              opacity={hoverIdx === null || hoverIdx === idx ? 1 : 0.35}
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(hoverIdx === idx ? null : idx)}
              className="transition-[opacity,stroke-width] duration-150 cursor-pointer"
            />
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#6B706B] truncate max-w-full">
            {displayLabel}
          </span>
          <span className="mt-1 text-[22px] font-normal tracking-[-0.03em] text-[#0A0A0A] tabular-nums leading-none">
            {displayValue}
          </span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2 m-0 p-0 list-none">
        {segments.map((seg, idx) => {
          const activeRow = hoverIdx === idx;
          return (
            <li key={`${seg.label}-${idx}`}>
              <button
                type="button"
                onMouseEnter={() => setHoverIdx(idx)}
                onFocus={() => setHoverIdx(idx)}
                onBlur={() => setHoverIdx(null)}
                onClick={() => setHoverIdx(hoverIdx === idx ? null : idx)}
                className={`w-full flex items-center justify-between gap-3 py-1.5 px-2 text-left transition-colors cursor-pointer ${
                  activeRow ? 'bg-[#F3F5F2]' : 'hover:bg-[#FAFBF9]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: seg.color }}
                    className="h-[8px] w-[8px] shrink-0"
                  />
                  <span className="text-[13.5px] text-[#0A0A0A] truncate">{seg.label}</span>
                </span>
                <span className="font-mono text-[11.5px] text-[#4C514C] tabular-nums shrink-0">
                  {formatTick(seg.val)}
                  {valueUnit} ({Math.round(seg.frac * 100)}%)
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface ContributionEntry {
  date: string;
  count: number;
}

export interface ContributionGraphProps {
  data: ContributionEntry[];
  weeks?: number;
  tone?: 'ink' | 'blue' | 'sage';
  label?: string;
  className?: string;
}

const CONTRIBUTION_RAMPS: Record<'ink' | 'blue' | 'sage', readonly string[]> = {
  ink: ['#F3F5F2', '#DCDEDB', '#9BA09B', '#4C514C', '#0A0A0A'],
  blue: ['#F3F5F2', '#CFE1FF', '#7EAEFF', '#146AFF', '#0B46B5'],
  sage: ['#F3F5F2', '#D8E5D6', '#9BB698', '#546E52', '#263825'],
};

export function ContributionGraph({
  data,
  weeks = 16,
  tone = 'blue',
  label = 'Activity',
  className = '',
}: ContributionGraphProps) {
  const [hovered, setHovered] = useState<ContributionEntry | null>(null);
  const ramp = CONTRIBUTION_RAMPS[tone];
  const cellCount = Math.max(7, weeks * 7);
  const padded = useMemo(() => {
    const slice = data.slice(-cellCount);
    const missing = Math.max(0, cellCount - slice.length);
    const filler: ContributionEntry[] = Array.from({ length: missing }, (_, i) => ({
      date: `â€”-${i}`,
      count: 0,
    }));
    return [...filler, ...slice];
  }, [data, cellCount]);

  const maxCount = useMemo(
    () => Math.max(1, ...padded.map((entry) => entry.count)),
    [padded],
  );

  const columns: ContributionEntry[][] = [];
  for (let w = 0; w < weeks; w++) {
    columns.push(padded.slice(w * 7, w * 7 + 7));
  }

  const levelFor = (count: number) => {
    if (count <= 0) return 0;
    const ratio = count / maxCount;
    if (ratio < 0.25) return 1;
    if (ratio < 0.5) return 2;
    if (ratio < 0.75) return 3;
    return 4;
  };

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#6B706B]">
        <span>{hovered && !hovered.date.startsWith('â€”-') ? `${hovered.date} Â· ${hovered.count} events` : label}</span>
        <span className="inline-flex items-center gap-1">
          <span>Less</span>
          {ramp.map((hex, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              style={{ backgroundColor: hex }}
              className="h-[10px] w-[10px] border border-black/[0.06]"
            />
          ))}
          <span>More</span>
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2">
          <div className="grid grid-rows-7 gap-[3px] font-mono text-[9.5px] text-[#8C918C] leading-[12px] pr-1 select-none">
            <span></span>
            <span>M</span>
            <span></span>
            <span>W</span>
            <span></span>
            <span>F</span>
            <span></span>
          </div>
          <div
            className="flex gap-[3px]"
            role="grid"
            aria-label={`${label} contribution graph`}
            onMouseLeave={() => setHovered(null)}
          >
            {columns.map((col, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[3px]" role="row">
                {col.map((entry, dIdx) => {
                  const lvl = levelFor(entry.count);
                  const isPlaceholder = entry.date.startsWith('â€”-');
                  return (
                    <button
                      key={`${entry.date}-${dIdx}`}
                      type="button"
                      disabled={isPlaceholder}
                      aria-label={isPlaceholder ? 'No data' : `${entry.date}: ${entry.count} events`}
                      onMouseEnter={() => setHovered(isPlaceholder ? null : entry)}
                      onFocus={() => setHovered(isPlaceholder ? null : entry)}
                      style={{ backgroundColor: ramp[lvl] }}
                      className="h-[12px] w-[12px] border border-black/[0.05] p-0 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-1"
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
