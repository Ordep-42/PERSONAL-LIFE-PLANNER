# Matriz de requisitos — evolução da V3

Esta matriz descreve o estado conhecido da V3, não declara que todos os requisitos foram cumpridos.

| Área                 | Situação preservada da V3                             | Próximo incremento recomendado                                       |
| -------------------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| Contas e privacidade | Dois perfis locais com separação lógica               | Autenticação e isolamento real no backend                            |
| Dashboard e captura  | Dashboard, captura e inbox                            | Widgets configuráveis e múltiplos painéis                            |
| Calendário           | Visões mensal, semanal, agenda e anual; eventos       | Recorrências completas, exceções e conflitos avançados               |
| Tarefas              | CRUD e atributos básicos                              | Subtarefas, Kanban, recorrência e histórico                          |
| Hábitos              | Cadastro e marcação local                             | Frequências configuráveis, registros quantitativos e estatísticas    |
| Metas/projetos       | Cadastro e progresso                                  | Marcos, relações e histórico                                         |
| Acadêmico            | Sessões de estudo e organização básica                | Instituições, períodos, disciplinas, avaliações, médias e frequência |
| Notas/cadernos       | Notas, cadernos, edição e exportação Markdown         | Páginas, editor rico e escrita manuscrita                            |
| Biblioteca           | Upload local, pastas, tags e links                    | Anexos entre módulos e storage externo                               |
| PDF                  | Visualizador nativo, página e comentários exportáveis | Destaques reais, anotações no PDF, OCR e exportação anotada          |
| Leitura em voz alta  | SpeechSynthesis para texto disponível                 | Extração de PDF, destaque sincronizado e controle por seção          |
| IA                   | Assistente demonstrativo local                        | API segura, RAG, tutores e análise documental                        |
| Notificações         | Lembretes e notificações do navegador com app aberto  | Push em background e entrega via backend                             |
| Personalização       | Tema, densidade e fonte por perfil                    | Paletas customizadas e dashboard personalizável                      |
| Pesquisa             | Pesquisa local em múltiplos módulos                   | Indexação de documentos e pesquisa contextual                        |
| Linha do tempo       | Eventos derivados de atividades                       | Registros pessoais e filtros completos                               |
| Automações           | Regra local simples                                   | Motor de regras e execução agendada confiável                        |
| Offline/sync         | Persistência local e cache básico                     | Outbox transacional e resolução de conflitos                         |
| Backup               | Exportação/restauração manual                         | Backup automático e lixeira                                          |
| Configurações        | Preferências locais                                   | Sessões/dispositivos e preferências de sincronização                 |

## O que esta entrega alterou

- Preservou o layout, estilos, navegação e módulos da V3.
- Extraiu a persistência de blobs para `src/infrastructure/storage/fileStore.ts`, mantendo banco, versão, object store e chaves.
- Adicionou contratos HTTP isolados para integração futura.
- Acrescentou documentação técnica e plano de evolução.
- Não substituiu funcionalidades da V3 por telas vazias.
