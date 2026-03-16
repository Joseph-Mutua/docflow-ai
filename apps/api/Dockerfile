FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/src apps/api/src
COPY packages/shared/src packages/shared/src

RUN corepack enable

CMD ["node", "--watch", "apps/api/src/server.ts"]

