import { Router } from 'express';

import { z } from 'zod';

import type { DocumentListResponse, PartnerUploadInput } from '@docflow/shared';

import type { Store } from '../data/store';
import { ingestDocument } from '../services/document-ingest';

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

  return router;
}
