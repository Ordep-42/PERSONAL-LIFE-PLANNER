# Ambiente de desenvolvimento dentro de um contêiner (Dev Container).
# Veio do app do grupo (V3) e foi adaptado: Node 26 e pnpm, que são os deste projeto.
FROM node:26-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    git \
    less \
    openssh-client \
    procps \
    sudo \
  && rm -rf /var/lib/apt/lists/* \
  && echo "node ALL=(root) NOPASSWD:ALL" > /etc/sudoers.d/node \
  && chmod 0440 /etc/sudoers.d/node \
  && npm install -g pnpm@12.30.1

RUN mkdir -p /workspace/node_modules /home/node/.local/share/pnpm \
  && chown -R node:node /workspace /home/node/.local

WORKDIR /workspace
USER node
