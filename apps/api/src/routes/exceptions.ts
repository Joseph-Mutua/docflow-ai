import { Router } from 'express';

import type { Store } from '../data/store';

export function createExceptionRouter(store: Store) {
  const router = Router();

  router.get('/', (_request, response) => {
    response.json({ exceptions: store.listExceptions() });
  });

  return router;
}

