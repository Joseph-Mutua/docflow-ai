import { Router } from 'express';

import type { DocumentListResponse } from '@docflow/shared';

import type { Store } from '../data/store';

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

  return router;
}

