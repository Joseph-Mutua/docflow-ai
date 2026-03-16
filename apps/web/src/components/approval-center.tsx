import type { ShipmentDocument } from '@docflow/shared';

interface ApprovalCenterProps {
  documents: ShipmentDocument[];
  onApprove(documentId: string): void;
}

export function ApprovalCenter({ documents, onApprove }: ApprovalCenterProps) {
  const approvalCandidates = documents.filter(
    (document) => document.status === 'validated' || document.status === 'approved',
  );

  return (
    <section className="table-card">
      <div className="card-heading">
        <h2>Approval Center</h2>
        <span>{approvalCandidates.length} documents ready to publish</span>
      </div>
      <div className="approval-list">
        {approvalCandidates.map((document) => (
          <article key={document.id} className="approval-card">
            <div>
              <strong>{document.fileName}</strong>
              <p>
                {document.type.replaceAll('_', ' ')} · {document.linkedShipmentId ?? 'Unlinked'}
              </p>
            </div>
            <div className="approval-actions">
              <span className={`badge ${document.status}`}>{document.status}</span>
              <button type="button" className="action-button" onClick={() => onApprove(document.id)}>
                Approve & Publish
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

