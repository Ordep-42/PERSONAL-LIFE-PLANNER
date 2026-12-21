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
| `pnpm test:telas` | Roda os testes de tela (Playwright): abre as 15 telas em 3 tamanhos (celular 390px, tablet 768px, computador 1440px) e confere título, largura e acessibilidade básica. Usa o Google Chrome instalado na máquina |
| `pnpm format` | Arruma a formatação (Prettier) |
| `pnpm infra:up` / `pnpm infra:down` | Liga e desliga os serviços do Docker (Postgres, Redis, Mailpit) |
| `pnpm db:migrate` / `pnpm db:seed` | Ainda não fazem nada. O banco entra na Fase 2 |

Na **Fase 1** (protótipo funcional) o app usa só dados de exemplo. **Não precisa de Docker, banco nem `.env`.**
Quando for usar o Docker (Fase 2 em diante): `cp .env.example .env` e depois `pnpm infra:up`.

### Estrutura de pastas

| Pasta | O que tem |
|---|---|
| `apps/web` | O app web (Next.js). Telas em `src/app`, componentes em `src/components`, lógica em `src/lib` |
| `packages/shared` | Tipos, schemas Zod e dados de exemplo (`src/mocks`) |
| `packages/db` | Banco de dados (Prisma). Será usado na Fase 2 |
| `infra` | `docker-compose.yml` com os serviços de apoio |
| `docs` | Documentação e o protótipo de referência |

## Telas (Fase 1) e como testar cada uma

Rode `pnpm dev` e abra o endereço. Os dados são de exemplo e voltam ao estado inicial quando você recarrega a página. Só duas coisas ficam salvas no navegador: o **modo de tela** e o **cronômetro de foco** (para não perder o bloco se a página recarregar).

| Tela | Endereço | O que testar |
|---|---|---|
| Hoje | `/hoje` | A data é a de hoje. O botão "Entendi" esconde o aviso de mudança. |
| Calendário | `/calendario` | Trocar entre Semana e Mês. Eventos curtos mostram só o título; o horário aparece ao passar o ponteiro. |
| Projetos | `/projetos` | Arrastar um cartão para outra coluna com o mouse. Com o teclado: Tab até o cartão, Espaço para pegar, setas para mover, Espaço para soltar. |
| Hábitos e objetivos | `/habitos` | Clicar no botão "N/7" de um hábito marca hoje, e o total do topo muda. |
| Demandas fixas | `/demandas-fixas` | Ligar e desligar os canais (No app, E-mail, WhatsApp). O formulário já vem preenchido com um exemplo: "Salvar demanda fixa" coloca a demanda no fim da lista. Apague o campo "O que é" e salve: aparece a mensagem de erro. |
| Acadêmico | `/academico` | Escolher outra disciplina muda o tutor, os simulados e as bolinhas. |
| Biblioteca | `/biblioteca` | Os filtros e a busca mudam a grade. "Abrir no leitor" abre o documento. |
| Leitor e caderno | `/biblioteca/[id]` | Desenhar com a Caneta e o Marca-texto, apagar com a Borracha, criar nota com Texto, trocar para "Caderno em branco". |
| Estudo e notas | `/estudo` | Escrever no editor, usar negrito, itálico, títulos, lista de tarefas e marca-texto. |
| Modo estudo | `/modo-estudo` | O microfone alterna o estado. O quiz mostra certo e errado. |
| Foco | `/foco` | Escolher 15, 25 ou 45 min, Começar, Pausar e Recomeçar. O título da aba mostra o tempo. |
| Histórico | `/historico` | Os filtros mudam a linha do tempo. |
| Modos de tela | `/modos` | Escolher um modo ou uma paleta muda o app inteiro na hora. Recarregue a página: a escolha continua. |
| Importar e conectar | `/importar` | Os botões mostram "Disponível na Fase 6". |
| Entrar | `/entrar` | O botão "Entrar" leva para `/hoje` (ainda sem login de verdade). |
| Vitrine (interna) | `/dev/componentes` | Todos os componentes base, em cada modo e paleta. |

**Menu lateral:** abre quando o cursor passa em cima (ou quando o foco do teclado entra nele) e recolhe quando o cursor sai. A seta no topo fixa o menu aberto. `Esc` recolhe. `Ctrl+K` (ou `Cmd+K`) abre e foca a busca. No celular (menos de 768px de largura) o menu vira uma barra embaixo, com o botão "Mais".

## Documentação

- [`CLAUDE.md`](CLAUDE.md): regras do projeto, stack e convenções
- [`docs/DESIGN.md`](docs/DESIGN.md): cores, fontes, modos de tela e a especificação de cada tela
- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md): como o sistema funciona por dentro
- [`docs/MVP-MARCO.md`](docs/MVP-MARCO.md): as fases e o que entra até março
- [`docs/README-do-grupo.md`](docs/README-do-grupo.md): o README original do repositório do grupo
- [`docs/prototipo/`](docs/prototipo/): referência visual (imagens e código do protótipo)
