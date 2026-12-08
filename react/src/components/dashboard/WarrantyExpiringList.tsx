import type { FC } from 'react';
import { formatDate } from '../assets/warranty';
import type { WarrantyExpiringAsset } from './useDashboardData';
import './WarrantyExpiringList.css';

interface Props {
  assets: WarrantyExpiringAsset[];
  onViewAll: () => void;
}

const WarrantyExpiringList: FC<Props> = ({ assets, onViewAll }) => (
  <section className="warranty-list" aria-labelledby="warranty-list-title">
    <header className="warranty-list__head">
      <h2 id="warranty-list-title" className="warranty-list__title">
        Warranty expiring soon
      </h2>
      <button type="button" className="btn warranty-list__all" onClick={onViewAll}>
        View all
      </button>
    </header>
    {assets.length === 0 ? (
      <p className="warranty-list__empty">
        No warranties end in the next 30 days.
      </p>
    ) : (
      <ul className="warranty-list__items">
        {assets.map((a) => (
          <li key={a.id}>
            <button type="button" className="warranty-list__row" onClick={onViewAll}>
              <span className="warranty-list__name">
                {a.title} <span className="mono">{a.id}</span>
              </span>
              <span className="warranty-list__meta">
                {a.status}
                {a.ownerName ? ` · ${a.ownerName}` : ''}
              </span>
              <span className="warranty-list__date">
                Ends {formatDate(a.warrantyEndsAt)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default WarrantyExpiringList;
