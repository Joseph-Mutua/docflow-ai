import type { DocumentException, ShipmentDocument } from '@docflow/shared';

interface MismatchQueueProps {
  documents: ShipmentDocument[];
  exceptions: DocumentException[];
  onEscalate(documentId: string): void;
  onReprocess(documentId: string): void;
}

export function MismatchQueue({
  documents,
  exceptions,
  onEscalate,
  onReprocess,
}: MismatchQueueProps) {
  return (
    <section className="table-card">
      <div className="card-heading">
        <h2>Mismatch Queue</h2>
        <span>{exceptions.length} active issues</span>
      </div>
      <div className="approval-list">
        {exceptions.map((item) => {
          const document = documents.find((candidate) => candidate.id === item.documentId);

          return (
            <article key={item.id} className="approval-card">
              <div>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
                <span>
                  {item.severity} · {document?.fileName ?? item.documentId}
                </span>
              </div>
              <div className="approval-actions">
                <span className={`badge ${document?.status ?? 'needs_review'}`}>
                  {item.status}
                </span>
                <button type="button" className="action-button subtle" onClick={() => onReprocess(item.documentId)}>
                  Reprocess
                </button>
                <button type="button" className="action-button" onClick={() => onEscalate(item.documentId)}>
                  Escalate
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

