import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';

const DataTable = ({
  columns,
  rows,
  rowKey,
  density = 'comfortable',
  sortable = true,
  stickyHeader = true,
  emptyState,
  selection,
}) => {
  const [sortKey, setSortKey] = useState(null);
  const [direction, setDirection] = useState('asc');

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;

    const next = [...rows].sort((a, b) => {
      const av = a?.[sortKey] ?? '';
      const bv = b?.[sortKey] ?? '';
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;
      return String(av).localeCompare(String(bv));
    });

    if (direction === 'desc') next.reverse();
    return next;
  }, [rows, sortKey, direction]);

  const rowPadding = density === 'compact' ? 'py-2' : 'py-3';

  const toggleSort = (column) => {
    if (!sortable || !column.sortKey) return;

    if (sortKey === column.sortKey) {
      setDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setSortKey(column.sortKey);
    setDirection('asc');
  };

  const SortIcon = ({ active }) => {
    if (!active) return <ArrowUpDown size={14} className="text-muted-foreground" />;
    return direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className={`bg-muted/60 text-left text-xs uppercase tracking-[0.1em] text-muted-foreground ${stickyHeader ? 'sticky top-0 z-10' : ''}`}>
          <tr>
            {selection ? <th className="w-10 px-4 py-3"><input aria-label="Select all rows" type="checkbox" checked={selection.allSelected} onChange={selection.onToggleAll} /></th> : null}
            {columns.map((column) => (
              <th key={column.key} className="px-4 py-3">
                <button
                  type="button"
                  className={`inline-flex items-center gap-1 ${column.sortKey ? 'hover:text-foreground' : 'cursor-default'}`}
                  onClick={() => toggleSort(column)}
                  aria-label={column.sortKey ? `Sort by ${column.header}` : column.header}
                >
                  <span>{column.header}</span>
                  {column.sortKey ? <SortIcon active={sortKey === column.sortKey} /> : null}
                </button>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selection ? 1 : 0)} className="px-4 py-8 text-center text-muted-foreground">
                {emptyState || 'No rows'}
              </td>
            </tr>
          ) : (
            sortedRows.map((row, index) => (
              <motion.tr
                key={rowKey(row)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: 'easeInOut', delay: Math.min(index * 0.025, 0.2) }}
                className="border-t border-border transition-colors hover:bg-muted/25"
              >
                {selection ? (
                  <td className={`px-4 ${rowPadding}`}>
                    <input
                      aria-label={`Select row ${index + 1}`}
                      type="checkbox"
                      checked={selection.selectedIds.includes(rowKey(row))}
                      onChange={() => selection.onToggle(rowKey(row))}
                    />
                  </td>
                ) : null}
                {columns.map((column) => (
                  <td key={column.key} className={`px-4 ${rowPadding} align-top`}>
                    {column.cell ? column.cell(row) : row[column.key]}
                  </td>
                ))}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
