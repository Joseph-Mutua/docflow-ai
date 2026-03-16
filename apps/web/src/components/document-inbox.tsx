import type { ShipmentDocument } from '@docflow/shared';

function formatConfidence(value: number) {
  return `${Math.round(value * 100)}%`;
}

interface DocumentInboxProps {
  documents: ShipmentDocument[];
  selectedDocumentId?: string;
  selectedIds: string[];
  onSelect(documentId: string): void;
  onToggle(documentId: string): void;
  onBulkAction(action: 'approve' | 'reprocess' | 'escalate'): void;
}

export function DocumentInbox({
  documents,
  selectedDocumentId,
  selectedIds,
  onSelect,
  onToggle,
  onBulkAction,
}: DocumentInboxProps) {
  return (
    <section className="table-card">
      <div className="card-heading">
        <h2>Document Inbox</h2>
        <span>{documents.length} incoming documents</span>
      </div>
      <div className="toolbar-row">
        <span>{selectedIds.length} selected</span>
        <div className="approval-actions">
          <button type="button" className="action-button subtle" onClick={() => onBulkAction('reprocess')}>
            Bulk Reprocess
          </button>
          <button type="button" className="action-button subtle" onClick={() => onBulkAction('escalate')}>
            Bulk Escalate
          </button>
          <button type="button" className="action-button" onClick={() => onBulkAction('approve')}>
            Bulk Approve
          </button>
        </div>
      </div>
      <div className="table-wrap">
        <table className="doc-table">
          <thead>
            <tr>
              <th />
              <th>File</th>
              <th>Type</th>
              <th>Status</th>
              <th>Queue</th>
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((document) => (
              <tr
                key={document.id}
                className={document.id === selectedDocumentId ? 'selected' : ''}
                onClick={() => onSelect(document.id)}
              >
                <td onClick={(event) => event.stopPropagation()}>
                  <input
                    aria-label={`Select ${document.fileName}`}
                    checked={selectedIds.includes(document.id)}
                    onChange={() => onToggle(document.id)}
                    type="checkbox"
                  />
                </td>
                <td>
                  <strong>{document.fileName}</strong>
                  <span>{document.linkedShipmentId ?? 'Unlinked'}</span>
                </td>
                <td>{document.type.replaceAll('_', ' ')}</td>
                <td>
                  <span className={`badge ${document.status}`}>{document.status.replaceAll('_', ' ')}</span>
                </td>
                <td>{document.queue}</td>
                <td>{formatConfidence(document.extractionConfidence || document.classifierConfidence)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
