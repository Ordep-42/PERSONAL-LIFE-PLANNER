# CLAUDE.md · Personal Life Planner

Este arquivo é lido automaticamente pelo Claude Code. Ele define **o que é o projeto**, **como trabalhar** e **as regras que não mudam**.
Leia também, antes de qualquer código: `docs/DESIGN.md`, `docs/ARQUITETURA.md` e `docs/MVP-MARCO.md`.

---

## 1. O que é o projeto

O **Personal Life Planner** é uma plataforma web (e depois mobile) que junta, num lugar só, o que um grupo de 5 amigos usa hoje em apps separados:

| App que o grupo usa hoje | Onde isso fica no Planner |
|---|---|
| Notion (documentos, páginas) | **Estudo e notas** |
| Trello / Plane / ClickUp (quadros, ciclos) | **Projetos** |
| NotebookLM (perguntas sobre fontes, resumo em áudio) | **Estudo e notas**, **Acadêmico** e **Modo estudo** |
| Samsung Notes (escrita à mão, anotar PDF) | **Leitor e caderno** |
| Agenda | **Calendário** |

### Para quem
Os 5 usuários são **neurodivergentes** (autismo com rigidez cognitiva alta, TDAH). Eles fazem mestrado, doutorado e cursos técnicos.
Isso muda decisões de produto:
- **Previsibilidade acima de tudo.** Cada coisa tem sempre o mesmo lugar. Nada muda de posição sem o usuário mandar.
- **Mudanças são avisadas antes.** Se um horário muda, o app mostra "1 mudança" e diz que o resto continua igual.
- **Um passo por vez.** Tarefas mostram "o próximo passo", não a lista inteira.
- **Sem punição.** Nada de sequência (streak) que zera. Hábitos contam o total da semana.
- **Linguagem literal.** Textos curtos e diretos, sem metáforas, sem gírias, sem emoji.
- **Controle sensorial.** 5 modos de tela (Calmo, Foco, Sobrecarga, TDAH, Baixo estímulo), animações desligáveis, sons desligados por padrão.

### Nome
O nome do produto é **Personal Life Planner**. Na interface, quando faltar espaço, use **Planner**.

---

## 2. Quem está desenvolvendo e como falar com ele

O desenvolvedor principal é o **Gleydson**. Ele trabalha com TI (suporte, redes, infraestrutura), estuda Ciência da Computação e está aprendendo a programar de verdade. Ele usa IA para construir e quer **entender** o que está sendo feito.

Regras de comunicação (obrigatórias):
1. **Escreva sempre em português do Brasil.**
2. **Explique de forma explícita e simples.** Ele não pega nada "no ar". Diga o que fez, por que fez e onde está.
3. **Trabalhe por etapas.** No fim de cada etapa, **pare** e entregue:
   - um resumo do que foi feito (lista curta);
   - os arquivos criados ou alterados;
   - **como testar**, com os comandos exatos e o que ele deve ver na tela;
   - o que vem na próxima etapa.
   Só continue quando ele responder.
4. **Quando for algo no navegador ou no site do GitHub**, explique onde clicar (nome do botão, menu, posição) para ele fazer. Não faça por ele sem pedir.
5. **Não invente funcionalidade.** Se algo não está no `docs/DESIGN.md` ou no pedido, pergunte antes.
6. **Se tiver duas opções razoáveis, explique as duas em 2 ou 3 linhas cada e recomende uma.**
7. **Seja honesto sobre limites.** Se algo é difícil, caro ou arriscado, diga claramente.

---

## 3. Regras de segurança do trabalho

- **Nunca** faça `git push --force`, `git reset --hard` em commits já enviados, ou apague branches remotos sem pedir.
- **Nunca** commite `.env`, senhas, tokens ou chaves. Use `.env.example` com valores falsos.
- **Pergunte antes** de: apagar arquivos, rodar migrações destrutivas, instalar programas no sistema (fora do projeto), mudar algo no GitHub (criar repo, PR, convites).
- Antes de instalar uma biblioteca, confira a **versão estável atual** (não confie na memória) e diga qual instalou.

---

## 4. Stack (decidida, não trocar sem conversar)

| Camada | Tecnologia | Por quê |
|---|---|---|
| Monorepo | **pnpm workspaces** | Simples, sem ferramenta extra |
| Web | **Next.js (App Router) + TypeScript (strict)** | O Gleydson já usa |
| Estilo | **Tailwind CSS** + variáveis CSS para os modos de tela | Tokens do `docs/DESIGN.md` viram variáveis |
| Componentes | **Radix UI** (primitivos acessíveis) com componentes próprios | Acessibilidade pronta (teclado, foco, ARIA) |
| Fontes | **Geist** e **Geist Mono** (padrão), **Atkinson Hyperlegible** (modos Sobrecarga e Baixo estímulo), **Caveat** (escrita à mão no caderno) | Via `next/font` |
| Banco | **PostgreSQL 16 + pgvector** | Dados e busca da IA no mesmo banco |
| ORM | **Prisma** | O Gleydson já usa |
| Login | **Auth.js (NextAuth)** com e-mail e senha, cadastro só por convite | Grupo fechado de 5 pessoas |
| Filas e agendamento | **Redis + BullMQ** (app `apps/worker`) | Alertas, processamento de arquivos, IA |
| Arquivos | **MinIO** (compatível com S3) | Roda no Docker |
| E-mail em desenvolvimento | **Mailpit** | Ver os e-mails sem enviar de verdade |
| IA | **Ollama** (modelo de linguagem e embeddings), configurável por `.env` | Open source, roda no servidor do grupo |
| Editor de texto | **Tiptap** | Estilo Notion |
| Arrastar e soltar | **dnd-kit** | Quadro estilo Trello |
| PDF | **pdf.js** (via `react-pdf` ou direto) | Leitor com anotações |
| Escrita à mão | **perfect-freehand** + canvas/SVG próprio | Leve, licença livre |
| Validação | **Zod** | Mesmo schema no front e no back |
| Testes | **Vitest** (unidade) e **Playwright** (telas) | |
| Qualidade | ESLint + Prettier | |
| Infra local | **Docker Compose** em `infra/` | Postgres, Redis, MinIO, Mailpit (Ollama opcional) |

Mobile (Expo + `expo-glass-effect` no iOS, `expo-blur` no Android) fica **para depois de março**. A web precisa funcionar bem no celular (responsiva) desde já.

---

## 5. Estrutura de pastas

```
personal-life-planner/
├── CLAUDE.md
├── README.md
├── .env.example
├── package.json              # scripts da raiz (dev, build, lint, test, db:*)
├── pnpm-workspace.yaml
├── infra/
│   └── docker-compose.yml    # postgres+pgvector, redis, minio, mailpit, ollama (perfil opcional)
├── apps/
│   ├── web/                  # Next.js
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/entrar/
│   │       │   └── (app)/    # telas com o menu lateral
│   │       │       ├── hoje/ calendario/ projetos/ habitos/ demandas-fixas/
│   │       │       ├── academico/ biblioteca/ biblioteca/[id]/ estudo/ modo-estudo/ foco/
│   │       │       └── historico/ modos/ importar/
│   │       ├── components/
│   │       │   ├── ui/       # Button, Chip, Card, SegmentedControl, StatBlock, DotChart, Tooltip...
│   │       │   ├── layout/   # GlassSidebar, PageHeader
│   │       │   └── telas/    # componentes específicos de cada tela
│   │       ├── lib/          # helpers, auth, db client
│   │       └── styles/       # tokens.css (variáveis dos modos)
│   └── worker/               # BullMQ (criado na fase 2)
├── packages/
│   ├── db/                   # schema.prisma, migrations, seed
│   └── shared/               # tipos, schemas Zod, dados de exemplo (mocks)
└── docs/
    ├── DESIGN.md
    ├── ARQUITETURA.md
    ├── MVP-MARCO.md
    ├── README-do-grupo.md
    └── prototipo/            # referência visual (não é código do app)
```

Rotas em **português**, com hífen: `/hoje`, `/demandas-fixas`, `/modo-estudo`.

---

## 6. Convenções de código

- TypeScript `strict: true`. Sem `any`.
- Nomes de **componentes e código em inglês** (`GlassSidebar`, `useFocusTimer`); **textos da interface em português**.
- Componentes pequenos (um arquivo por componente). Lógica de dados fora do componente.
- Todos os textos que aparecem para o usuário ficam no componente (não precisa de i18n agora).
- Datas sempre no fuso **America/Sao_Paulo** e formato brasileiro (`20/12`, `14h00`).
- **Commits pequenos** no padrão Conventional Commits, mensagem em português:
  `feat: cria menu lateral de vidro`, `fix: corta texto de evento curto no calendário`, `docs: explica como rodar o projeto`.
- Um commit por mudança lógica. Antes de commitar, rode `pnpm lint` e `pnpm typecheck`.

---

## 7. Regras de design (resumo, o completo está em `docs/DESIGN.md`)

- Fundo cinza-claro `#EDEDED`, cartões brancos com sombra bem suave, texto `#141414`.
- Botões principais **pretos em formato de pílula**. Botões secundários brancos com borda.
- **Verde-limão `#DCF56E` só para o que é "agora"** ou para destacar o que importa (máximo 1 ou 2 por tela).
- Rótulos pequenos, horários e números de tabela em **Geist Mono** e maiúsculas.
- Números grandes (cronômetro, estatísticas) **finos** (peso 300) e grandes.
- Ícones de traço (stroke 2px). **Nunca emoji.**
- Alvos de toque com no mínimo **44px**.
- Contraste mínimo **4,5:1** para texto.
- **Toda animação respeita `prefers-reduced-motion`** e a opção "Movimento" do modo de tela.
- Os arquivos em `docs/prototipo/codigo/*.dc.html` são a **referência visual** (copie textos, cores, tamanhos e layout). Eles usam um formato próprio de protótipo (`{{variaveis}}`, `<sc-for>`, `<sc-if>`): **não copie esse formato**, reescreva em React.

---

## 8. Acessibilidade (obrigatório em toda tela)

- Elementos reais: `<button>`, `<a href>`, `<input>` com `<label>`. Nunca `onClick` em `<div>`.
- Navegação completa por teclado (Tab, Shift+Tab, Enter, Esc). Foco sempre visível.
- `aria-label` em botões só com ícone. Gráficos com `role="img"` e `aria-label` descrevendo o dado.
- Cores que precisam ser diferenciadas também diferem em claridade (não só no tom).
- Sem nada piscando. Sem som automático.

---

## 9. Comandos que devem existir na raiz

| Comando | O que faz |
|---|---|
| `pnpm dev` | Sobe o app web em http://localhost:3000 |
| `pnpm infra:up` / `pnpm infra:down` | Liga e desliga os serviços do Docker |
| `pnpm db:migrate` | Aplica as migrações do banco |
| `pnpm db:seed` | Coloca dados de exemplo |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Qualidade |
| `pnpm build` | Build de produção |

---

## 10. Repositórios

- Repositório pessoal (onde o trabalho começa): `https://github.com/GleydsonDev/personal-life-planner`
- Repositório do grupo: `https://github.com/Ordep-42/PERSONAL-LIFE-PLANNER`
  No repositório local, ele se chama remote **`grupo`**. **Nunca envie direto para a `main` do grupo:** use um branch e abra Pull Request.
