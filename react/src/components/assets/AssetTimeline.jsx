import React from 'react';
import PropTypes from 'prop-types';
import { FileText } from 'lucide-react';

function formatDate(iso) {
  if (!iso) return '';
  return iso.length >= 10 ? iso.slice(0, 10) : iso;
}

class AssetTimeline extends React.Component {
  constructor(props) {
    super(props);
    this.state = { sorted: [] };
    this.handleAttachment = this.handleAttachment.bind(this);
  }

  componentDidMount() {
    this.sortEvents();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.events !== this.props.events) {
      this.sortEvents();
    }
  }

  sortEvents() {
    const events = this.props.events.slice();
    events.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    this.setState({ sorted: events });
  }

  handleAttachment(att) {
    this.props.onAttachment(Object.assign({}, att, { view: true }));
  }

  render() {
    if (this.props.events.length === 0) {
      return <div className="asset-detail__empty">No timeline events recorded.</div>;
    }
    return (
      <ol className="timeline" aria-label="Asset timeline">
        {this.state.sorted.map((event, idx) => {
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
                            onClick={() => this.handleAttachment(att)}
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
}

AssetTimeline.propTypes = {
  events: PropTypes.array.isRequired,
  onAttachment: PropTypes.func.isRequired,
};

export default AssetTimeline;
