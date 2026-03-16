import type { ShipmentDocument, ShipmentRecord } from '@docflow/shared';
import { AuditTimeline } from './audit-timeline';

interface ReviewWorkbenchProps {
  document?: ShipmentDocument;
  shipment?: ShipmentRecord;
}

export function ReviewWorkbench({ document, shipment }: ReviewWorkbenchProps) {
  if (!document) {
    return (
      <section className="placeholder-card">
        <h2>Review Workbench</h2>
        <p>Select a document from the inbox to open the extraction and mismatch workspace.</p>
      </section>
    );
  }

  const previewUrl = `https://cdn.docflow.local/previews/${encodeURIComponent(document.fileName)}`;

  return (
    <section className="review-layout">
      <div className="workbench-grid">
      <article className="viewer-card">
        <div className="card-heading">
          <h2>Document Viewer</h2>
          <span>{document.fileName}</span>
        </div>
        <div className="viewer-surface">
          <div className="viewer-overlay">
            <span>Attachment Preview</span>
            <strong>{document.type.replaceAll('_', ' ')}</strong>
            <p>{previewUrl}</p>
          </div>
        </div>
      </article>

      <article className="details-card">
        <div className="card-heading">
          <h2>Extracted Fields</h2>
          <span>{Math.round(document.extractionConfidence * 100)}% confidence</span>
        </div>
        <div className="field-list">
          {document.extractedFields.map((field) => {
            const expectedValue = shipment
              ? getExpectedValue(shipment, field.key)
              : undefined;
            const mismatch = Boolean(expectedValue && expectedValue !== field.value);

            return (
              <div key={field.key} className={mismatch ? 'field-card mismatch' : 'field-card'}>
                <div>
                  <strong>{field.label}</strong>
                  <span>{field.value}</span>
                </div>
                <div className="field-meta">
                  <span>{Math.round(field.confidence * 100)}%</span>
                  {expectedValue && <small>Expected: {expectedValue}</small>}
                </div>
              </div>
            );
          })}
        </div>
      </article>
      </div>
      <AuditTimeline events={document.timeline} />
    </section>
  );
}

function getExpectedValue(shipment: ShipmentRecord, fieldKey: string) {
  switch (fieldKey) {
    case 'consignee':
      return shipment.consignee.name;
    case 'shipper':
      return shipment.shipper.name;
    case 'containerNumber':
      return shipment.containerNumber;
    case 'awbNumber':
      return shipment.awbNumber;
    case 'billOfLadingNumber':
      return shipment.billOfLadingNumber;
    case 'hsCode':
      return shipment.hsCodes[0];
    case 'totalValueUsd':
      return shipment.totalValueUsd.toFixed(2);
    case 'destination':
      return shipment.destination;
    default:
      return undefined;
  }
}
