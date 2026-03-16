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
        }
      })
      .catch(() => {
        setState(fallbackState);
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}

