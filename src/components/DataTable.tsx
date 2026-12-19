import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  mono?: boolean;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  caption?: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  emptyMessage?: string;
  variant?: 'framed' | 'minimal';
  className?: string;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  emptyMessage = 'No matching entries.',
  variant = 'framed',
  className = '',
}: DataTableProps<T>) {
  const isMinimal = variant === 'minimal';
  const wrapCls = isMinimal
    ? 'w-full overflow-x-auto border-0 bg-transparent'
    : 'w-full overflow-x-auto border border-[#E7E9E6] bg-white';
  const tableCls = isMinimal
    ? 'w-full border-collapse text-left min-w-[480px] sm:min-w-0'
    : 'w-full border-collapse text-left min-w-[540px]';
  const headRowCls = isMinimal
    ? 'border-b border-[#DCDEDB]'
    : 'bg-[#F3F5F2] border-b border-[#E7E9E6]';
  const thCls = isMinimal
    ? 'px-0 py-2.5 pr-4 font-mono text-[10.5px] uppercase tracking-[0.075em] font-medium text-[#6B706B] whitespace-nowrap'
    : 'px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.075em] font-medium text-[#4C514C] whitespace-nowrap';
  const bodyRowCls = isMinimal
    ? 'border-b border-[#EFEFED] last:border-b-0 transition-colors'
    : 'border-b border-[#ECEEEB] last:border-b-0 hover:bg-[#FAFBF9] transition-colors';
  const tdPadCls = isMinimal ? 'px-0 py-3 pr-4' : 'px-4 py-3.5';

  return (
    <div className={`${wrapCls} ${className}`.trim()}>
      <table className={tableCls}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className={headRowCls}>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`${thCls} ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                } ${col.className ?? ''}`.trim()}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className={`${isMinimal ? 'px-0' : 'px-4'} py-8 text-center text-[14px] text-[#6B706B]`}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr key={rowKey(row, idx)} className={bodyRowCls}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`${tdPadCls} text-[13.5px] text-[#181A1B] align-top ${
                      col.mono ? 'font-mono text-[12.5px] tabular-nums' : ''
                    } ${col.align === 'right' ? 'text-right' : 'text-left'} ${col.className ?? ''}`.trim()}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
