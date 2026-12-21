# Imagem de produção do Personal Life Planner (app web).
#
# Equivale ao Dockerfile do app do grupo (V3), que servia arquivos estáticos pelo Nginx.
# Aqui o app é Next.js, que tem servidor próprio: por isso não há Nginx.
#
# Construir e rodar (na raiz do projeto):
#   docker compose --project-directory . -f infra/docker-compose.yml --profile app up -d --build
# Depois abra http://localhost:8080
#
# ATENÇÃO: ainda não testado com Docker (a máquina onde foi escrito não tem Docker).

FROM node:26-alpine AS base
WORKDIR /app
# A mesma versão do pnpm que está no package.json (campo packageManager).
RUN npm install -g pnpm@12.30.1

# 1) Dependências: copia só os package.json primeiro, para o Docker reaproveitar esta etapa
#    enquanto as dependências não mudarem.
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/db/package.json packages/db/
RUN pnpm install --frozen-lockfile

# 2) Build: gera a pasta .next/standalone (ver next.config.ts).
FROM deps AS build
COPY . .
ENV NEXT_OUTPUT=standalone
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @planner/web build

# 3) Execução: só o que o app precisa para rodar, com usuário sem privilégios.
FROM node:26-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
