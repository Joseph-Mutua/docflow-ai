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
  addDocument(document: ShipmentDocument): ShipmentDocument;
  updateDocument(documentId: string, updater: (document: ShipmentDocument) => ShipmentDocument): ShipmentDocument | undefined;
  listShipments(): ShipmentRecord[];
  getShipment(shipmentId: string): ShipmentRecord | undefined;
  findShipmentByHint(hint: string): ShipmentRecord | undefined;
  listExceptions(): DocumentException[];
  addExceptions(items: DocumentException[]): DocumentException[];
  replaceExceptionsForDocument(documentId: string, items: DocumentException[]): DocumentException[];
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
    addDocument: (document) => {
      documents.unshift(document);
      return document;
    },
    updateDocument: (documentId, updater) => {
      const index = documents.findIndex((document) => document.id === documentId);
      if (index < 0) {
        return undefined;
      }

      documents[index] = updater(documents[index]);
      return documents[index];
    },
    listShipments: () => shipments,
    getShipment: (shipmentId) => shipments.find((shipment) => shipment.id === shipmentId),
    findShipmentByHint: (hint) =>
      shipments.find((shipment) =>
        [
          shipment.shipmentNumber,
          shipment.awbNumber,
          shipment.billOfLadingNumber,
          shipment.containerNumber,
          shipment.houseReference,
        ]
          .filter(Boolean)
          .some((candidate) => candidate?.toLowerCase().includes(hint.toLowerCase())),
      ),
    listExceptions: () => exceptions,
    addExceptions: (items) => {
      exceptions.unshift(...items);
      return items;
    },
    replaceExceptionsForDocument: (documentId, items) => {
      const remaining = exceptions.filter((item) => item.documentId !== documentId);
      exceptions.splice(0, exceptions.length, ...items, ...remaining);
      return items;
    },
    getAnalytics: () => analytics,
  };
}
