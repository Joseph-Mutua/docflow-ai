import test from 'node:test';
import assert from 'node:assert/strict';

import { classifyDocument } from './document-classifier';

test('classifyDocument detects bill of lading patterns', () => {
  const result = classifyDocument('BL-778812.pdf', 'application/pdf');

  assert.equal(result.type, 'bill_of_lading');
  assert.equal(result.queue, 'review');
  assert.ok(result.confidence >= 0.9);
});

test('classifyDocument falls back to unknown for unmatched files', () => {
  const result = classifyDocument('scan-001.bin', 'application/octet-stream');

  assert.equal(result.type, 'unknown');
  assert.equal(result.queue, 'inbox');
});

