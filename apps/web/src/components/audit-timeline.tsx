import type { TimelineEvent } from '@docflow/shared';

export function AuditTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <article className="details-card">
      <div className="card-heading">
        <h2>Audit Timeline</h2>
        <span>{events.length} recorded events</span>
      </div>
      <div className="timeline-list">
        {events.map((event) => (
          <div key={event.id} className="timeline-item">
            <strong>{event.type.replaceAll('_', ' ')}</strong>
            <span>{event.actor}</span>
            <small>{new Date(event.timestamp).toLocaleString()}</small>
            <p>{event.note}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

