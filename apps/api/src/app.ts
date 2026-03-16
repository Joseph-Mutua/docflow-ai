import cors from 'cors';
import express from 'express';

import { createDocumentRouter } from './routes/documents';
import { createExceptionRouter } from './routes/exceptions';
import { createGraphqlRouter } from './routes/graphql';
import { createPartnerRouter } from './routes/partners';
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
  app.use('/api/exceptions', createExceptionRouter(store));
  app.use('/api/graphql', createGraphqlRouter(store));
  app.use('/api/partners', createPartnerRouter(store));
  app.use('/api/shipments', createShipmentRouter(store));

  return app;
}
