import { Router } from 'express';
import { z } from 'zod';

import type { Store } from '../data/store';
import { ingestDocument } from '../services/document-ingest';

const uploadSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  shipmentHint: z.string().optional(),
  externalReference: z.string().optional(),
});

export function createPartnerRouter(store: Store) {
  const router = Router();

  router.post('/uploads', (request, response) => {
    const result = uploadSchema.safeParse(request.body);

    if (!result.success) {
      response.status(400).json({ message: 'Invalid upload payload', issues: result.error.flatten() });
      return;
    }

    const document = ingestDocument(store, result.data);
    response.status(202).json({
      documentId: document.id,
      status: document.status,
      pollUrl: `/api/partners/status/${document.id}`,
    });
  });

  router.get('/status/:documentId', (request, response) => {
    const document = store.getDocument(request.params.documentId);

    if (!document) {
      response.status(404).json({ message: 'Document not found' });
      return;
    }

    response.json({
      documentId: document.id,
      status: document.status,
      type: document.type,
      queue: document.queue,
      confidence: {
        classifier: document.classifierConfidence,
        extraction: document.extractionConfidence,
      },
      validationIssues: document.validationIssues,
    });
  });

  return router;
}

