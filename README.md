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

## Requisitos

- Bun 1.5+

## Executar

```bash
bun install
bun run dev
```

## Ambiente de desenvolvimento com Docker (Dev Container)

O diretório `.devcontainer/` configura um ambiente isolado com **Node.js 22**, **Bun 1.5**, `git`, `curl`, `openssh-client` e um volume nomeado separado para `node_modules`.

- **No VS Code / editor compatível**: abra a pasta do projeto e execute `Dev Containers: Reopen in Container`.
- **Na primeira inicialização**: o `postCreateCommand` executa `bun install --frozen-lockfile` automaticamente no volume do container.
- **Servidor de desenvolvimento**: rode `bun run dev` (porta `3000`, encaminhada automaticamente).
- **Preview do build**: rode `bun run preview` (porta `4173`, encaminhada automaticamente).
- **Observação**: o `compose.yaml` da raiz continua destinado ao build de produção servido pelo servidor standalone do Next.js com Bun na porta `8080`.

## Validar

```bash
bun fmt --check
bun lint
bun check
bun run build
bun run preview
```

## Novidades desta evolução

- Ambiente acadêmico local: disciplinas e avaliações com nota/peso.
- Central de IA e chamada configurável a endpoint compatível com chat completions.
- Conta e sincronização: tela de autenticação preparada, estado de conexão e configuração de API.
- Personalização por perfil: tamanho da fonte, paletas predefinidas e cores personalizadas.
- Documentação atualizada em `docs/EVOLUCAO_V3.md` e `docs/API_E_BACKEND.md`.

## Importante

O projeto continua funcionando localmente. Autenticação real, sincronização entre dispositivos, banco de dados, RAG, OCR e notificações push exigem serviços de backend que não estão incluídos nesta entrega. A interface não simula essas operações como se tivessem sido concluídas.

## Preservação de dados

A chave principal de armazenamento `plp-v3-state` foi mantida. As novas preferências são mescladas com os padrões durante a leitura, preservando os dados anteriores. Dados acadêmicos e configuração de integração usam chaves próprias (`plp-academic-v1` e `plp-integration-v1`).
