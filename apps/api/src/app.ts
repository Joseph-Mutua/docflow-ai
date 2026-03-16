import cors from 'cors';
import express from 'express';

import { createDocumentRouter } from './routes/documents';
import { createShipmentRouter } from './routes/shipments';
import { createStore } from './data/store';

export function createApp() {
  const app = express();
  const store = createStore();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok', service: 'docflow-api' });
  });

  app.use('/api/documents', createDocumentRouter(store));
  app.use('/api/shipments', createShipmentRouter(store));

  return app;
}

