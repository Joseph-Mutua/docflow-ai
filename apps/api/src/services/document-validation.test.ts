import test from 'node:test';
import assert from 'node:assert/strict';

import { documents, shipments } from '@docflow/shared';

import { validateDocument } from './document-validation';

test('validateDocument returns mismatch issues when extracted values differ', () => {
  const document = documents[0];
  const shipment = shipments[0];
  const result = validateDocument(document, shipment);

  assert.equal(result.issues.length, 1);
  assert.equal(result.issues[0]?.fieldKey, 'consignee');
  assert.ok(result.validationScore < 1);
});

test('validateDocument blocks unlinked documents', () => {
  const result = validateDocument(
    {
      ...documents[0],
      id: 'doc_unlinked',
      linkedShipmentId: undefined,
      extractedFields: [],
    },
    undefined,
  );

  assert.equal(result.issues[0]?.severity, 'blocking');
});

