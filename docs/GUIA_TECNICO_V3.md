# Guia técnico — Personal Life Planner V3 aprimorada

> **Regra desta entrega:** a V3 original continua sendo o produto-base. O layout, as cores, a navegação, os nomes dos módulos, os dados de demonstração e os comportamentos existentes foram preservados. As mudanças foram incrementais.

## 1. Visão geral

A aplicação é uma SPA feita com React 18, TypeScript e Bun 1.5 (dev server, bundler e gerenciador de pacotes). O componente `src/App.tsx` ainda concentra o estado global e a composição das páginas. Isso não é a arquitetura final ideal, mas foi mantido nesta etapa para evitar uma reescrita arriscada que quebrasse telas já funcionais.

O trabalho de organização começa extraindo infraestrutura de baixo risco para arquivos próprios. A primeira extração foi o armazenamento de arquivos binários, agora em `src/infrastructure/storage/fileStore.ts`. A interface continua chamando as mesmas funções e usa o mesmo banco IndexedDB, nome e object store. Portanto, os arquivos já gravados pela V3 continuam no mesmo local.

## 2. Estrutura atual

```text
personal-life-planner-v2/
├── public/
│   ├── manifest.webmanifest
│   └── sw.js
├── scripts/
│   ├── build.ts
│   └── preview.ts
├── src/
│   ├── App.tsx
│   ├── bun-env.d.ts
│   ├── main.tsx
│   ├── styles.css
│   └── infrastructure/
│       ├── api/
│       │   ├── contracts.ts
│       │   └── httpClient.ts
│       └── storage/
│           └── fileStore.ts
├── docs/
│   ├── GUIA_TECNICO_V3.md
│   ├── ARQUITETURA_E_EVOLUCAO.md
│   ├── API_E_BACKEND.md
│   └── MATRIZ_REQUISITOS_V3.md
├── bunfig.toml
├── bun.lock
├── index.html
├── package.json
└── tsconfig.json
```

## 3. Entrada da aplicação

### `index.html`

Define o documento HTML, idioma, viewport, título e elemento `#root`.

### `src/main.tsx`

É o ponto de entrada:

1. importa React e `createRoot`;
2. importa `App`;
3. importa `styles.css`;
4. monta `<App />` dentro de `#root`;
5. em produção, registra `public/sw.js` quando o navegador oferece Service Worker.

O Service Worker só é registrado quando `process.env.NODE_ENV === "production"`, para não atrapalhar o ciclo de desenvolvimento do dev server do Bun.

## 4. Interface e estado: `src/App.tsx`

O arquivo contém:

- Tipos internos das entidades usadas pela V3 (`Task`, `Project`, `Note`, `Goal`, `Habit`, `Study`, `Event`, `Doc`, `Reminder`, `Annotation`, `Automation` e `State`).
- Estado inicial de demonstração.
- Leitura e migração do estado V2/V3.
- Estado React e navegação entre páginas.
- Operações de criação, edição, conclusão e remoção.
- Lógica de backup/restauração.
- Recursos de leitura em voz alta, notificações, PDF e pesquisa.
- Componentes auxiliares de interface.

### Por que ainda é grande?

A V3 foi construída como protótipo integrado e concentra muito código em um arquivo. Separar tudo de uma vez seria uma mudança extensa, difícil de verificar sem executar o build e navegar manualmente por cada módulo. Nesta entrega, a persistência de arquivos foi extraída primeiro. As próximas extrações devem ser pequenas, com verificação após cada uma.

### Como modificar com segurança

- Antes de alterar uma entidade, localize seu tipo no início de `App.tsx`.
- Confira o objeto `initial` e a função `readState`, pois ambos precisam conhecer campos novos.
- Verifique as telas que leem e escrevem a entidade.
- Verifique exportação/importação de backup.
- Não altere a chave `plp-v3-state` sem migração explícita.
- Não altere os identificadores dos bancos IndexedDB sem migração dos binários.

## 5. Estado principal e migração

A constante `STORE` usa a chave `plp-v3-state` no `localStorage`.

A função `readState()`:

1. tenta ler `plp-v3-state`;
2. se não existir, tenta ler `plp-v2-state`;
3. se não houver dados, usa `initial`;
4. interpreta o JSON;
5. preenche campos ausentes para manter compatibilidade;
6. grava o estado migrado sob a chave V3 quando veio da V2;
7. retorna o estado normalizado.

O `useEffect` que observa `data` salva o estado atualizado no `localStorage`.

**Cuidado:** `localStorage` é síncrono e tem limite de armazenamento. É adequado para o estado pequeno atual, mas não para os conteúdos binários. Não coloque blobs em JSON.

## 6. Arquivos: `fileStore.ts`

A V3 já armazena binários no IndexedDB. O módulo extraído mantém exatamente:

- banco: `personal-life-planner-files`;
- versão: `1`;
- object store: `files`;
- chave: `id`;
- valor: `{ id, blob }`.

Funções:

- `saveBlob(id, blob)`: grava ou substitui um binário;
- `getBlob(id)`: recupera o blob;
- `deleteBlob(id)`: exclui o binário;
- `allBlobs()`: lista os binários para o backup.

O helper interno `withStore` centraliza abertura, transação, tratamento de erro e fechamento do banco. Isso reduz duplicação e garante fechamento mesmo quando a operação falha.

## 7. Service Worker e offline

`public/sw.js` implementa cache básico dos recursos da aplicação. Isso permite reabrir a interface após a primeira visita, dependendo do que já foi armazenado em cache.

Não confundir:

- **cache do shell:** arquivos HTML/JS/CSS da aplicação;
- **persistência local:** dados em localStorage/IndexedDB;
- **sincronização offline:** fila de alterações e envio posterior ao servidor.

A V3 possui os dois primeiros em grau básico. Ainda não possui o terceiro.

## 8. Estilos: `styles.css`

O CSS define a identidade visual da V3: tokens de cores, fundos, superfícies, sidebar, cabeçalho, cartões, grids, formulários, modais e responsividade. Os temas por perfil são aplicados pelo estado React e por atributos/classes no documento.

Não substituir esse arquivo por um framework visual durante a evolução. Se necessário, extrair componentes e variáveis gradualmente, mantendo as classes existentes para preservar o design.

## 9. Contratos de API

`src/infrastructure/api/contracts.ts` descreve formatos genéricos para erros, paginação e sincronização. `httpClient.ts` implementa transporte HTTP genérico com:

- URL base configurável;
- bearer token opcional obtido por callback;
- JSON;
- `AbortSignal`;
- tratamento de falha de rede;
- erro estruturado para respostas não-2xx;
- suporte a `204 No Content`.

Esses arquivos não são usados pela V3 em execução e não fazem requisições. São pontos de extensão. O backend ainda precisa definir OpenAPI, autenticação, DTOs, autorização e política de conflitos.

## 10. Segurança e contas

A alternância Larissa/Pedro na V3 é separação lógica local. Não é autenticação e não oferece isolamento seguro. Os dados ficam no perfil de navegador e podem ser acessados por alguém com acesso ao mesmo perfil.

Quando existir backend:

- o servidor deve identificar o usuário pela sessão autenticada;
- nunca confiar em `owner`/`ownerId` enviado pelo cliente;
- autorizar cada operação no servidor;
- usar cookies seguros ou estratégia de sessão equivalente;
- não incluir chaves secretas no bundle frontend.

## 11. Comandos

```bash
bun install
bun run dev
bun fmt --check
bun lint
bun check
bun run build
bun run preview
```

O `bun check` executa o type checker nativo do Bun. O `bun lint` aplica as regras explícitas de `bunfig.toml` com checagem type-aware, e o `bun fmt --check` valida a formatação. O `bun run build` usa `Bun.build` sobre `index.html`, gera `dist/` e copia `public/` (service worker e manifest) para a saída; o `bun run preview` serve `dist/` com `Bun.serve`. Só considere a versão validada depois de os comandos terminarem com sucesso e de testar os fluxos principais no navegador.

## 12. Checklist para uma alteração

- [ ] A interface antiga continua com o mesmo layout?
- [ ] Os dados antigos continuam sendo lidos?
- [ ] Os novos campos possuem valor padrão/migração?
- [ ] A exportação e importação de backup continuam funcionando?
- [ ] Arquivos continuam abrindo após reiniciar o navegador?
- [ ] O tema claro e escuro continuam funcionando?
- [ ] Os dois perfis continuam separados visualmente?
- [ ] `bun fmt --check`, `bun lint`, `bun check` e `bun run build` terminam sem erros?
- [ ] Os fluxos alterados foram testados manualmente?
