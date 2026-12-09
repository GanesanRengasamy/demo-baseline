import { FileText } from 'lucide-react';
import type { AssetDocument, AssetTimelineEvent } from '../../types/assets';

interface AssetTimelineProps {
  events: AssetTimelineEvent[];
  onAttachment: (att: AssetDocument) => void;
}

function formatDate(iso: string): string {
  if (!iso) return '';
  return iso.length >= 10 ? iso.slice(0, 10) : iso;
}

export default function AssetTimeline({ events, onAttachment }: AssetTimelineProps) {
  if (events.length === 0) {
    return <div className="asset-detail__empty">No timeline events recorded.</div>;
  }
  const sorted = events.slice().sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  return (
    <ol className="timeline" aria-label="Asset timeline">
      {sorted.map((event, idx) => {
        return (
          <li className="timeline__item" key={event.at + '-' + idx}>
            <div className="timeline__rail" aria-hidden="true">
              <span className="timeline__dot" />
            </div>
            <div className="timeline__content">
              <p className="timeline__title">{event.title}</p>
              <p className="timeline__meta">
                {formatDate(event.at)} · {event.actor}
              </p>
              {event.note ? <p className="timeline__note">{event.note}</p> : null}
              {event.attachments && event.attachments.length > 0 ? (
                <ul className="timeline__attachments">
                  {event.attachments.map((att) => {
                    return (
                      <li key={att.id} className="timeline__attachment">
                        <button
                          type="button"
                          className="timeline__attachment-link"
                          onClick={() => onAttachment({ ...att, view: true })}
                          aria-label={'Open ' + att.name}
                        >
                          <FileText size={14} strokeWidth={1.75} aria-hidden="true" />
                          <span>{att.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
