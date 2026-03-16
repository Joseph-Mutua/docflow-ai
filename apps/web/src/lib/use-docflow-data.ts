import { useEffect, useState } from 'react';

import {
  analytics as fallbackAnalytics,
  documents as fallbackDocuments,
  exceptions as fallbackExceptions,
  shipments as fallbackShipments,
  type AnalyticsSnapshot,
  type DocumentException,
  type ShipmentDocument,
  type ShipmentRecord,
} from '@docflow/shared';

interface DocflowDataState {
  documents: ShipmentDocument[];
  shipments: ShipmentRecord[];
  exceptions: DocumentException[];
  analytics: AnalyticsSnapshot;
}

const fallbackState: DocflowDataState = {
  documents: fallbackDocuments,
  shipments: fallbackShipments,
  exceptions: fallbackExceptions,
  analytics: fallbackAnalytics,
};

export function useDocflowData() {
  const [state, setState] = useState<DocflowDataState>(fallbackState);
  const [remoteAvailable, setRemoteAvailable] = useState(false);

  useEffect(() => {
    let active = true;

    fetch('/api/documents')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load DocFlow data');
        }

        return response.json() as Promise<DocflowDataState>;
      })
      .then((data) => {
        if (active) {
          setState(data);
          setRemoteAvailable(true);
        }
      })
      .catch(() => {
        setState(fallbackState);
        setRemoteAvailable(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function runReviewAction(
    documentId: string,
    decision: 'approve' | 'reprocess' | 'escalate',
    reason: string,
  ) {
    if (remoteAvailable) {
      try {
        const response = await fetch('/api/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            operationName: 'ApproveDocumentMutation',
            variables: {
              input: {
                documentId,
                decision,
                actor: 'docflow.operator',
                reason,
              },
            },
          }),
        });

        if (!response.ok) {
          throw new Error('Review action failed');
        }

        const result = (await response.json()) as {
          data?: { approveDocument?: ShipmentDocument };
        };

        if (result.data?.approveDocument) {
          setState((current) => ({
            ...current,
            documents: current.documents.map((item) =>
              item.id === documentId ? result.data!.approveDocument! : item,
            ),
          }));
          return;
        }
      } catch {
        setRemoteAvailable(false);
      }
    }

    setState((current) => ({
      ...current,
      documents: current.documents.map((document) =>
        document.id === documentId
          ? {
              ...document,
              status:
                decision === 'approve'
                  ? 'approved'
                  : decision === 'reprocess'
                    ? 'classified'
                    : 'needs_review',
              queue: decision === 'approve' ? 'approval' : 'review',
            }
          : document,
      ),
    }));
  }

  return {
    ...state,
    approveDocument: (documentId: string) =>
      runReviewAction(documentId, 'approve', 'Approved from Approval Center'),
    reprocessDocument: (documentId: string) =>
      runReviewAction(documentId, 'reprocess', 'Reprocess requested from Mismatch Queue'),
    escalateDocument: (documentId: string) =>
      runReviewAction(documentId, 'escalate', 'Escalated from Mismatch Queue'),
  };
}
