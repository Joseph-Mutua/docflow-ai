import type { ShipmentDocument, ShipmentRecord, ValidationIssue } from '@docflow/shared';

function issue(
  id: string,
  fieldKey: string,
  ruleId: string,
  message: string,
  severity: ValidationIssue['severity'],
  expectedValue?: string,
  actualValue?: string,
): ValidationIssue {
  return {
    id,
    fieldKey,
    ruleId,
    message,
    severity,
    expectedValue,
    actualValue,
  };
}

export function validateDocument(
  document: ShipmentDocument,
  shipment?: ShipmentRecord,
): { issues: ValidationIssue[]; validationScore: number } {
  if (!shipment) {
    return {
      issues: [
        issue(
          `val_${crypto.randomUUID()}`,
          'shipmentRef',
          'shipment-link-required',
          'Document is not linked to a shipment or order',
          'blocking',
        ),
      ],
      validationScore: 0.2,
    };
  }

  const issues: ValidationIssue[] = [];
  const fieldMap = new Map(document.extractedFields.map((field) => [field.key, field]));

  const consignee = fieldMap.get('consignee');
  if (consignee && consignee.value !== shipment.consignee.name) {
    issues.push(
      issue(
        `val_${crypto.randomUUID()}`,
        'consignee',
        'party-name-match',
        'Consignee does not match shipment master data',
        'warning',
        shipment.consignee.name,
        consignee.value,
      ),
    );
  }

  const totalValue = fieldMap.get('totalValueUsd');
  if (totalValue && totalValue.value !== shipment.totalValueUsd.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })) {
    issues.push(
      issue(
        `val_${crypto.randomUUID()}`,
        'totalValueUsd',
        'invoice-value-check',
        'Invoice value differs from shipment financials',
        'warning',
        shipment.totalValueUsd.toFixed(2),
        totalValue.value,
      ),
    );
  }

  const recipient = fieldMap.get('recipientName');
  if (document.type === 'proof_of_delivery' && recipient?.value === 'Unreadable signature') {
    issues.push(
      issue(
        `val_${crypto.randomUUID()}`,
        'recipientName',
        'pod-recipient-readable',
        'Recipient signature could not be read confidently',
        'blocking',
      ),
    );
  }

  const averageConfidence =
    document.extractedFields.reduce((sum, field) => sum + field.confidence, 0) /
    Math.max(document.extractedFields.length, 1);

  const validationScore = Math.max(0, Math.min(1, averageConfidence - issues.length * 0.12));

  return { issues, validationScore };
}

