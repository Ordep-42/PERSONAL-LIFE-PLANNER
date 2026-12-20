# Personal Life Planner — Stack e Arquitetura

## 1. Frontend

- **Web:** Next.js + React + TypeScript.
- **Estilização:** Tailwind CSS.
- **Interface:** componentes reutilizáveis, cards e blocos personalizáveis.
- **Responsividade:** suporte a computadores, tablets e celulares.
- **PWA:** possibilidade de instalação da aplicação web em dispositivos móveis.
- **Aplicativo futuro:** Expo + React Native, com prioridade para Android.
- **Animações:** CSS na web e React Native Reanimated no aplicativo.
- **Acessibilidade:** suporte à preferência de redução de movimento.

## 2. Módulos próprios

- **Organização:** calendário, tarefas, categorias, lembretes e demandas recorrentes.
- **Projetos:** gerenciamento por quadros, listas e ciclos.
- **Notas:** editor de textos com Tiptap.
- **Anotações à mão:** escrita livre, desenhos e esquemas com tldraw.
- **Estudos:** disciplinas, materiais, fontes de consulta, planejamento e revisão.
- **Foco:** temporizador Pomodoro flexível.
- **Hábitos e metas:** gerenciamento e acompanhamento de objetivos pessoais.
- **Biblioteca:** armazenamento e organização de documentos, livros e materiais.
- **Histórico:** registro e acompanhamento das atividades.

## 3. Backend

- **Framework:** Next.js (App Router e API).
- **Linguagem:** TypeScript.
- **ORM:** Prisma.
- **Banco de dados:** PostgreSQL.
- **Autenticação:** Auth.js.
- **Validação:** Zod.
- **Arquitetura:** monólito modular.
- **API:** endpoints organizados por módulos e versionados.
- **Segurança:** autenticação, autorização e isolamento completo dos dados por usuário.

## 4. Armazenamento

- **Arquivos:** MinIO, com compatibilidade com a API S3.
- **Banco de dados:** armazenamento de metadados e referências dos arquivos.
- **Documentos:** suporte a PDF, Word e outros formatos utilizados pela plataforma.
- **Processamento:** extração de texto, indexação e preparação de documentos para consultas com IA.

## 5. Processamento assíncrono

- **Filas:** Redis + BullMQ, em etapa posterior.
- **Workers:** processamento independente de tarefas demoradas.
- **Agendamentos:** lembretes, notificações e atividades recorrentes.
- **Recorrência:** suporte a regras RRULE.
- **Processamento de documentos:** extração e indexação de conteúdo.
- **Geração de áudio:** conversão de textos em áudio.

## 6. Inteligência artificial

- **Modelos:** provedores externos e possibilidade de execução de modelos open source localmente.
- **Integração:** camada centralizada de comunicação com modelos.
- **Assistentes:** assistentes contextuais integrados aos módulos.
- **Tutoria acadêmica:** tutores especializados por disciplina e assunto.
- **RAG:** recuperação de informações a partir de documentos e materiais pessoais.
- **Aplicações:** análise de documentos, geração de resumos, questões, flashcards, revisão de textos e planejamento.
- **Contexto:** utilização das informações autorizadas de cada usuário.

## 7. Notificações e integrações

- Notificações internas da aplicação.
- Notificações do navegador.
- Notificações push para Android.
- Integração futura com Google Calendar e outras agendas.
- Integrações externas organizadas em módulo próprio.

## 8. Infraestrutura e desenvolvimento

- **Containers:** Docker e Docker Compose.
- **Hospedagem:** infraestrutura própria utilizando Proxmox.
- **Proxy reverso:** Caddy ou Nginx.
- **Desenvolvimento remoto:** GitHub Codespaces.
- **Editor:** Visual Studio Code.
- **Versionamento:** Git e GitHub.
- **Gerenciador de pacotes:** pnpm.
- **Ambiente:** Node.js.
- **Backup:** cópias periódicas do banco de dados e dos arquivos, com armazenamento externo à VM.

## 9. Organização das contas

- Duas contas previamente cadastradas: Larissa e Pedro.
- Cada conta possui dados, configurações e arquivos independentes.
- Não haverá compartilhamento de informações entre usuários.
- Não haverá cadastro público.
- Todas as operações deverão validar a propriedade dos dados no backend.

## 10. Prioridades de desenvolvimento

**MVP — Aplicação web:**

1. Autenticação e perfis.
2. Categorias e tarefas.
3. Calendário e eventos.
4. Lembretes.
5. Dashboard.
6. Interface responsiva.

**Evolução da plataforma:**

- Projetos, notas, documentos e biblioteca.
- Organização acadêmica e ferramentas de aprendizagem.
- Inteligência artificial e assistentes especializados.
- Hábitos, metas e automações.
- Processamento assíncrono e notificações push.

**Aplicativo nativo:**

- Desenvolvimento posterior com Expo e React Native.
- Prioridade exclusiva para Android.
- Consumo da mesma API utilizada pela aplicação web.
