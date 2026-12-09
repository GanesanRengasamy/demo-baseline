import { useState } from 'react';
import type { FC } from 'react';
import { HISTORY_COLUMNS } from '../../types/history';
import type { AssetHistoryData } from './useAssetHistoryData';
import './AssetHistoryTable.css';

export const ROW_HEIGHT = 36;
const OVERSCAN = 8;

interface Props {
  data: AssetHistoryData;
  /** Viewport height in px; used until the element is measured. */
  height?: number;
}

const AssetHistoryTable: FC<Props> = ({ data, height = 520 }) => {
  const { rows, sort, toggleSort, filters, setFilter } = data;
  const [scrollTop, setScrollTop] = useState(0);

  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(rows.length, Math.ceil((scrollTop + height) / ROW_HEIGHT) + OVERSCAN);
  const visible = rows.slice(first, last);
  const totalWidth = HISTORY_COLUMNS.reduce((sum, c) => sum + c.width, 0);

  return (
    <div
      className="ah-table"
      role="table"
      aria-label="Asset history"
      aria-rowcount={rows.length}
      style={{ height }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div className="ah-table__inner" style={{ width: totalWidth }}>
        <div className="ah-table__head" role="rowgroup">
          <div className="ah-table__row" role="row">
            {HISTORY_COLUMNS.map((c) => {
              const dir = sort?.key === c.key ? sort.direction : null;
              return (
                <div
                  key={c.key}
                  role="columnheader"
                  aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : 'none'}
                  className="ah-table__cell ah-table__hcell"
                  style={{ width: c.width }}
                >
                  <button type="button" className="ah-table__sort" onClick={() => toggleSort(c.key)}>
                    {c.label}
                    <span aria-hidden="true">{dir === 'asc' ? ' ▲' : dir === 'desc' ? ' ▼' : ''}</span>
                  </button>
                  <input
                    className="ah-table__filter"
                    type="text"
                    placeholder="Filter"
                    aria-label={`Filter ${c.label}`}
                    value={filters[c.key] ?? ''}
                    onChange={(e) => setFilter(c.key, e.target.value)}
                  />
                </div>
              );
            })}
          </div>
        </div>
        {rows.length === 0 ? (
          <p className="ah-table__empty">No history events match the current filters.</p>
        ) : (
          <div className="ah-table__body" role="rowgroup" style={{ height: rows.length * ROW_HEIGHT }}>
            {visible.map((row, i) => (
              <div
                key={row.id}
                role="row"
                aria-rowindex={first + i + 2}
                className="ah-table__row ah-table__row--body"
                style={{ top: (first + i) * ROW_HEIGHT, height: ROW_HEIGHT }}
              >
                {HISTORY_COLUMNS.map((c) => (
                  <div key={c.key} role="cell" className="ah-table__cell" style={{ width: c.width }} title={row[c.key]}>
                    {row[c.key]}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetHistoryTable;
