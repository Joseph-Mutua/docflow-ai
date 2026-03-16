import {
  analytics as seedAnalytics,
  documents as seedDocuments,
  exceptions as seedExceptions,
  shipments as seedShipments,
  type DocumentException,
  type ShipmentDocument,
  type ShipmentRecord,
} from '@docflow/shared';

export interface Store {
  listDocuments(): ShipmentDocument[];
  getDocument(documentId: string): ShipmentDocument | undefined;
  listShipments(): ShipmentRecord[];
  getShipment(shipmentId: string): ShipmentRecord | undefined;
  listExceptions(): DocumentException[];
  getAnalytics(): typeof seedAnalytics;
}

export function createStore(): Store {
  const documents = structuredClone(seedDocuments);
  const shipments = structuredClone(seedShipments);
  const exceptions = structuredClone(seedExceptions);
  const analytics = structuredClone(seedAnalytics);

  return {
    listDocuments: () => documents,
    getDocument: (documentId) => documents.find((document) => document.id === documentId),
    listShipments: () => shipments,
    getShipment: (shipmentId) => shipments.find((shipment) => shipment.id === shipmentId),
    listExceptions: () => exceptions,
    getAnalytics: () => analytics,
  };
}

