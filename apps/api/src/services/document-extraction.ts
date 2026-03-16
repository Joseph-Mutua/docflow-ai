import type { ExtractedField, ShipmentDocument, ShipmentRecord } from '@docflow/shared';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function createField(
  key: string,
  label: string,
  value: string,
  confidence: number,
): ExtractedField {
  return { key, label, value, confidence };
}

export function extractDocumentFields(
  document: ShipmentDocument,
  shipment?: ShipmentRecord,
): { fields: ExtractedField[]; extractionConfidence: number } {
  if (!shipment) {
    return {
      fields: [
        createField('unresolvedReference', 'Unresolved Reference', document.fileName, 0.54),
      ],
      extractionConfidence: 0.54,
    };
  }

  switch (document.type) {
    case 'bill_of_lading':
      return {
        fields: [
          createField('billOfLadingNumber', 'B/L Number', shipment.billOfLadingNumber ?? 'Pending', 0.98),
          createField('containerNumber', 'Container', shipment.containerNumber ?? 'Pending', 0.97),
          createField('shipper', 'Shipper', shipment.shipper.name, 0.93),
          createField('consignee', 'Consignee', `${shipment.consignee.name} Distribution`, 0.79),
        ],
        extractionConfidence: 0.92,
      };
    case 'commercial_invoice':
      return {
        fields: [
          createField('invoiceNumber', 'Invoice Number', `INV-${shipment.shipmentNumber}`, 0.94),
          createField('shipmentRef', 'Shipment Ref', shipment.shipmentNumber, 0.91),
          createField('totalValueUsd', 'Total Value', formatCurrency(shipment.totalValueUsd), 0.96),
          createField('hsCode', 'HS Code', shipment.hsCodes[0] ?? 'Unknown', 0.92),
        ],
        extractionConfidence: 0.95,
      };
    case 'air_waybill':
      return {
        fields: [
          createField('awbNumber', 'AWB', shipment.awbNumber ?? 'Unknown', 0.99),
          createField('origin', 'Origin', shipment.origin, 0.93),
          createField('destination', 'Destination', shipment.destination, 0.93),
          createField('consignee', 'Consignee', shipment.consignee.name, 0.91),
        ],
        extractionConfidence: 0.94,
      };
    case 'proof_of_delivery':
      return {
        fields: [
          createField('recipientName', 'Recipient', 'Unreadable signature', 0.58),
          createField('deliveryTime', 'Delivery Time', new Date().toISOString(), 0.7),
          createField('destination', 'Destination', shipment.destination, 0.91),
        ],
        extractionConfidence: 0.66,
      };
    default:
      return {
        fields: [
          createField('shipmentRef', 'Shipment Ref', shipment.shipmentNumber, 0.83),
          createField('customer', 'Customer', shipment.customerName, 0.85),
        ],
        extractionConfidence: 0.82,
      };
  }
}

