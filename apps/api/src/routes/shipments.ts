import { Router } from 'express';

import type { Store } from '../data/store';

export function createShipmentRouter(store: Store) {
  const router = Router();

  router.get('/', (_request, response) => {
    response.json({ shipments: store.listShipments() });
  });

  router.get('/:shipmentId', (request, response) => {
    const shipment = store.getShipment(request.params.shipmentId);

    if (!shipment) {
      response.status(404).json({ message: 'Shipment not found' });
      return;
    }

    response.json({
      shipment,
      documents: store
        .listDocuments()
        .filter((document) => document.linkedShipmentId === shipment.id),
      exceptions: store
        .listExceptions()
        .filter((item) => item.shipmentId === shipment.id),
    });
  });

  return router;
}

