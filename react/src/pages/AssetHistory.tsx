import type { FC } from 'react';
import PageHeader from '../components/PageHeader';
import AssetHistoryTable from '../components/history/AssetHistoryTable';
import { useAssetHistoryData } from '../components/history/useAssetHistoryData';
import { exportHistory } from '../components/history/exportHistory';
import './AssetHistory.css';

const AssetHistory: FC = () => {
  const data = useAssetHistoryData();
  const { rows, filteredCount, totalCount } = data;

  return (
    <div className="ah-page">
      <PageHeader title="Asset history" description="Every event for every asset, with sorting, filtering and export." />
      <div className="ah-page__bar">
        <span className="ah-page__count" aria-live="polite">
          Showing {filteredCount.toLocaleString()} of {totalCount.toLocaleString()} events
        </span>
        <button
          type="button"
          className="ah-page__export"
          onClick={() => exportHistory(rows)}
          disabled={rows.length === 0}
        >
          Export to Excel
        </button>
      </div>
      <AssetHistoryTable data={data} />
    </div>
  );
};

export default AssetHistory;
