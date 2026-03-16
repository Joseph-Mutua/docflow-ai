import { Router } from 'express';

import { z } from 'zod';

import type { DocumentListResponse, PartnerUploadInput } from '@docflow/shared';

import type { Store } from '../data/store';
import { createExceptionsForDocument } from '../services/exception-orchestrator';
import { ingestDocument } from '../services/document-ingest';
import { extractDocumentFields } from '../services/document-extraction';
import { buildExceptionNotifications } from '../services/notification-service';
import { validateDocument } from '../services/document-validation';

const partnerUploadSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  shipmentHint: z.string().optional(),
  externalReference: z.string().optional(),
});

export function createDocumentRouter(store: Store) {
  const router = Router();

  router.get('/', (_request, response) => {
    const payload: DocumentListResponse = {
      documents: store.listDocuments(),
      shipments: store.listShipments(),
      exceptions: store.listExceptions(),
      analytics: store.getAnalytics(),
    };

    response.json(payload);
  });

  router.get('/:documentId', (request, response) => {
    const document = store.getDocument(request.params.documentId);

    if (!document) {
      response.status(404).json({ message: 'Document not found' });
      return;
    }

    response.json({
      document,
      shipment: document.linkedShipmentId ? store.getShipment(document.linkedShipmentId) : null,
      exceptions: store.listExceptions().filter((item) => item.documentId === document.id),
    });
  });

  router.post('/ingest', (request, response) => {
    const result = partnerUploadSchema.safeParse(request.body);

    if (!result.success) {
      response.status(400).json({
        message: 'Invalid ingest payload',
        issues: result.error.flatten(),
      });
      return;
    }

    const created = ingestDocument(store, result.data as PartnerUploadInput);
    response.status(201).json({ document: created });
  });

  router.post('/:documentId/process', (request, response) => {
    const current = store.getDocument(request.params.documentId);

    if (!current) {
      response.status(404).json({ message: 'Document not found' });
      return;
    }

    const shipment = current.linkedShipmentId
      ? store.getShipment(current.linkedShipmentId)
      : undefined;

    const extracted = extractDocumentFields(current, shipment);

    const withExtraction = store.updateDocument(current.id, (document) => ({
      ...document,
      status: 'extracted',
      extractionConfidence: extracted.extractionConfidence,
      extractedFields: extracted.fields,
      timeline: [
        ...document.timeline,
        {
          id: `evt_${crypto.randomUUID()}`,
          type: 'extracted',
          actor: 'system',
          timestamp: new Date().toISOString(),
          note: `Extracted ${extracted.fields.length} fields`,
        },
      ],
    }));

    if (!withExtraction) {
      response.status(500).json({ message: 'Failed to process document' });
      return;
    }

    const validated = validateDocument(withExtraction, shipment);
    const generatedExceptions = createExceptionsForDocument({
      ...withExtraction,
      validationIssues: validated.issues,
    });
    store.replaceExceptionsForDocument(current.id, generatedExceptions);
    const notifications = buildExceptionNotifications(withExtraction, generatedExceptions);

    const finalized = store.updateDocument(current.id, (document) => ({
      ...document,
      status: validated.issues.length > 0 ? 'needs_review' : 'validated',
      queue: validated.issues.length > 0 ? 'review' : 'approval',
      validationIssues: validated.issues,
      validationScore: validated.validationScore,
      timeline: [
        ...document.timeline,
        {
          id: `evt_${crypto.randomUUID()}`,
          type: 'validated',
          actor: 'system',
          timestamp: new Date().toISOString(),
          note: validated.issues.length > 0 ? 'Validation found issues' : 'Validation passed',
        },
        ...(notifications.timelineEvent ? [notifications.timelineEvent] : []),
      ],
      customValues: {
        ...document.customValues,
        notificationCount: notifications.messages.length,
      },
    }));

    response.json({
      document: finalized,
      shipment,
      exceptions: generatedExceptions,
      notifications: notifications.messages,
    });
  });

  return router;
}
