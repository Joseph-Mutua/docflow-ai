import type { DocumentException, ShipmentDocument } from '@docflow/shared';

export function createExceptionsForDocument(document: ShipmentDocument): DocumentException[] {
  return document.validationIssues.map((issue) => ({
    id: `exc_${crypto.randomUUID()}`,
    documentId: document.id,
    shipmentId: document.linkedShipmentId ?? 'unlinked',
    title: `${issue.fieldKey} requires review`,
    description: issue.message,
    severity: issue.severity,
    status: 'open',
    assignedTo: issue.severity === 'blocking' ? 'ops-escalation' : 'doc-review',
    category:
      issue.ruleId.includes('value')
        ? 'financial'
        : issue.ruleId.includes('party') || issue.ruleId.includes('match')
          ? 'entity_match'
          : issue.ruleId.includes('signature') || issue.ruleId.includes('required')
            ? 'missing_data'
            : 'compliance',
    createdAt: new Date().toISOString(),
  }));
}
