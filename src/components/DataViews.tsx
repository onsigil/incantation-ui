import { useMemo, useState, type ReactNode } from 'react';
import { EmptyState } from './Feedback';
import { DropdownTriangle, RightTriangle } from './GeometricArrow';
import { Pagination } from './NavigationAndUtility';

/* -------------------------------------------------------------------------- */
/*  DataToolbar                                                               */
/* -------------------------------------------------------------------------- */

export interface DataFilterChip {
  id: string;
  label: string;
  active: boolean;
  count?: number;
  onToggle: () => void;
}

export interface DataToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: DataFilterChip[];
  actions?: ReactNode;
  className?: string;
}

export function DataToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search rows...',
  filters,
  actions,
  className = '',
}: DataToolbarProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
        {onSearchChange !== undefined && (
          <input
            type="search"
            value={search ?? ''}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full sm:w-[220px] h-[36px] px-3 bg-white border border-[#DCDEDB] text-[16px] sm:text-[13px] text-[#0A0A0A] placeholder:text-[#9BA09B] focus:outline-none focus:border-[#0A0A0A]"
          />
        )}
        {filters &&
          filters.map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={chip.active}
              onClick={chip.onToggle}
              className={`h-[36px] px-2.5 border font-mono text-[10.5px] uppercase tracking-[0.06em] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                chip.active
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                  : 'bg-white text-[#4C514C] border-[#DCDEDB] hover:border-[#0A0A0A] hover:text-[#0A0A0A]'
              }`}
            >
              <span>{chip.label}</span>
              {chip.count !== undefined && (
                <span className={chip.active ? 'text-white/65 tabular-nums' : 'text-[#8C918C] tabular-nums'}>
                  {chip.count}
                </span>
              )}
            </button>
          ))}
      </div>

      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  DataGrid                                                                  */
/* -------------------------------------------------------------------------- */

export interface DataGridColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  align?: 'left' | 'right';
  mono?: boolean;
  render: (row: T) => ReactNode;
}

export interface DataGridFilter<T> {
  id: string;
  label: string;
  predicate: (row: T) => boolean;
}

export interface DataGridProps<T> {
  columns: DataGridColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  searchableText?: (row: T) => string;
  filters?: DataGridFilter<T>[];
  selectable?: boolean;
  bulkActions?: (selectedRows: T[], clearSelection: () => void) => ReactNode;
  pageSize?: number;
  caption?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

type SortDirection = 'asc' | 'desc' | null;

export function DataGrid<T>({
  columns,
  rows,
  rowKey,
  searchableText,
  filters,
  selectable = false,
  bulkActions,
  pageSize = 6,
  caption = 'Data grid',
  emptyTitle = 'No matching rows',
  emptyDescription = 'Adjust search terms or active filters.',
  className = '',
}: DataGridProps<T>) {
  const [search, setSearch] = useState('');
  const [activeFilterIds, setActiveFilterIds] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const toggleFilter = (id: string) => {
    setPage(1);
    setActiveFilterIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const handleSort = (col: DataGridColumn<T>) => {
    if (!col.sortable) return;
    if (sortKey !== col.key) {
      setSortKey(col.key);
      setSortDir('asc');
    } else if (sortDir === 'asc') {
      setSortDir('desc');
    } else {
      setSortKey(null);
      setSortDir(null);
    }
  };

  const processed = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = rows.filter((row) => {
      if (q && searchableText && !searchableText(row).toLowerCase().includes(q)) {
        return false;
      }
      for (const fId of activeFilterIds) {
        const f = filters?.find((item) => item.id === fId);
        if (f && !f.predicate(row)) return false;
      }
      return true;
    });

    if (sortKey && sortDir) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.sortValue) {
        list = [...list].sort((a, b) => {
          const av = col.sortValue!(a);
          const bv = col.sortValue!(b);
          const cmp =
            typeof av === 'number' && typeof bv === 'number'
              ? av - bv
              : String(av).localeCompare(String(bv));
          return sortDir === 'asc' ? cmp : -cmp;
        });
      }
    }

    return list;
  }, [rows, search, searchableText, activeFilterIds, filters, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(processed.length / pageSize));
  const safePage = Math.min(totalPages, Math.max(1, page));
  const pageRows = processed.slice((safePage - 1) * pageSize, safePage * pageSize);

  const pageKeys = pageRows.map(rowKey);
  const allPageSelected = pageKeys.length > 0 && pageKeys.every((k) => selectedKeys.includes(k));
  const selectedRows = rows.filter((r) => selectedKeys.includes(rowKey(r)));

  const toggleAllOnPage = () => {
    if (allPageSelected) {
      setSelectedKeys((cur) => cur.filter((k) => !pageKeys.includes(k)));
    } else {
      setSelectedKeys((cur) => Array.from(new Set([...cur, ...pageKeys])));
    }
  };

  const toggleRow = (key: string) => {
    setSelectedKeys((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]));
  };

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <DataToolbar
        search={searchableText ? search : undefined}
        onSearchChange={
          searchableText
            ? (val) => {
                setPage(1);
                setSearch(val);
              }
            : undefined
        }
        filters={filters?.map((f) => ({
          id: f.id,
          label: f.label,
          active: activeFilterIds.includes(f.id),
          count: rows.filter(f.predicate).length,
          onToggle: () => toggleFilter(f.id),
        }))}
      />

      {selectable && selectedRows.length > 0 && (
        <div className="bg-[#0A0A0A] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.07em]">
          <span>{selectedRows.length} selected</span>
          <div className="flex items-center gap-3">
            {bulkActions?.(selectedRows, () => setSelectedKeys([]))}
            <button
              type="button"
              onClick={() => setSelectedKeys([])}
              className="text-white/70 hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {processed.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="w-full overflow-x-auto border border-[#E7E9E6] bg-white">
          <table className="w-full border-collapse text-left min-w-[560px]">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="bg-[#F3F5F2] border-b border-[#E7E9E6]">
                {selectable && (
                  <th scope="col" className="w-[40px] px-3 py-2.5">
                    <input
                      type="checkbox"
                      aria-label="Select all rows on page"
                      checked={allPageSelected}
                      onChange={toggleAllOnPage}
                      className="accent-[#0A0A0A] h-3.5 w-3.5 cursor-pointer"
                    />
                  </th>
                )}
                {columns.map((col) => {
                  const isSorted = sortKey === col.key && sortDir !== null;
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      className={`px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.075em] font-medium text-[#4C514C] whitespace-nowrap ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          className={`inline-flex items-center gap-1.5 cursor-pointer hover:text-[#0A0A0A] ${
                            col.align === 'right' ? 'ml-auto' : ''
                          }`}
                        >
                          <span>{col.header}</span>
                          <DropdownTriangle
                            open={isSorted && sortDir === 'asc'}
                            className={isSorted ? 'text-[#0A0A0A]' : 'text-[#B9BDB7]'}
                          />
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => {
                const k = rowKey(row);
                const checked = selectedKeys.includes(k);
                return (
                  <tr
                    key={k}
                    className={`border-b border-[#ECEEEB] last:border-b-0 transition-colors ${
                      checked ? 'bg-[#EEF4FF]/60' : 'hover:bg-[#FAFBF9]'
                    }`}
                  >
                    {selectable && (
                      <td className="px-3 py-3 align-middle">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${k}`}
                          checked={checked}
                          onChange={() => toggleRow(k)}
                          className="accent-[#0A0A0A] h-3.5 w-3.5 cursor-pointer"
                        />
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3 text-[13.5px] text-[#181A1B] align-middle ${
                          col.mono ? 'font-mono text-[12px] tabular-nums' : ''
                        } ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[#6B706B] tabular-nums">
          {processed.length === 0
            ? '0 rows'
            : `Showing ${(safePage - 1) * pageSize + 1}â€“${Math.min(
                safePage * pageSize,
                processed.length,
              )} of ${processed.length}`}
        </span>
        {totalPages > 1 && (
          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Timeline                                                                  */
/* -------------------------------------------------------------------------- */

export type TimelineTone = 'default' | 'info' | 'success' | 'warning' | 'danger';

export interface TimelineItem {
  id: string;
  timestamp: string;
  title: string;
  description?: string;
  meta?: string;
  tone?: TimelineTone;
}

const TIMELINE_DOT_BG: Record<TimelineTone, string> = {
  default: 'bg-[#0A0A0A]',
  info: 'bg-[#146AFF]',
  success: 'bg-[#22C55E]',
  warning: 'bg-[#B45309]',
  danger: 'bg-[#B42318]',
};

export function Timeline({ items, className = '' }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={`relative m-0 p-0 list-none space-y-5 ${className}`.trim()}>
      <span
        aria-hidden="true"
        className="absolute left-[4px] top-2 bottom-2 w-px bg-[#E7E9E6]"
      />
      {items.map((item) => (
        <li key={item.id} className="relative pl-7">
          <span
            aria-hidden="true"
            className={`absolute left-0 top-[5px] h-[9px] w-[9px] ring-4 ring-white ${
              TIMELINE_DOT_BG[item.tone ?? 'default']
            }`}
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[14px] font-medium text-[#0A0A0A]">{item.title}</span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#8C918C] tabular-nums">
              {item.timestamp}
            </span>
          </div>
          {item.description && (
            <p className="mt-1 text-[13.5px] leading-[1.55] text-[#4C514C]">{item.description}</p>
          )}
          {item.meta && (
            <div className="mt-1.5 font-mono text-[10.5px] text-[#6B706B]">{item.meta}</div>
          )}
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stepper                                                                   */
/* -------------------------------------------------------------------------- */

export interface StepItem {
  id: string;
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (index: number) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  orientation = 'horizontal',
  className = '',
}: StepperProps) {
  const isVertical = orientation === 'vertical';

  return (
    <ol
      className={`m-0 p-0 list-none ${
        isVertical
          ? 'flex flex-col gap-4'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-start gap-3 lg:gap-0'
      } ${className}`.trim()}
    >
      {steps.map((step, idx) => {
        const done = idx < currentStep;
        const active = idx === currentStep;
        const clickable = Boolean(onStepClick);
        return (
          <li
            key={step.id}
            aria-current={active ? 'step' : undefined}
            className={`flex items-start gap-3 ${isVertical ? '' : 'lg:flex-1'}`}
          >
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onStepClick?.(idx)}
              className={`h-[26px] w-[26px] shrink-0 border font-mono text-[11px] tabular-nums flex items-center justify-center transition-colors ${
                clickable ? 'cursor-pointer' : 'cursor-default'
              } ${
                done
                  ? 'bg-[#0A0A0A] border-[#0A0A0A] text-white'
                  : active
                    ? 'bg-white border-[#0A0A0A] text-[#0A0A0A] font-medium ring-1 ring-[#0A0A0A]'
                    : 'bg-[#F3F5F2] border-[#DCDEDB] text-[#8C918C]'
              }`}
            >
              {done ? 'âœ“' : String(idx + 1)}
            </button>

            <div className="min-w-0 flex-1 pr-3">
              <div
                className={`text-[13.5px] leading-[1.3] ${
                  active || done ? 'text-[#0A0A0A] font-medium' : 'text-[#6B706B]'
                }`}
              >
                {step.label}
              </div>
              {step.description && (
                <div className="mt-0.5 text-[12px] leading-[1.4] text-[#6B706B]">
                  {step.description}
                </div>
              )}
            </div>

            {!isVertical && idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`hidden lg:block h-px flex-1 max-w-[44px] mt-[13px] mr-3 ${
                  done ? 'bg-[#0A0A0A]' : 'bg-[#E7E9E6]'
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*  TreeView                                                                  */
/* -------------------------------------------------------------------------- */

export interface TreeNode {
  id: string;
  label: string;
  meta?: string;
  children?: TreeNode[];
}

export interface TreeViewProps {
  nodes: TreeNode[];
  selectedId?: string;
  onSelect?: (node: TreeNode) => void;
  defaultExpandedIds?: string[];
  className?: string;
}

export function TreeView({
  nodes,
  selectedId,
  onSelect,
  defaultExpandedIds = [],
  className = '',
}: TreeViewProps) {
  const [expanded, setExpanded] = useState<string[]>(defaultExpandedIds);

  const toggleExpand = (id: string) => {
    setExpanded((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  };

  const renderBranch = (list: TreeNode[], depth: number) =>
    list.map((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isExpanded = expanded.includes(node.id);
      const isSelected = selectedId === node.id;

      return (
        <li
          key={node.id}
          role="treeitem"
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-selected={isSelected}
        >
          <button
            type="button"
            onClick={() => {
              if (hasChildren) toggleExpand(node.id);
              onSelect?.(node);
            }}
            style={{ paddingLeft: `${12 + depth * 18}px` }}
            className={`w-full pr-3 py-2 flex items-center justify-between gap-3 text-left text-[13.5px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-black focus-visible:-outline-offset-2 ${
              isSelected
                ? 'bg-[#0A0A0A] text-white'
                : 'text-[#181A1B] hover:bg-[#F3F5F2]'
            }`}
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              {hasChildren ? (
                <RightTriangle
                  className={`transition-transform duration-150 ${
                    isExpanded ? 'rotate-90' : ''
                  } ${isSelected ? 'text-white' : 'text-[#6B706B]'}`}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={`h-[4px] w-[4px] ml-[2px] mr-[1px] shrink-0 ${
                    isSelected ? 'bg-white' : 'bg-[#B9BDB7]'
                  }`}
                />
              )}
              <span className="font-mono text-[12.5px] truncate">{node.label}</span>
            </span>
            {node.meta && (
              <span
                className={`font-mono text-[10px] shrink-0 ${
                  isSelected ? 'text-white/70' : 'text-[#8C918C]'
                }`}
              >
                {node.meta}
              </span>
            )}
          </button>

          {hasChildren && isExpanded && (
            <ul role="group" className="m-0 p-0 list-none">
              {renderBranch(node.children!, depth + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul
      role="tree"
      className={`border border-[#E7E9E6] bg-white py-1 m-0 list-none ${className}`.trim()}
    >
      {renderBranch(nodes, 0)}
    </ul>
  );
}
