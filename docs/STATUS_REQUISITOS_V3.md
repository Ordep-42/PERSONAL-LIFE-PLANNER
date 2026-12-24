# Matriz de atendimento — Personal Life Planner V3

Esta matriz avalia os requisitos enviados na última mensagem (RF-122 em diante). “Implementado” significa disponível no protótipo local atual; não significa que o requisito esteja pronto para produção.

| Requisito                                        | Situação na V3 | Observação                                                                                                                                                                    |
| ------------------------------------------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-122 Pesquisa de arquivos                      | Parcial        | Busca por nome e etiquetas; categoria e outros metadados ainda não são filtros completos.                                                                                     |
| RF-123 Visualização                              | Parcial        | PDF pelo visualizador nativo; outros formatos dependem do navegador ou aplicativo externo.                                                                                    |
| RF-124 Anexos em módulos                         | Pendente       | Arquivos ainda não podem ser associados a tarefas, eventos, projetos, notas ou disciplinas.                                                                                   |
| RF-125 Links externos                            | Implementado   | Links podem ser registrados e abertos.                                                                                                                                        |
| RF-126 Google Drive/OneDrive                     | Pendente       | Exige OAuth e conectores externos.                                                                                                                                            |
| RF-127 Referências externas                      | Parcial        | Links externos são registrados; integração com provedores de armazenamento não existe.                                                                                        |
| RF-128 Pesquisa unificada                        | Parcial        | Busca global inclui metadados dos arquivos e registros principais.                                                                                                            |
| RF-129 Leitura de PDF                            | Implementado   | Visualizador nativo do navegador.                                                                                                                                             |
| RF-130 Navegação, busca e zoom                   | Parcial        | Navegação de página no Planner; zoom e busca são oferecidos pelo visualizador do navegador.                                                                                   |
| RF-131 Destaques de texto                        | Pendente       | Não há camada de destaque persistente no PDF.                                                                                                                                 |
| RF-132 Anotações                                 | Parcial        | Comentários vinculados a uma página; escrita manual sobre o PDF não existe.                                                                                                   |
| RF-133 Comentários                               | Implementado   | Comentários salvos no Planner por arquivo e página.                                                                                                                           |
| RF-134 Exportação anotada                        | Parcial        | Comentários podem ser exportados em Markdown; não são incorporados ao PDF.                                                                                                    |
| RF-135 Posição de leitura                        | Parcial        | Posição selecionada pelos controles de página é guardada localmente.                                                                                                          |
| RF-136 OCR                                       | Pendente       | Exige motor OCR.                                                                                                                                                              |
| RF-137 Pesquisa dentro dos documentos            | Parcial        | Pesquisa nativa do visualizador PDF, quando suportada; sem indexação textual global.                                                                                          |
| RF-138 Associação acadêmica                      | Pendente       | Ainda não há vínculos com disciplinas e avaliações.                                                                                                                           |
| RF-139 Leitura em voz alta                       | Parcial        | SpeechSynthesis lê texto inserido/colado; não extrai texto de PDFs.                                                                                                           |
| RF-140 Controles de reprodução                   | Parcial        | Reproduzir, pausar, retomar e parar; sem navegação por parágrafo/seção.                                                                                                       |
| RF-141 Velocidade                                | Implementado   | Controle de 0,75x a 2x.                                                                                                                                                       |
| RF-142 Voz e idioma                              | Parcial        | Seleção das vozes instaladas no navegador; idioma depende das vozes disponíveis.                                                                                              |
| RF-143 Temporizador de leitura                   | Pendente       | Não implementado.                                                                                                                                                             |
| RF-144 Destaque sincronizado                     | Pendente       | Não implementado.                                                                                                                                                             |
| RF-145 Retomada                                  | Parcial        | Posição de página local no leitor PDF; não há retomada de áudio.                                                                                                              |
| RF-146 Tratamento científico                     | Pendente       | Fórmulas, tabelas e símbolos não são interpretados especialmente.                                                                                                             |
| RF-147 a RF-155 Assistente contextual de leitura | Pendente       | Requer extração de conteúdo e integração com IA.                                                                                                                              |
| RF-156 a RF-185 IA contextual                    | Parcial        | Assistente local responde consultas simples sobre tarefas, agenda, projetos, estudos e hábitos. Não usa LLM, RAG ou documentos, nem gera/corrige simulados e flashcards.      |
| RF-186 a RF-194 Notificações                     | Parcial        | Central de lembretes e notificações do navegador quando o app está aberto; push em segundo plano e alertas avançados exigem backend.                                          |
| RF-195 a RF-208 Personalização                   | Parcial        | Tema claro/escuro/automático, densidade e fonte; paletas customizadas, importação/exportação de temas e personalização profunda ainda não.                                    |
| RF-209 a RF-213 Pesquisa global                  | Parcial        | Busca em registros principais e metadados de arquivos; não pesquisa conteúdo interno de PDFs nem usa IA contextual.                                                           |
| RF-214 a RF-219 Linha do tempo                   | Parcial        | Linha cronológica derivada de eventos, tarefas concluídas, estudos e notas; memórias com fotos e filtros avançados pendentes.                                                 |
| RF-220 a RF-226 Automações                       | Parcial        | Regra local simples, executada manualmente para criar lembretes de tarefas com prazo hoje. Sem gatilhos contínuos ou motor no servidor.                                       |
| RF-227 a RF-234 Sincronização/offline            | Parcial        | Dados locais e cache básico do shell via service worker. Não há sincronização entre dispositivos, fila offline ou resolução de conflitos.                                     |
| RF-235 a RF-242 Backup/portabilidade             | Parcial        | Backup JSON manual inclui estado e arquivos; importação, exportação de notas e exclusão disponíveis. Backup automático, restauração granular e lixeira recuperável pendentes. |
| RF-243 a RF-250 Configurações                    | Parcial        | Preferências visuais por perfil e informações básicas do dispositivo; sessões e dispositivos não são gerenciados.                                                             |
| RF-251 a RF-258 Regras gerais                    | Parcial        | Persistência local, módulos independentes e algumas integrações; histórico de alterações e consistência transacional entre módulos ainda não.                                 |

## Próximas prioridades técnicas

1. Backend, PostgreSQL, autenticação e autorização real por usuário.
2. Modelo acadêmico completo (instituições, períodos, disciplinas, avaliações, notas, pesos, médias e frequência).
3. Relacionamentos de anexos entre biblioteca e os módulos.
4. Extração de texto de PDFs, OCR e leitor com anotações incorporadas.
5. Provedor de IA, permissões contextuais e RAG.
6. Motor de notificações, recorrências e automações no servidor.
7. Sincronização multi-dispositivo, conflitos e backups automáticos.
