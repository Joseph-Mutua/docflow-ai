import type {
  AnalyticsSnapshot,
  DocumentException,
  ReviewDecision,
  ShipmentDocument,
  ShipmentRecord,
} from './domain';

export interface DocumentListResponse {
  documents: ShipmentDocument[];
  shipments: ShipmentRecord[];
  exceptions: DocumentException[];
  analytics: AnalyticsSnapshot;
}

export interface ReviewActionInput {
  documentId: string;
  decision: ReviewDecision['decision'];
  actor: string;
  reason: string;
}

export interface BulkActionInput {
  documentIds: string[];
  action: 'approve' | 'reprocess' | 'escalate';
  actor: string;
}

export interface PartnerUploadInput {
  filename: string;
  mimeType: string;
  shipmentHint?: string;
  externalReference?: string;
}

