# DocFlow AI

DocFlow AI is a reference implementation of an AI shipment document intelligence and exception-resolution workbench designed to fit the public CXTMS platform shape. It combines a React operator console, a Node.js orchestration API, shared logistics domain types, and CXTMS-style YAML module/workflow assets.

## Live demo

- Web app: https://docflow-ai-web.vercel.app/

## Overview screenshot

![DocFlow AI overview](docs/overview.png)

The project models a document-heavy logistics workflow:

1. ingest shipment documents
2. classify document type
3. extract structured fields
4. validate fields against shipment or job data
5. create exceptions when rules fail
6. route documents through human review and approval
7. publish approved results downstream

## Why this project exists

CXTMS publicly positions itself as a configurable, AI-oriented logistics platform spanning freight forwarding, ocean, air, parcel forwarding, trucking, and last-mile delivery. DocFlow AI is meant to look like a natural extension of that platform:

- document operations for B/L, AWB, invoices, packing lists, customs docs, POD, and carrier labels
- field extraction and validation against shipment data
- exception queues and approval workflows
- GraphQL-flavored app interactions
- YAML-driven module and workflow definitions
- partner-facing upload and polling endpoints

## Current feature set

### Frontend operator console

- Overview dashboard with KPI cards and mismatch summaries
- Document Inbox with row selection and bulk actions
- Review Workbench with side-by-side viewer and extracted field comparison
- Mismatch Queue for escalations and reprocessing
- Approval Center for approve-and-publish flows
- Audit Timeline for document lifecycle visibility

### Backend service layer

- REST endpoints for documents, shipments, exceptions, and partner uploads
- Graph-style endpoint for inbox/workbench queries and review mutations
- document ingestion pipeline
- heuristic document classification
- extraction pipeline with confidence scores
- shipment-aware validation rules
- exception generation
- email/Slack notification payload generation

### CXTMS-native assets

- App Module YAML for routes, permissions, components, and actions
- Workflow YAML for document lifecycle orchestration
- Public API workflow YAML for partner uploads
- GraphQL document examples used by the module

## Supported document types

- Bill of Lading
- Commercial Invoice
- Packing List
- Air Waybill
- Customs Declaration
- Proof of Delivery
- Carrier Label / Shipment Confirmation

## Repository layout

```text
.
|-- apps/
|   |-- api/                  # Node.js + Express orchestration service
|   `-- web/                  # React + TypeScript operator console
|-- packages/
|   `-- shared/               # shared domain types, contracts, and mock data
|-- modules/
|   `-- docflow-ai/           # CXTMS-style YAML app module + GraphQL docs
|-- workflows/               # lifecycle and public API workflow definitions
|-- docs/
|   `-- architecture.md       # architecture notes and deployment mapping
|-- docker-compose.yml
`-- README.md
```

## Tech stack

- React 19
- TypeScript
- Vite
- Node.js
- Express
- Zod
- pnpm workspace

## Key files

- [apps/web/src/App.tsx](/d:/WORK/cxtms/apps/web/src/App.tsx)
- [apps/web/src/lib/use-docflow-data.ts](/d:/WORK/cxtms/apps/web/src/lib/use-docflow-data.ts)
- [apps/api/src/app.ts](/d:/WORK/cxtms/apps/api/src/app.ts)
- [apps/api/src/routes/documents.ts](/d:/WORK/cxtms/apps/api/src/routes/documents.ts)
- [apps/api/src/routes/graphql.ts](/d:/WORK/cxtms/apps/api/src/routes/graphql.ts)
- [packages/shared/src/lib/domain.ts](/d:/WORK/cxtms/packages/shared/src/lib/domain.ts)
- [packages/shared/src/lib/contracts.ts](/d:/WORK/cxtms/packages/shared/src/lib/contracts.ts)
- [packages/shared/src/lib/mock-data.ts](/d:/WORK/cxtms/packages/shared/src/lib/mock-data.ts)
- [modules/docflow-ai/module.yaml](/d:/WORK/cxtms/modules/docflow-ai/module.yaml)
- [workflows/docflow-lifecycle.yaml](/d:/WORK/cxtms/workflows/docflow-lifecycle.yaml)
- [workflows/docflow-public-api.yaml](/d:/WORK/cxtms/workflows/docflow-public-api.yaml)
- [docs/architecture.md](/d:/WORK/cxtms/docs/architecture.md)

## Prerequisites

- Node.js 22+
- pnpm 10+
- PowerShell on Windows is assumed in the examples below

## Environment

The repo includes [.env.example](/d:/WORK/cxtms/.env.example):

```env
PORT=4000
VITE_API_BASE_URL=http://localhost:4000
```

You can copy it to `.env` if you want local overrides, though the current prototype does not require many environment variables.

## Installation

From the repository root:

```powershell
corepack enable
pnpm install
```



## Running the project locally

Start the API:

```powershell
pnpm dev:api
```

Start the web app in a second terminal:

```powershell
pnpm dev:web
```

Default local URLs:

- Web UI: `http://localhost:5173`
- API: `http://localhost:4000`
- API health check: `http://localhost:4000/health`

## Available scripts

From the repository root:

```powershell
pnpm dev:api
pnpm dev:web
pnpm build
pnpm test
pnpm lint
```

Package-level examples:

```powershell
pnpm --filter @docflow/api dev
pnpm --filter @docflow/api test
pnpm --filter @docflow/web dev
pnpm --filter @docflow/shared lint
```

## API surface

### REST endpoints

Base service wiring is defined in [apps/api/src/app.ts](/d:/WORK/cxtms/apps/api/src/app.ts).

- `GET /health`
- `GET /api/documents`
- `GET /api/documents/:documentId`
- `POST /api/documents/ingest`
- `POST /api/documents/:documentId/process`
- `GET /api/shipments`
- `GET /api/shipments/:shipmentId`
- `GET /api/exceptions`
- `POST /api/partners/uploads`
- `GET /api/partners/status/:documentId`

### Graph-style endpoint

- `POST /api/graphql`

Supported operations:

- `DocumentInboxQuery`
- `DocumentWorkbenchQuery`
- `ApproveDocumentMutation`
- `BulkReviewMutation`

The route implementation lives in [apps/api/src/routes/graphql.ts](/d:/WORK/cxtms/apps/api/src/routes/graphql.ts).

## Example requests

### Check API health

```powershell
Invoke-RestMethod http://localhost:4000/health
```

### Fetch the document inbox

```powershell
Invoke-RestMethod http://localhost:4000/api/documents
```

### Ingest a partner-uploaded document

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://localhost:4000/api/documents/ingest `
  -ContentType 'application/json' `
  -Body '{"filename":"BL-778812.pdf","mimeType":"application/pdf","shipmentHint":"BL-778812"}'
```

### Process an uploaded document

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://localhost:4000/api/documents/doc_001/process
```

### Query the Graph-style inbox endpoint

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://localhost:4000/api/graphql `
  -ContentType 'application/json' `
  -Body '{"operationName":"DocumentInboxQuery"}'
```

## Frontend notes

The frontend pulls data through [apps/web/src/lib/use-docflow-data.ts](/d:/WORK/cxtms/apps/web/src/lib/use-docflow-data.ts).

Important current behavior:

- it tries to call `/api/...` first
- if those calls fail, it falls back to the shared mock dataset
- this means the UI can still render even when the API is down

Current limitation:

- the Vite dev server does not yet define a proxy for `/api` to `http://localhost:4000`
- because of that, when you run the frontend on `http://localhost:5173`, browser requests to `/api/...` will not automatically hit the API unless you add a proxy or serve both behind the same origin

In practice, that means:

- the API can run correctly on port `4000`
- the web UI can run correctly on port `5173`
- the UI will fall back to mock data unless proxying is added

## Data model summary

The shared package contains the main prototype entities:

- `ShipmentRecord`
- `ShipmentDocument`
- `DocumentException`
- `ExtractedField`
- `ValidationIssue`
- `ReviewDecision`
- `TimelineEvent`
- `AnalyticsSnapshot`

See:

- [packages/shared/src/lib/domain.ts](/d:/WORK/cxtms/packages/shared/src/lib/domain.ts)
- [packages/shared/src/lib/contracts.ts](/d:/WORK/cxtms/packages/shared/src/lib/contracts.ts)
- [packages/shared/src/lib/mock-data.ts](/d:/WORK/cxtms/packages/shared/src/lib/mock-data.ts)

## Workflow mapping

The prototype models these document lifecycle stages:

1. `DocumentReceived`
2. `ExtractionCompleted`
3. `ValidationFailed`
4. `NeedsHumanReview`
5. `Approved`
6. `PublishToOrder`

Workflow assets:

- [workflows/docflow-lifecycle.yaml](/d:/WORK/cxtms/workflows/docflow-lifecycle.yaml)
- [workflows/docflow-public-api.yaml](/d:/WORK/cxtms/workflows/docflow-public-api.yaml)

## App module mapping

The CXTMS-style module definition includes:

- route configuration
- permissions
- page/component declarations
- data-grid and split-pane review configuration
- mutation actions for approve and bulk review
- entity extension fields for extracted metadata and scores

See [modules/docflow-ai/module.yaml](/d:/WORK/cxtms/modules/docflow-ai/module.yaml).

## Testing

Current automated coverage is focused on backend service logic:

- document classification tests
- document validation tests

Run:

```powershell
pnpm --filter @docflow/api test
```

Relevant files:

- [apps/api/src/services/document-classifier.test.ts](/d:/WORK/cxtms/apps/api/src/services/document-classifier.test.ts)
- [apps/api/src/services/document-validation.test.ts](/d:/WORK/cxtms/apps/api/src/services/document-validation.test.ts)

## Docker and local composition

The repo includes:

- [docker-compose.yml](/d:/WORK/cxtms/docker-compose.yml)
- [apps/api/Dockerfile](/d:/WORK/cxtms/apps/api/Dockerfile)
- [apps/web/Dockerfile](/d:/WORK/cxtms/apps/web/Dockerfile)

These are lightweight local scaffolds for containerized development. They are useful as a starting point, but this repository is still a prototype and not yet production-hardened.

## Known limitations

- The backend uses in-memory data; nothing persists across restarts.
- OCR, classification, and extraction are simulated with heuristics and seeded mock data.
- The frontend currently falls back to mock data when `/api` is unreachable.
- The Vite dev server does not yet proxy `/api` to the backend.
- Docker support is scaffold-level, not production-ready.
- There is no real authentication, tenant isolation, object storage, or database backing yet.

## Next logical improvements

- Add a Vite proxy or shared gateway so the web app talks to the live API during local development
- Replace in-memory storage with Postgres and object storage
- Add real OCR/LLM provider abstractions
- Persist review decisions and audit events
- Add authentication and role-aware route guards
- Add end-to-end tests for ingest -> process -> approve flows

## Related documentation

- [docs/architecture.md](/d:/WORK/cxtms/docs/architecture.md)
