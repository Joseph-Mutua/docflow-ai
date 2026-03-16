import { Router } from 'express';
import { z } from 'zod';

import type { BulkActionInput, ReviewActionInput } from '@docflow/shared';

import type { Store } from '../data/store';

const graphqlRequestSchema = z.object({
  operationName: z.string().min(1),
  variables: z.record(z.any()).optional(),
});

const reviewActionSchema = z.object({
  documentId: z.string().min(1),
  decision: z.enum(['approve', 'reprocess', 'escalate', 'reject']),
  actor: z.string().min(1),
  reason: z.string().min(1),
});

const bulkActionSchema = z.object({
  documentIds: z.array(z.string().min(1)).min(1),
  action: z.enum(['approve', 'reprocess', 'escalate']),
  actor: z.string().min(1),
});

function withAttachmentUrls<T extends { fileName: string; customValues: Record<string, unknown> }>(document: T) {
  return {
    ...document,
    attachment: {
      previewUrl: `https://cdn.docflow.local/previews/${encodeURIComponent(document.fileName)}`,
      downloadUrl: `https://cdn.docflow.local/download/${encodeURIComponent(document.fileName)}`,
    },
  };
}

function updateDecisionStatus(input: ReviewActionInput['decision']) {
  switch (input) {
    case 'approve':
      return { status: 'approved' as const, queue: 'approval' as const, timelineType: 'approved' as const };
    case 'reprocess':
      return { status: 'classified' as const, queue: 'review' as const, timelineType: 'reprocessed' as const };
    case 'escalate':
      return { status: 'needs_review' as const, queue: 'review' as const, timelineType: 'review_assigned' as const };
    case 'reject':
      return { status: 'needs_review' as const, queue: 'mismatch' as const, timelineType: 'review_assigned' as const };
  }
}

export function createGraphqlRouter(store: Store) {
  const router = Router();

  router.post('/', (request, response) => {
    const parsedRequest = graphqlRequestSchema.safeParse(request.body);

    if (!parsedRequest.success) {
      response.status(400).json({ errors: parsedRequest.error.flatten() });
      return;
    }

    const { operationName, variables = {} } = parsedRequest.data;

    if (operationName === 'DocumentInboxQuery') {
      response.json({
        data: {
          documentInbox: store.listDocuments().map(withAttachmentUrls),
          exceptionQueue: store.listExceptions(),
          analytics: store.getAnalytics(),
        },
      });
      return;
    }

    if (operationName === 'DocumentWorkbenchQuery') {
      const documentId = z.string().parse(variables.documentId);
      const document = store.getDocument(documentId);

      if (!document) {
        response.status(404).json({ errors: [{ message: 'Document not found' }] });
        return;
      }

      response.json({
        data: {
          documentWorkbench: {
            document: withAttachmentUrls(document),
            shipment: document.linkedShipmentId ? store.getShipment(document.linkedShipmentId) : null,
            exceptions: store.listExceptions().filter((item) => item.documentId === documentId),
          },
        },
      });
      return;
    }

    if (operationName === 'ApproveDocumentMutation') {
      const input = reviewActionSchema.parse(variables.input) as ReviewActionInput;
      const current = store.getDocument(input.documentId);

      if (!current) {
        response.status(404).json({ errors: [{ message: 'Document not found' }] });
        return;
      }

      const next = updateDecisionStatus(input.decision);
      const updated = store.updateDocument(input.documentId, (document) => ({
        ...document,
        status: next.status,
        queue: next.queue,
        decisions: [
          ...document.decisions,
          {
            id: `dec_${crypto.randomUUID()}`,
            documentId: document.id,
            decision: input.decision,
            actor: input.actor,
            reason: input.reason,
            createdAt: new Date().toISOString(),
          },
        ],
        timeline: [
          ...document.timeline,
          {
            id: `evt_${crypto.randomUUID()}`,
            type: next.timelineType,
            actor: input.actor,
            timestamp: new Date().toISOString(),
            note: input.reason,
          },
        ],
      }));

      response.json({ data: { approveDocument: updated } });
      return;
    }

    if (operationName === 'BulkReviewMutation') {
      const input = bulkActionSchema.parse(variables.input) as BulkActionInput;
      const results = input.documentIds
        .map((documentId) =>
          store.updateDocument(documentId, (document) => ({
            ...document,
            status: input.action === 'approve' ? 'approved' : input.action === 'reprocess' ? 'classified' : 'needs_review',
            queue: input.action === 'approve' ? 'approval' : 'review',
            timeline: [
              ...document.timeline,
              {
                id: `evt_${crypto.randomUUID()}`,
                type: input.action === 'approve' ? 'approved' : input.action === 'reprocess' ? 'reprocessed' : 'review_assigned',
                actor: input.actor,
                timestamp: new Date().toISOString(),
                note: `Bulk action: ${input.action}`,
              },
            ],
          })),
        )
        .filter(Boolean);

      response.json({ data: { bulkReviewAction: results } });
      return;
    }

    response.status(400).json({ errors: [{ message: `Unsupported operation ${operationName}` }] });
  });

  return router;
}

