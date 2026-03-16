import type { DocumentType, Priority, QueueType } from '@docflow/shared';

export interface ClassificationResult {
  type: DocumentType;
  confidence: number;
  priority: Priority;
  queue: QueueType;
}

const rules: Array<{
  type: DocumentType;
  patterns: RegExp[];
  confidence: number;
  priority: Priority;
  queue: QueueType;
}> = [
  {
    type: 'bill_of_lading',
    patterns: [/\bbol\b/i, /\bbill[-_ ]of[-_ ]lading\b/i, /\bbl[-_ ]?\d+/i],
    confidence: 0.98,
    priority: 'high',
    queue: 'review',
  },
  {
    type: 'air_waybill',
    patterns: [/\bawb\b/i, /\bair[-_ ]waybill\b/i, /\d{3}-\d{8}/],
    confidence: 0.97,
    priority: 'high',
    queue: 'review',
  },
  {
    type: 'commercial_invoice',
    patterns: [/\binvoice\b/i, /\bcommercial[-_ ]invoice\b/i],
    confidence: 0.95,
    priority: 'critical',
    queue: 'approval',
  },
  {
    type: 'packing_list',
    patterns: [/\bpacking[-_ ]list\b/i],
    confidence: 0.93,
    priority: 'medium',
    queue: 'review',
  },
  {
    type: 'customs_declaration',
    patterns: [/\bcustoms\b/i, /\baes\b/i, /\bdeclaration\b/i],
    confidence: 0.94,
    priority: 'critical',
    queue: 'review',
  },
  {
    type: 'proof_of_delivery',
    patterns: [/\bpod\b/i, /\bproof[-_ ]of[-_ ]delivery\b/i, /\bdelivered\b/i],
    confidence: 0.88,
    priority: 'medium',
    queue: 'inbox',
  },
  {
    type: 'carrier_label',
    patterns: [/\blabel\b/i, /\bshipping[-_ ]label\b/i],
    confidence: 0.87,
    priority: 'low',
    queue: 'inbox',
  },
];

export function classifyDocument(fileName: string, mimeType: string): ClassificationResult {
  const searchableText = `${fileName} ${mimeType}`;

  const match = rules.find((rule) =>
    rule.patterns.some((pattern) => pattern.test(searchableText)),
  );

  if (!match) {
    return {
      type: 'unknown',
      confidence: 0.5,
      priority: 'low',
      queue: 'inbox',
    };
  }

  return {
    type: match.type,
    confidence: match.confidence,
    priority: match.priority,
    queue: match.queue,
  };
}

