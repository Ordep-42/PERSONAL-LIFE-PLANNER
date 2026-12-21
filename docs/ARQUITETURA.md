# ARQUITETURA.md · Personal Life Planner

Como o sistema funciona por dentro, em camadas. Cada parte só entra quando a fase dela chegar (ver `MVP-MARCO.md`).

---

## 1. Visão geral

```
 Navegador / celular
        │
        ▼
 ┌───────────────────────┐      ┌──────────────────────┐
 │ apps/web  (Next.js)   │◄────►│ PostgreSQL + pgvector│  dados + busca da IA
 │ telas + rotas de API  │      └──────────────────────┘
 │ login (Auth.js)       │      ┌──────────────────────┐
 │                       │─────►│ MinIO                │  arquivos (PDF, áudio, imagens)
 └──────────┬────────────┘      └──────────────────────┘
            │ coloca tarefas na fila
            ▼
 ┌───────────────────────┐      ┌──────────────────────┐
 │ Redis + BullMQ        │◄────►│ apps/worker          │  tarefas pesadas e agendadas
 └───────────────────────┘      └──────────┬───────────┘
                                           │
              ┌────────────────────────────┼─────────────────────────┐
              ▼                            ▼                         ▼
     Ollama (LLM + embeddings)    Voz (Whisper / Kokoro)     E-mail · WhatsApp Cloud API
```

Tudo sobe com **Docker Compose** em um servidor só.

---

## 2. Módulos e o que cada um guarda

| Módulo | Tabelas principais (Prisma) |
|---|---|
| Contas e grupo | `User`, `Workspace` (o grupo), `Membership` (papel: dono, membro), `Invite`, `UserSettings` (modo de tela, avisos) |
| Projetos | `Project`, `Cycle` (ciclo de 2 semanas), `Column`, `Task` (próximo passo, estimativa em pomodoros, prazo, prioridade, ordem), `TaskLink` (relações) |
| Calendário | `Event` (início, fim, tipo: aula, estudo, fixa), `EventChange` (mudança avisada) |
| Demandas fixas | `Routine` (regra de repetição RRULE, horário, antecedência, canais, regra de feriado) |
| Hábitos e objetivos | `Habit`, `HabitCheck` (um por dia), `Goal`, `Milestone` |
| Foco | `FocusSession` (início, fim, tarefa, tipo: foco ou pausa) |
| Acadêmico | `Course` (disciplina), `Topic` (conteúdo, estudado ou não), `Assessment` (avaliação, data), `QuizAttempt` |
| Biblioteca | `Document` (tipo, arquivo no MinIO, progresso de leitura), `Collection`, `Annotation` (página, tipo, dados do traço em JSON) |
| Notas | `Note` (conteúdo do Tiptap em JSON, pasta, vínculo com projeto ou disciplina) |
| IA | `Chunk` (texto + `embedding vector(1024)` + documento + página), `ChatThread`, `ChatMessage` (com citações) |
| Histórico | `Activity` (quem, o quê, quando, área) |
| Alertas | `Notification` (canal, status, enviado em) |

Toda tabela de conteúdo tem `workspaceId` e `ownerId`. **Cada pessoa só vê o que é dela**, a não ser o que for marcado como compartilhado com o grupo (status, projetos em comum).

---

## 3. IA open source

| Peça | Ferramenta | Observação |
|---|---|---|
| Modelo de linguagem | Ollama (modelo configurável no `.env`, ex.: família Qwen ou Llama) | Em notebook com GPU de 4 GB, só modelos pequenos (teste). Para o grupo, servidor com GPU ou provedor que hospeda modelos abertos. |
| Embeddings | Ollama com `bge-m3` (1024 dimensões, multilíngue) | Guardados no Postgres com pgvector |
| Voz para texto | Whisper (faster-whisper) num pequeno serviço Python | Fase 5 |
| Texto para voz | Kokoro (tem vozes pt-BR) ou Piper | Fase 5. No começo, usar a voz do navegador (Web Speech API) |

**Como funciona uma pergunta às fontes (RAG):**
1. Ao enviar um arquivo, o worker extrai o texto (PDF, Word, .sdocx), divide em trechos de ~800 tokens com sobreposição, gera o embedding de cada trecho e salva em `Chunk` com o número da página.
2. Na pergunta, o sistema gera o embedding da pergunta, busca os 6 a 8 trechos mais parecidos **só nas fontes marcadas** (ou só nas da disciplina, no caso do tutor).
3. Manda para o modelo um prompt com regras: responder só com base nos trechos, citar `[documento, página]`, dizer "não encontrei nas fontes" quando não houver.
4. A resposta volta com as citações em chip.

---

## 4. Alertas

- **Agendamento:** cada `Routine` vira um job repetido no BullMQ, calculado a partir da RRULE no fuso `America/Sao_Paulo`. A regra de feriado usa uma lista de feriados nacionais.
- **E-mail:** SMTP (em desenvolvimento, Mailpit; em produção, um provedor como Resend).
- **WhatsApp:** **somente a API oficial da Meta (Cloud API)**, com modelos de mensagem aprovados. Bibliotecas não oficiais (Baileys, Evolution API em modo não oficial) **não** devem ser usadas: violam os termos do WhatsApp e levam ao banimento do número.
- **Resposta "1" ou "2" no WhatsApp:** webhook da Cloud API → marca como feito ou adia 1 hora.

---

## 5. Importação dos apps antigos (fase 6)

| App | Como |
|---|---|
| Notion | API oficial (OAuth) |
| Trello | API REST oficial |
| Plane | API REST com chave + webhooks |
| ClickUp | API REST com token pessoal |
| Google Drive e Agenda | APIs oficiais com OAuth |
| Samsung Notes | **Sem API pública.** O usuário exporta (PDF, Word ou `.sdocx`) e envia o arquivo |
| NotebookLM | API só na versão Enterprise. Importar os arquivos que estavam lá |

---

## 6. Segurança e LGPD

- Senhas com hash (bcrypt/argon2). Sessão com cookie `httpOnly`.
- Tokens de integrações **criptografados** no banco (chave no `.env`).
- Cada consulta filtra por `workspaceId` e `ownerId`.
- Arquivos no MinIO com URLs assinadas e temporárias.
- Botão para exportar e apagar os próprios dados.
- Limite mensal de gasto para qualquer API paga.
