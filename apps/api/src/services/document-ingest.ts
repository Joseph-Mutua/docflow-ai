import type { PartnerUploadInput, ShipmentDocument, TimelineEvent } from '@docflow/shared';

import type { Store } from '../data/store';
import { classifyDocument } from './document-classifier';

function createTimelineEvent(type: TimelineEvent['type'], actor: string, note: string): TimelineEvent {
  return {
    id: `evt_${crypto.randomUUID()}`,
    type,
    actor,
    note,
    timestamp: new Date().toISOString(),
  };
}

export function ingestDocument(store: Store, payload: PartnerUploadInput) {
  const classified = classifyDocument(payload.filename, payload.mimeType);
  const linkedShipment = payload.shipmentHint ? store.findShipmentByHint(payload.shipmentHint) : undefined;

  const document: ShipmentDocument = {
    id: `doc_${crypto.randomUUID()}`,
    fileName: payload.filename,
    receivedAt: new Date().toISOString(),
    source: 'partner_api',
    type: classified.type,
    status: 'classified',
    priority: classified.priority,
    queue: classified.queue,
    classifierConfidence: classified.confidence,
    extractionConfidence: 0,
    validationScore: 0,
    linkedShipmentId: linkedShipment?.id,
    linkedEntities: linkedShipment
      ? [
          {
            id: linkedShipment.id,
            type: 'shipment',
            code: linkedShipment.shipmentNumber,
            label: linkedShipment.shipmentNumber,
          },
        ]
      : [],
    tags: [classified.type, payload.mimeType],
    extractedFields: [],
    validationIssues: [],
    timeline: [
      createTimelineEvent('uploaded', 'partner_api', 'Document received via upload endpoint'),
      createTimelineEvent('classified', 'system', `Classified as ${classified.type}`),
    ],
    decisions: [],
    customValues: {
      externalReference: payload.externalReference ?? null,
      originalMimeType: payload.mimeType,
      shipmentHint: payload.shipmentHint ?? null,
    },
  };

  return store.addDocument(document);
}

