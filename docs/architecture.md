# DocFlow AI Architecture

## Product slice

DocFlow AI targets shipment-adjacent attachments and document entities across freight forwarding, ocean, air, parcel forwarding, and last-mile. The reference workflow is:

1. `DocumentReceived`
2. `ExtractionCompleted`
3. `ValidationFailed` or `Approved`
4. `NeedsHumanReview`
5. `PublishToOrder`

## Services

- `doc-ingest-service`: partner uploads, mailbox ingestion, mobile capture intake
- `doc-classification-service`: filename/mime heuristics or model-backed type detection
- `doc-extraction-service`: OCR + model extraction with field confidence scores
- `doc-validation-service`: shipment-aware rules engine and mismatch detection
- `exception-orchestrator`: creates review records, assignments, and alerts
- `notification-service`: email and Slack notifications for blocking exceptions

## Platform mapping

- Attachments map to `ShipmentDocument` records with `customValues` used like CXTMS `jsonb` custom fields.
- GraphQL-style queries and mutations back the YAML App Module actions.
- Workflow YAML models asynchronous state transitions and public API workflows.
- Audit history is represented as timeline events that can be mirrored to S3-backed audit sinks.

## Deployment notes

- Intended packaging is Kubernetes/Helm aligned, but this repo includes `docker-compose.yml` for local composition.
- The API is stateless and uses in-memory data for the prototype; a production variant should swap in Postgres for documents/exceptions and object storage for attachments/previews.
- Model providers should stay behind an extraction abstraction so OCR/LLM vendors can be changed per customer or tenant.

