# DocFlow AI

DocFlow AI is a greenfield reference implementation of an AI shipment document intelligence and exception-resolution workbench designed to map cleanly onto the public CXTMS platform model.

The repository is organized as a pnpm workspace:

- `apps/web`: React + TypeScript operator console
- `apps/api`: Node.js orchestration and API layer
- `packages/shared`: shared domain types, mock data, and contracts
- `modules/docflow-ai`: CXTMS-style App Module assets
- `workflows`: workflow definitions for document lifecycle automation

