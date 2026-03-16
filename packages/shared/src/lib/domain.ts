export type DocumentType =
  | 'bill_of_lading'
  | 'commercial_invoice'
  | 'packing_list'
  | 'air_waybill'
  | 'customs_declaration'
  | 'proof_of_delivery'
  | 'carrier_label'
  | 'unknown';

export type DocumentStatus =
  | 'uploaded'
  | 'classified'
  | 'extracted'
  | 'validated'
  | 'needs_review'
  | 'approved'
  | 'published';

export type Priority = 'critical' | 'high' | 'medium' | 'low';

export type ExceptionSeverity = 'blocking' | 'warning' | 'info';

export type QueueType = 'inbox' | 'review' | 'mismatch' | 'approval';

export interface LinkedEntityRef {
  id: string;
  type: 'shipment' | 'order' | 'job' | 'commodity' | 'charge' | 'contact' | 'attachment';
  code: string;
  label: string;
}

export interface ShipmentParty {
  name: string;
  address: string;
  countryCode: string;
}

export interface ShipmentRecord {
  id: string;
  shipmentNumber: string;
  mode: 'ocean' | 'air' | 'truck' | 'parcel';
  customerName: string;
  origin: string;
  destination: string;
  eta: string;
  containerNumber?: string;
  awbNumber?: string;
  billOfLadingNumber?: string;
  houseReference?: string;
  totalValueUsd: number;
  currency: string;
  shipper: ShipmentParty;
  consignee: ShipmentParty;
  commodityDescriptions: string[];
  hsCodes: string[];
}

export interface ExtractedField {
  key: string;
  label: string;
  value: string;
  confidence: number;
  sourceText?: string;
  matchedEntityId?: string;
}

export interface ValidationIssue {
  id: string;
  fieldKey: string;
  severity: ExceptionSeverity;
  message: string;
  expectedValue?: string;
  actualValue?: string;
  ruleId: string;
}

export interface TimelineEvent {
  id: string;
  type:
    | 'uploaded'
    | 'classified'
    | 'extracted'
    | 'validated'
    | 'review_assigned'
    | 'approved'
    | 'published'
    | 'reprocessed'
    | 'notification_sent';
  actor: string;
  timestamp: string;
  note: string;
}

export interface ReviewDecision {
  id: string;
  documentId: string;
  decision: 'approve' | 'reprocess' | 'escalate' | 'reject';
  actor: string;
  reason: string;
  createdAt: string;
}

export interface DocumentException {
  id: string;
  documentId: string;
  shipmentId: string;
  title: string;
  description: string;
  severity: ExceptionSeverity;
  status: 'open' | 'assigned' | 'resolved';
  assignedTo?: string;
  category: 'entity_match' | 'compliance' | 'financial' | 'missing_data' | 'duplicate';
  createdAt: string;
}

export interface ShipmentDocument {
  id: string;
  fileName: string;
  receivedAt: string;
  source: 'portal_upload' | 'email_ingest' | 'partner_api' | 'mobile_capture';
  type: DocumentType;
  status: DocumentStatus;
  priority: Priority;
  queue: QueueType;
  classifierConfidence: number;
  extractionConfidence: number;
  validationScore: number;
  linkedShipmentId?: string;
  linkedEntities: LinkedEntityRef[];
  tags: string[];
  extractedFields: ExtractedField[];
  validationIssues: ValidationIssue[];
  timeline: TimelineEvent[];
  decisions: ReviewDecision[];
  customValues: Record<string, string | number | boolean | null>;
}

export interface AnalyticsSnapshot {
  autoApprovalRate: number;
  extractionAccuracy: number;
  exceptionRate: number;
  touchlessPublished: number;
  documentsToday: number;
  byType: Array<{ type: DocumentType; count: number }>;
  mismatchCategories: Array<{ label: string; count: number }>;
}

