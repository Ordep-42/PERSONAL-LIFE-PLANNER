# PERSONAL-LIFE-PLANNER

O **Personal Life Planner** é um projeto de desenvolvimento de uma plataforma integrada de organização pessoal, produtividade e aprendizagem, concebida para centralizar diferentes ferramentas e recursos utilizados no gerenciamento das atividades cotidianas. A proposta consiste em reunir, em um único ambiente, funcionalidades que normalmente são distribuídas entre diferentes aplicações, abrangendo desde o planejamento de tarefas e compromissos até a organização de documentos, anotações, estudos, projetos e objetivos pessoais.

A plataforma busca oferecer uma estrutura que permita ao usuário organizar diferentes aspectos de sua rotina de maneira integrada, mantendo suas informações, atividades e materiais organizados em um ambiente próprio. Nesse contexto, o planejamento não se limita ao gerenciamento de compromissos e prazos, mas também envolve o acompanhamento de atividades recorrentes, a definição de objetivos, a organização de projetos e o registro de informações relevantes ao longo do tempo.

Um dos principais aspectos do projeto é a integração de recursos de **inteligência artificial** às diferentes áreas da plataforma. A intenção é que esses recursos não funcionem apenas como um assistente genérico, independente das demais funcionalidades, mas que possam utilizar o contexto disponibilizado pelo próprio ambiente para auxiliar o usuário em tarefas específicas. Dessa forma, a inteligência artificial poderá atuar tanto na organização e no planejamento pessoal quanto na análise de documentos, na produção de materiais, no esclarecimento de dúvidas e no acompanhamento de atividades acadêmicas.

## Principais áreas

### Organização e planejamento pessoal

A área de organização pessoal concentra os recursos destinados ao gerenciamento da rotina, permitindo que tarefas, compromissos, projetos, hábitos e objetivos sejam registrados e acompanhados em um mesmo ambiente. O calendário deverá oferecer diferentes formas de visualização das atividades, enquanto o gerenciamento de tarefas permitirá estabelecer prioridades, prazos, categorias e relações entre atividades. Além disso, recursos de lembretes, recorrência e histórico deverão contribuir para o acompanhamento das responsabilidades e do progresso individual.

### Organização acadêmica e aprendizagem

O módulo acadêmico será destinado à organização de disciplinas, conteúdos, materiais e atividades relacionadas aos estudos, permitindo estruturar cronogramas, acompanhar avaliações e prazos, registrar anotações e organizar materiais de revisão. A proposta também contempla recursos voltados ao processo de aprendizagem, como elaboração de resumos, questões, simulados e flashcards, além do acompanhamento do progresso nos diferentes conteúdos estudados.

### Documentos, arquivos e anotações

A plataforma também contará com um ambiente para armazenamento e organização de documentos e materiais pessoais, incluindo arquivos, livros, artigos e outros conteúdos utilizados nas atividades cotidianas e acadêmicas. Esse ambiente deverá estar integrado aos recursos de anotações e escrita, possibilitando a criação de cadernos, registros e documentos organizados por assunto, projeto ou disciplina, além da leitura e consulta de arquivos PDF e da realização de anotações diretamente sobre os materiais.

### Inteligência artificial e assistência contextual

A inteligência artificial constitui uma das principais frentes de desenvolvimento do Personal Life Planner, com aplicações distribuídas entre os diferentes módulos da plataforma. A proposta é desenvolver assistentes capazes de atuar em contextos específicos, utilizando informações e materiais disponibilizados pelo usuário para oferecer respostas e suporte mais relevantes às atividades realizadas.

No âmbito acadêmico, estão previstos tutores especializados por disciplina ou área de conhecimento, capazes de auxiliar na compreensão de conteúdos, na resolução de exercícios e na preparação para avaliações. Outros recursos deverão contemplar a análise e interpretação de documentos, a geração de materiais de estudo, a revisão de textos, a organização de informações e o auxílio na elaboração de planejamentos. Além disso, a integração entre os módulos permitirá que os recursos de inteligência artificial considerem diferentes informações do ambiente, evitando que cada interação dependa exclusivamente de um contexto isolado.

### Personalização e recursos complementares

O Personal Life Planner também prevê mecanismos de personalização da interface e das funcionalidades, considerando que diferentes usuários podem apresentar necessidades e métodos de organização distintos. Entre os recursos complementares estão configurações individuais, diferentes formas de visualização das informações, opções de acessibilidade, leitura de conteúdos em voz alta e ferramentas de automação de atividades recorrentes.

## Objetivo geral

Desenvolver uma plataforma integrada que reúna recursos de organização pessoal, gerenciamento de atividades, produtividade e aprendizagem, incorporando inteligência artificial como ferramenta de apoio aos diferentes processos realizados pelo usuário. O projeto busca oferecer um ambiente flexível e extensível, capaz de acompanhar diferentes necessidades de utilização e concentrar, em uma única aplicação, funcionalidades que normalmente exigiriam o uso de múltiplos serviços independentes.

---

**Personal Life Planner** — Plataforma integrada de organização pessoal, produtividade e aprendizagem.

---

## Para quem é

O Planner é feito para um grupo fechado de **5 amigos neurodivergentes** (autismo com rigidez cognitiva alta, TDAH) que fazem mestrado, doutorado e cursos técnicos. Isso muda decisões do produto:

- **Previsibilidade:** cada coisa tem sempre o mesmo lugar. Mudanças de horário são avisadas antes ("1 mudança"), e o app diz que o resto continua igual.
- **Um passo por vez:** as tarefas mostram "o próximo passo", não a lista inteira.
- **Sem punição:** não existe sequência (streak) que zera. Os hábitos contam o total da semana.
- **Linguagem literal:** textos curtos e diretos, sem metáforas, sem gírias e sem emoji.
- **Controle sensorial:** 5 modos de tela (Calmo, Foco, Sobrecarga, TDAH, Baixo estímulo), animações desligáveis e sons desligados por padrão.

## Como rodar

### Pré-requisitos

| Programa | Versão usada | Como conferir |
|---|---|---|
| Node.js | 26 (LTS) | `node --version` |
| pnpm | 12 | `pnpm --version` |
| Docker (só a partir da Fase 2) | qualquer versão recente com `docker compose` | `docker --version` |

### Comandos

```bash
pnpm install     # baixa as bibliotecas (só na primeira vez ou quando o package.json mudar)
pnpm dev         # sobe o app em http://localhost:3000
```

| Comando | O que faz |
|---|---|
| `pnpm dev` | Sobe o app web em http://localhost:3000 |
| `pnpm build` | Gera a versão de produção |
| `pnpm lint` | Procura problemas no código (ESLint) |
| `pnpm typecheck` | Confere os tipos do TypeScript |
| `pnpm test` | Roda os testes de unidade (Vitest) |
| `pnpm test:telas` | Roda os testes de tela (Playwright): abre as 27 telas em 3 tamanhos e testa as ações principais (criar tarefa, evento, nota, enviar arquivo, backup...) (celular 390px, tablet 768px, computador 1440px) e confere título, largura e acessibilidade básica. Usa o Google Chrome instalado na máquina |
| `pnpm format` | Arruma a formatação (Prettier) |
| `pnpm infra:up` / `pnpm infra:down` | Liga e desliga os serviços do Docker (Postgres, Redis, Mailpit) |
| `pnpm db:migrate` / `pnpm db:seed` | Ainda não fazem nada. O banco entra na Fase 2 |

Na **Fase 1** (protótipo funcional) o app usa só dados de exemplo. **Não precisa de Docker, banco nem `.env`.**
Quando for usar o Docker (Fase 2 em diante): `cp .env.example .env` e depois `pnpm infra:up`.

### Mostrar o app para outra pessoa da mesma rede

Com o `pnpm dev` rodando, quem está na **mesma rede** (mesmo Wi-Fi ou mesmo cabo) abre o app pelo IP desta máquina, não por `localhost`:

1. Descubra o IP desta máquina: `hostname -I` (o primeiro número, por exemplo `192.168.0.25`).
2. A outra pessoa abre `http://ESSE-IP:3000` no navegador dela.

O que saber:

- `localhost` significa "esta própria máquina". Por isso o link `http://localhost:3000` só funciona para quem está rodando o app.
- O IP pode mudar quando a máquina reinicia ou troca de rede. Se o link parar de abrir, rode `hostname -I` de novo.
- Não há login ainda (Fase 2): qualquer pessoa da rede que tiver o endereço consegue abrir. Cada pessoa vê os dados de exemplo e o que ela mesma criar no navegador dela; ninguém vê os dados do navegador de outra pessoa.
- Pelo IP o endereço é `http`, não `https`. Por regra dos navegadores, duas coisas não funcionam assim: a notificação do navegador (Notificações) e o uso sem rede (PWA).
- O app sai do ar quando o `pnpm dev` é parado ou a máquina é desligada.

### Estrutura de pastas

| Pasta | O que tem |
|---|---|
| `apps/web` | O app web (Next.js). Telas em `src/app`, componentes em `src/components`, lógica em `src/lib` |
| `packages/shared` | Tipos, schemas Zod e dados de exemplo (`src/mocks`) |
| `packages/db` | Banco de dados (Prisma). Será usado na Fase 2 |
| `infra` | `docker-compose.yml` com os serviços de apoio e, no perfil `app`, o próprio app em produção |
| `Dockerfile` e `.devcontainer` | Imagem de produção do app e ambiente de desenvolvimento em contêiner |
| `docs` | Documentação e o protótipo de referência |

## Telas e como testar cada uma

Rode `pnpm dev` e abra o endereço. As telas do protótipo usam dados de exemplo, que voltam ao estado inicial quando você recarrega a página.

O que **fica salvo neste navegador** (e some se você limpar os dados do navegador):

| O quê | Onde |
|---|---|
| Modo de tela, paleta, tema, tamanho do texto, densidade e fonte | `localStorage`, chave `planner:tela` |
| Cronômetro de foco | `localStorage`, chave `planner:foco` |
| Tudo o que você cria (tarefas, lembretes, metas, hábitos, eventos, projetos, notas, disciplinas, avaliações, sessões de estudo, comentários) | `localStorage`, chave `planner:dados` |
| Arquivos enviados para a Biblioteca | IndexedDB, banco `planner-arquivos` |

Para levar esses dados para outro navegador: **Configurações → Exportar backup completo**.

| Tela | Endereço | O que testar |
|---|---|---|
| Hoje | `/hoje` | A data é a de hoje. O botão "Entendi" esconde o aviso de mudança. |
| Calendário | `/calendario` | Trocar entre Semana, Mês, Agenda e Ano. "Novo evento" cria um evento, que aparece nas visões e pode ser apagado no cartão "Eventos criados por você". No Ano, clicar em um mês abre aquele mês. |
| Projetos | `/projetos` | Arrastar um cartão para outra coluna com o mouse. Com o teclado: Tab até o cartão, Espaço para pegar, setas para mover, Espaço para soltar. Abaixo do quadro, em "Outros projetos": "Novo projeto" e "Somar 5%". |
| Hábitos e objetivos | `/habitos` | Clicar no botão "N/7" de um hábito marca hoje, e o total do topo muda. "Novo hábito" e "Nova meta" criam registros; a meta tem um controle de progresso de 0 a 100. |
| Demandas fixas | `/demandas-fixas` | Ligar e desligar os canais (No app, E-mail, WhatsApp). O formulário já vem preenchido com um exemplo: "Salvar demanda fixa" coloca a demanda no fim da lista. Apague o campo "O que é" e salve: aparece a mensagem de erro. |
| Acadêmico | `/academico` | Escolher outra disciplina muda o tutor, os simulados e as bolinhas. No fim da tela, "Disciplinas e notas": cadastre uma disciplina e uma avaliação com peso e nota, e veja a média ponderada. |
| Sessões de estudo | `/academico/sessoes` | "Nova sessão", marcar como feita, apagar. O resumo mostra quantas foram feitas e o total de minutos. |
| Biblioteca | `/biblioteca` | Os filtros e a busca mudam a grade. "Abrir no leitor" abre o documento. Em "Seus arquivos": "Selecionar arquivos" guarda um arquivo de verdade neste navegador; há também "Adicionar link", "Nova pasta", etiquetas e "Apagar". |
| Arquivo da biblioteca | `/biblioteca/arquivo` | Abre um PDF que você enviou (botão "Abrir" na Biblioteca). Troque de página, escreva um comentário e use "Exportar comentários". Ao voltar, a tela abre na página em que você parou. |
| Leitor e caderno | `/biblioteca/[id]` | Desenhar com a Caneta e o Marca-texto, apagar com a Borracha, criar nota com Texto, trocar para "Caderno em branco". "Exportar anotações" baixa as notas de texto em Markdown. |
| Estudo e notas | `/estudo` | Escrever no editor, usar negrito, itálico, títulos, lista de tarefas e marca-texto. Em "Cadernos": "Nova nota", "Editar", "Exportar" (.md) e "Apagar". |
| Modo estudo | `/modo-estudo` | O microfone alterna o estado. O quiz mostra certo e errado. |
| Foco | `/foco` | Escolher 15, 25 ou 45 min, Começar, Pausar e Recomeçar. O título da aba mostra o tempo. Em "Leitura em voz alta": cole um texto e clique em "Ler" (o som só começa por clique). |
| Histórico | `/historico` | Os filtros mudam a linha do tempo. Tarefas concluídas, sessões de estudo, eventos e notas que você criou também aparecem. |
| Modos de tela | `/modos` | Escolher um modo ou uma paleta muda o app inteiro na hora. Recarregue a página: a escolha continua. Em "Paletas do grupo": Verde-floresta, Sálvia, Azul sereno, Terracota suave e Personalizada, com tema Claro, Escuro ou Automático. |
| Importar e conectar | `/importar` | Os botões mostram "Disponível na Fase 6". |
| Entrar | `/entrar` | O botão "Entrar" leva para `/hoje` (ainda sem login de verdade). |
| Visão geral | `/visao-geral` | Quatro números (tarefas em aberto, concluídas, projetos, metas), prioridades, gráfico de progresso, próximos compromissos, lembretes e o estado da rede. |
| Tarefas | `/tarefas` | "Nova tarefa", filtro Todas, Pendentes e Concluídas, marcar como feita, apagar. |
| Caixa de entrada | `/tarefas/caixa-de-entrada` | "Capturar" guarda uma ideia sem precisar classificar. |
| Notificações | `/notificacoes` | "Novo lembrete", marcar como feito, apagar. "Permitir notificações do navegador" liga o aviso de lembrete vencido (só com o app aberto, sem som). |
| Automações | `/notificacoes/automacoes` | Criar uma regra, ligar e desligar, e "Executar regras agora": se houver tarefa com prazo hoje, cria um lembrete. |
| Buscar | `/buscar` | Digite no campo "Buscar em tudo" do menu e aperte Enter. Procura nas telas e em tudo o que você criou. |
| Central de IA | `/central-de-ia` | Sem configuração, "Enviar para a IA" mostra um aviso. Com um endereço e um modelo configurados em Conta e sincronização, envia a pergunta. |
| Assistente local | `/central-de-ia/assistente` | Pergunte "quais tarefas estão pendentes?". A resposta vem dos seus dados, sem IA. |
| Configurações | `/configuracoes` | Tamanho do texto, densidade e fonte mudam na hora. "Exportar backup completo" baixa um arquivo; "Importar backup" traz de volta; "Apagar dados locais" volta para os dados de exemplo. |
| Conta e sincronização | `/configuracoes/conta` | Estado da rede, preferência de sincronização e o endereço e modelo da IA. |
| Vitrine (interna) | `/dev/componentes` | Todos os componentes base, em cada modo e paleta. |

**Menu lateral:** tem 18 itens; em telas baixas a lista rola (sem mostrar barra) e a borda esmaece para indicar que há mais. Abre quando o cursor passa em cima (ou quando o foco do teclado entra nele) e recolhe quando o cursor sai. A seta no topo fixa o menu aberto. `Esc` recolhe. `Ctrl+K` (ou `Cmd+K`) abre e foca a busca. No celular (menos de 768px de largura) o menu vira uma barra embaixo, com o botão "Mais".

## O que veio do app do grupo

O repositório do grupo ([`Ordep-42/PERSONAL-LIFE-PLANNER`](https://github.com/Ordep-42/PERSONAL-LIFE-PLANNER), commit `ae5100f`) tem um app chamado **V3**, feito em Vite + React, com tudo num arquivo só (`src/App.tsx`). Em 21/12/2026 as funções dele que não existiam aqui foram **reescritas dentro deste projeto**, na pilha definida no `CLAUDE.md` (Next.js, TypeScript estrito, Zod, Radix). O código da V3 não foi copiado.

**Trazido**

| Do app do grupo | Onde ficou aqui |
|---|---|
| Visão geral (painel com indicadores) | `/visao-geral` |
| Tarefas e Caixa de entrada | `/tarefas` e `/tarefas/caixa-de-entrada` |
| Calendário com Mês, Semana, Agenda e Ano; criar evento | `/calendario` |
| Projetos com progresso | `/projetos`, seção "Outros projetos" |
| Notas e cadernos (com exportar em Markdown) | `/estudo`, seção "Cadernos" |
| Biblioteca com arquivos de verdade, links, pastas e etiquetas | `/biblioteca`, seção "Seus arquivos" |
| Leitor de PDF com comentários por página e posição de leitura | `/biblioteca/arquivo` |
| Estudos (sessões de estudo) | `/academico/sessoes` |
| Ambiente acadêmico (disciplinas, avaliações com peso e nota) | `/academico`, seção "Disciplinas e notas" |
| Hábitos e Metas criados pela pessoa | `/habitos` |
| Foco: leitura em voz alta | `/foco` |
| Linha do tempo | `/historico` |
| Notificações e Automações | `/notificacoes` e `/notificacoes/automacoes` |
| Central de IA e Assistente local | `/central-de-ia` e `/central-de-ia/assistente` |
| Conta e sincronização | `/configuracoes/conta` |
| Configurações: aparência, backup e restauração, estado do dispositivo | `/configuracoes` |
| Busca em tudo | campo do menu e `/buscar` |
| Tema verde-floresta, paletas, tema claro/escuro/automático, cores personalizadas | `/modos`, seção "Paletas do grupo" |
| Tamanho do texto, densidade e fonte | `/configuracoes`, seção "Aparência" |
| PWA (manifesto e service worker) | `apps/web/src/app/manifest.ts` e `apps/web/public/sw.js` (só em produção) |
| Dockerfile de produção e `compose.yaml` | `Dockerfile` e o serviço `web` (perfil `app`) em `infra/docker-compose.yml` |
| Dev Container | `.devcontainer/` (Node 26 e pnpm) |
| Os 7 documentos de `docs/` | [`docs/grupo/`](docs/grupo/LEIA.md), copiados sem alteração |

**Não trazido, e por quê**

| Do app do grupo | Motivo |
|---|---|
| Sequência de dias dos hábitos (streak) | Regra do produto: sem punição. O app conta o total da semana. |
| Banner com texto em inglês e frases de efeito | Regra do produto: linguagem literal, em português. |
| Troca de perfil Larissa / Pedro | O próprio app do grupo avisa que isso não é login. Este projeto tem a tela Entrar e terá login de verdade na Fase 2. |
| Formulário de e-mail e senha em "Conta" | Não fazia nada. O login fica na tela Entrar. |
| Seletores "Provedor" e "Modo de autenticação" | Só guardavam uma preferência sem efeito. |
| `nginx.conf` | O Next.js tem servidor próprio. |
| Importar backup feito na V3 | O formato é outro. O arquivo é recusado com uma mensagem. |
| Campo "intenção" e pausas de 5 e 15 min no Foco | O cronômetro daqui tem outros tempos (15, 25 e 45 min) e mexer nele mudaria a tela definida no `DESIGN.md`. |
| Vite, npm e o código de `src/` | A pilha deste projeto é outra (`CLAUDE.md`, seção 4). |

**Ainda não testado:** o `Dockerfile`, o serviço `web` do Compose e o Dev Container, porque a máquina onde foram escritos não tem Docker. O build `standalone` que o Dockerfile usa foi testado fora do Docker.

## Documentação

- [`CLAUDE.md`](CLAUDE.md): regras do projeto, stack e convenções
- [`docs/DESIGN.md`](docs/DESIGN.md): cores, fontes, modos de tela e a especificação de cada tela
- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md): como o sistema funciona por dentro
- [`docs/MVP-MARCO.md`](docs/MVP-MARCO.md): as fases e o que entra até março
- [`docs/README-do-grupo.md`](docs/README-do-grupo.md): o README original do repositório do grupo
- [`docs/prototipo/`](docs/prototipo/): referência visual (imagens e código do protótipo)
- [`docs/grupo/`](docs/grupo/LEIA.md): os documentos do app do grupo (V3), copiados sem alteração
