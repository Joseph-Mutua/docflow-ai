# DocFlow AI

DocFlow AI is a greenfield reference implementation of an AI shipment document intelligence and exception-resolution workbench designed to map cleanly onto the public CXTMS platform model.

The repository is organized as a pnpm workspace:

- `apps/web`: React + TypeScript operator console
- `apps/api`: Node.js orchestration and API layer
- `packages/shared`: shared domain types, mock data, and contracts
- `modules/docflow-ai`: CXTMS-style App Module assets
- `workflows`: workflow definitions for document lifecycle automation

## Core capabilities

- Shipment document intake for B/L, AWB, invoices, customs docs, POD, and carrier labels
- AI-assisted classification, extraction, validation, and exception creation
- Review workbench with field-by-field mismatch visualization and audit history
- Approval center, bulk actions, and partner-facing upload/status endpoints
- CXTMS-native YAML module definitions and workflow assets

## Local structure

- `docker-compose.yml`: local web + API composition
- `docs/architecture.md`: service map, data model, and CXTMS integration notes
- `apps/api/src/routes/graphql.ts`: GraphQL-flavored surface for configurable module actions
- `modules/docflow-ai/module.yaml`: App Module metadata, routes, components, and permissions

## Development

- `pnpm install`
- `pnpm dev:api`
- `pnpm dev:web`
- `pnpm --filter @docflow/api test`
