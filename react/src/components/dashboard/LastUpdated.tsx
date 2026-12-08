import type { FC } from 'react';
import { formatDate } from '../../utils/formatDate';
import './LastUpdated.css';

export interface LastUpdatedProps {
  /** ISO 8601 UTC timestamp of when the dashboard data was loaded. */
  loadedAt: string;
}

/**
 * Shows when the dashboard figures were last loaded. Plain text with a
 * machine-readable <time> child; Refresh already announces via toast,
 * so the line is not a live region.
 */
const LastUpdated: FC<LastUpdatedProps> = ({ loadedAt }) => {
  return (
    <p className="dashboard-last-updated">
      Last updated: <time dateTime={loadedAt}>{formatDate(loadedAt)}</time>
    </p>
  );
};

export default LastUpdated;