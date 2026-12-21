# DESIGN.md · Personal Life Planner

Especificação visual e de cada tela. Este é o documento que define **como o app parece e se comporta**.
Referências: código do protótipo em `docs/prototipo/codigo/` e imagens em `docs/prototipo/telas/`.

> Os arquivos `.dc.html` do protótipo usam um formato próprio (`{{variavel}}`, `<sc-for>`, `<sc-if>`, `<dc-import>`, classe `DCLogic`).
> Use-os para **copiar textos, cores, tamanhos, espaçamentos e comportamento**. **Não** copie o formato: reescreva em React + Tailwind.

---

## 1. Tokens (modo padrão "Calmo")

### Cores

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#EDEDED` | Fundo da página |
| `--surface` | `#FFFFFF` | Cartões |
| `--surface-2` | `#F5F5F5` | Áreas internas (bolhas de chat, linhas de lista) |
| `--chip` | `#F0F0F0` | Etiquetas neutras |
| `--text` | `#141414` | Texto principal, botões principais, ícone ativo |
| `--text-2` | `#3D3D3D` | Texto secundário |
| `--muted` | `#5E5E5E` | Rótulos, horários, legendas (contraste ≥ 4,5:1 sobre `#EDEDED` e branco) |
| `--line` | `#EFEFEF` | Divisórias dentro de cartões |
| `--border` | `#D9D9D9` | Borda de botão secundário e input |
| `--accent` | `#DCF56E` | Verde-limão: **só** para "agora", destaque de texto e contadores |
| `--danger-dot` | `#D9463F` | Pontinho de notificação no menu recolhido |
| `--hollow` | `#B3B3B3` / `#C4C4C4` | Bolinhas vazias (planejado, não feito) |

### Sombras e bordas

| Token | Valor |
|---|---|
| Sombra de cartão | `0 1px 2px rgba(0,0,0,.04), 0 10px 30px rgba(0,0,0,.06)` |
| Borda de cartão | `1px solid #FFFFFF` |
| Raio do cartão | `20px` (cartões grandes), `16px` (cartões menores), `12px` (blocos internos) |
| Raio de botão e etiqueta | `999px` (pílula) |

### Tipografia

| Uso | Fonte | Tamanho | Peso |
|---|---|---|---|
| Título da página (h1) | Geist | 34px, `letter-spacing: -0.02em` | 600 |
| Título de cartão (h2) | Geist | 20px | 600 |
| Texto | Geist | 14 a 16px, altura de linha 1.45 a 1.6 | 400 |
| Rótulo (label) | Geist Mono | 12px, MAIÚSCULAS, `letter-spacing: .04em`, cor `--muted` | 400 |
| Horários, números de tabela | Geist Mono | 11 a 13px | 400 |
| Número grande (estatística) | Geist | 48 a 76px, `letter-spacing: -0.04em` a `-0.05em`, `line-height: .9` | **300** |
| Cronômetro | Geist | 66 a 72px, `font-variant-numeric: tabular-nums` | **300** |
| Escrita à mão (caderno, notas na margem) | Caveat | 22 a 34px | 500 |
| Modos Sobrecarga e Baixo estímulo | Atkinson Hyperlegible | (mesmos tamanhos) | |

### Espaçamento
- Padding da página: `40px 48px`. Espaço entre blocos: `24px`. Dentro de cartões: `20px a 28px`.
- O conteúdo começa a `112px` da esquerda para dar lugar ao menu recolhido (80px + 16px de margem + 16px).

---

## 2. Componentes base (criar em `components/ui`)

| Componente | Descrição |
|---|---|
| `Button` | Variações: `primary` (preto, texto branco, pílula, 44px de altura) e `secondary` (branco, borda `#D9D9D9`). |
| `Chip` | Etiqueta pílula pequena. Variações: `neutral` (`#F0F0F0`), `accent` (limão), `dark` (preto, texto branco, usado em "AGORA 10:41"). |
| `Card` | Fundo branco, raio 20px, sombra padrão. |
| `SegmentedControl` | Fundo `#E2E2E2`, pílula; opção ativa branca com sombra `0 1px 3px rgba(0,0,0,.1)`. Usado em Semana/Mês, Quadro/Lista/Calendário, PDF/Caderno. |
| `Label` | Rótulo mono em maiúsculas. |
| `StatBlock` | Número grande fino + chip de variação (ex.: `↑ 20%` limão) + linhas "nome · valor" separadas por divisória. |
| `DotChart` | Gráfico de pontos por coluna: pontos pretos = feito; pontos vazados (borda `#B3B3B3`) = planejado; coluna vazia = um ponto `#E4E4E4`. Pontos de 8px, 3px de espaço. Rótulo da hora em mono a cada 3 colunas. |
| `DotRow` | Linha de bolinhas (semana de hábitos, conteúdos de disciplina). |
| `ProgressBar` | 6 a 12px de altura, trilho `#EDEDED`/`#E4E4E4`, preenchimento preto. |
| `Tooltip` | Vidro claro (`rgba(255,255,255,.82)` + blur 14px), texto 15px peso 600, pode levar badge. |
| `PageHeader` | Rótulo mono em cima + h1 + ações à direita. |
| `Timer` | Número grande fino + anel SVG (trilho `#3A3A3A`, progresso limão no modo escuro). |

---

## 3. Menu lateral de vidro (`GlassSidebar`)

É o componente mais importante da navegação.

> **Atualizado em 21/12/2026 a pedido do Gleydson.** O menu deixou de seguir as medidas de `docs/prototipo/codigo/Sidebar.dc.html` (3 cartões, 80px, abrir só pelo botão). Motivo: em tela de 1080p ele não cabia na altura e mostrava barra de rolagem, e ficou pesado. A referência visual agora é uma cápsula única de vidro, fina, que abre com o cursor. O protótipo continua valendo para os **itens, ícones e textos**.

**Estrutura:** uma **cápsula única** de vidro, centralizada na altura da tela, a 12px da borda esquerda. De cima para baixo:
1. **Marca:** quadrado 34×34 na cor de destaque com ícone de calendário com check + "Personal Life Planner" + "Organização do grupo".
2. **Busca** (44px): aberta é um campo; fina é um botão com o ícone de lupa.
3. **Navegação:** seções e itens. Em telas baixas só esta parte rola, **sem barra de rolagem visível**; a borda esmaece para mostrar que há mais itens.
4. **Usuário:** avatar 34px (iniciais) com bolinha de status + nome + status ("Em foco até 11h30").

Um **botão redondo de 28px** com uma seta fica no canto de cima, à direita: ele **fixa** o menu aberto (ou solta).

**Vidro:** `background: rgba(255,255,255,.42)` com um reflexo diagonal por cima, `backdrop-filter: blur(24px) saturate(180%)`, borda `1px solid rgba(255,255,255,.75)`, fio de luz na borda de cima, sombra `0 10px 30px rgba(0,0,0,.12)`, raio 28px. Aberto, o vidro fecha um pouco mais (para o texto continuar legível sobre o conteúdo) e a sombra cresce. As cores vêm das variáveis `--glass-*` de `tokens.css`, que mudam com o modo de tela.

**Larguras:** fino **56px** (só ícones), aberto **264px**. Quando abre, ele **passa por cima do conteúdo** (`z-index` alto). O conteúdo **não** se move.

**Quando abre:**
- o **cursor entra** no menu (espera 70ms para não piscar) e fecha 180ms depois que o cursor sai;
- o **foco do teclado** entra no menu (Tab), ou a busca recebe foco;
- o **botão da seta** fixa o menu aberto. No toque (tablet), é o único jeito de abrir.

**Itens do menu (nesta ordem):**

| Seção | Item | Rota | Badge |
|---|---|---|---|
| Dia a dia | Hoje | `/hoje` | |
| | Calendário | `/calendario` | |
| | Projetos (expande: Dissertação, Redes · IMD, Congresso) | `/projetos` | 3 |
| | Hábitos e objetivos | `/habitos` | |
| | Demandas fixas | `/demandas-fixas` | 2 |
| Estudos | Acadêmico | `/academico` | 1 |
| | Biblioteca | `/biblioteca` | |
| | Estudo e notas | `/estudo` | |
| | Modo estudo | `/modo-estudo` | |
| | Foco | `/foco` | |
| Ajustes | Histórico | `/historico` | |
| | Modos de tela | `/modos` | |
| | Importar e conectar | `/importar` | |

**Medidas:** item 44px de altura (alvo de toque mínimo), título de seção 22px, subitem 36px, sem espaço entre as linhas. Ícone de 18px dentro de um quadrado de 32px, raio 10px.

**Estados:**
- **Ativo:** quadrado do ícone na cor de destaque com ícone claro, texto peso 600, **barra de 3×20px** encostada na borda esquerda do vidro, alinhada ao item.
- **Cursor em cima (hover):** uma **pílula de vidro** (mais clara, borda e sombra leve) **desliza** até o item. Ela é um único elemento que se move com `transform: translateY(...)`, não um fundo por item. Fina, é um círculo em volta do ícone; aberta, vira uma pílula larga (raio 13px). O ícone sob o cursor cresce 8%.
- **Brilho:** uma luz suave (gradiente radial de 150px) **acompanha o cursor** dentro do vidro.
- **Fino + item com badge:** pontinho vermelho de 7px no canto do ícone.
- **Aberto:** badge pílula limão com número, à direita do texto.
- **Títulos de seção:** aberto mostra o texto em mono; fino vira uma linha fina.

**Animação:** largura `360ms`, textos aparecendo `240ms` (opacidade, com um deslize de 6px), pílula `300ms`, barra `320ms`, com `cubic-bezier(.22,.9,.24,1)`.
Com `prefers-reduced-motion: reduce` **ou** modo com "Movimento: nenhum", todas as transições ficam `none`, o brilho que segue o cursor fica desligado e o ícone não cresce. O menu continua abrindo com o cursor, só que sem animação.

**Teclado:** tudo alcançável por Tab; o menu abre quando o foco entra nele. `Esc` recolhe o menu. `Ctrl+K` (ou `Cmd+K`) abre a busca.

**Celular (< 768px):** o menu vira uma barra inferior fixa com 5 itens (Hoje, Calendário, Projetos, Estudo e notas, Foco) + botão "Mais" que abre o menu completo por cima.

---

## 4. Modos de tela

Implementação: atributo `data-mode` no `<html>` e variáveis CSS por modo em `styles/tokens.css`. A escolha fica salva no perfil do usuário (fase 2) e no `localStorage` (fase 1).

| Modo | Para quem | bg | surface | text | muted | accent | texto sobre accent | line |
|---|---|---|---|---|---|---|---|---|
| **Calmo** (padrão) | Dia a dia | `#EDEDED` | `#FFFFFF` | `#141414` | `#555555` | `#141414` (+ limão `#DCF56E` para "agora") | `#FFFFFF` | `#E6E6E6` |
| **Foco** | Trabalho profundo | `#161E20` | `#202B2E` | `#E8ECEA` | `#B3BFBC` | `#DCF56E` | `#102022` | `#33413F` |
| **Sobrecarga** | Dias estressados | `#EFEAE2` | `#F8F5F0` | `#2E2A26` | `#57504A` | `#6B5E4F` | `#FFFFFF` | `#DDD5C9` |
| **TDAH** | Estrutura e estímulo visível | `#F3F4F8` | `#FFFFFF` | `#1E2333` | `#4A5068` | `#3949AB` | `#FFFFFF` | `#DDE0EA` |
| **Baixo estímulo** | Sensibilidade sensorial alta | `#ECECEA` | `#F7F7F5` | `#2B2B2B` | `#505050` | `#4F5558` | `#FFFFFF` | `#D8D8D5` |

O que **muda além das cores** (copie os textos da tela `Modos.dc.html`):

| Modo | Tela | Sons | Avisos | Movimento | Fonte |
|---|---|---|---|---|---|
| Calmo | Bloco atual, roteiro e prazos | Desligados, só vibração no fim do pomodoro | Nos horários escolhidos | Nenhuma animação além do menu | Geist |
| Foco | Só a tarefa e o cronômetro; menu escondido | Nenhum (ruído marrom opcional) | Todos seguram até o fim do bloco | Nenhuma | Geist |
| Sobrecarga | Um passo por vez, letra maior, sem números de prazo; "Tudo que não vence hoje foi adiado" | Desligados | Pausados, exceto urgentes | Nenhum | Atkinson Hyperlegible |
| TDAH | Tarefas em partes curtas (6 min), tempo sempre visível, cores por tipo de tarefa (`#3949AB`, `#B26A00`, `#2E7D5B`) | Som curto ao concluir parte (opcional) | Lembrete se parado > 10 min | Só na barra de progresso | Geist |
| Baixo estímulo | Tons de cinza, sem ícones, selos ou contadores, frases literais | Nenhum, nem vibração | Mínimos | Nenhum | Atkinson Hyperlegible |

### 4.1 Paletas de cor (regra 60-30-10)

Além do modo, cada pessoa escolhe uma **paleta**. A paleta muda **só o modo Calmo** (os outros modos têm cores próprias, pensadas para necessidades sensoriais). Escolher uma paleta coloca o usuário no modo Calmo.

Regra **60-30-10**:
- **60% · principal:** fundo da página e cartões.
- **30% · secundária:** blocos de apoio, rótulos, barras de progresso, cabeçalhos escuros, ícone ativo.
- **10% · destaque:** **só** o botão da ação principal e o que é "agora" (chip AGORA, progresso do cronômetro, marca-texto). Nunca em texto pequeno sobre fundo claro.

| Paleta | 60% principal | 30% secundária | 10% destaque | surface (cartão) | texto | muted | line | botão principal (fundo / texto) |
|---|---|---|---|---|---|---|---|---|
| **Padrão** | `#EDEDED` | `#141414` | `#DCF56E` | `#FFFFFF` | `#141414` | `#555555` | `#E6E6E6` | `#141414` / `#FFFFFF` (limão fica para o "agora") |
| **Noturno** (escura) | `#141A17` | `#E4D9C6` | `#9BDB4D` | `#1C2420` | `#F1EBDD` | `#B9B2A4` | `#2C3530` | `#9BDB4D` / `#141A17` |
| **Marinho** | `#F1F2EE` | `#173A5E` | `#D62839` | `#FFFFFF` | `#14263B` | `#4F5B67` | `#E2E4DE` | `#D62839` / `#FFFFFF` |
| **Grafite** | `#E5E4E1` | `#2B2B30` | `#FF4FA3` | `#F4F3F1` | `#2B2B30` | `#5A5A60` | `#D6D5D1` | `#FF4FA3` / `#2B2B30` |

Implementação: atributo `data-palette` no `<html>` (além de `data-mode`). As variáveis da paleta só se aplicam quando `data-mode="calmo"`. Salvar a escolha junto com o modo (localStorage na fase 1, perfil na fase 2).

Na tela `/modos`, a seção **"Paleta de cores"** fica entre os cartões de modo e a prévia: 4 cartões (radio) com uma amostra em faixas de altura 60/30/10 (números "60" e "30" em mono dentro das faixas), nome da paleta e os 3 códigos hex em mono. Ao lado do título, um chip "Paleta ativa: X" (ou "Modo X: cores próprias" quando o modo não é Calmo). A prévia da tela Hoje muda na hora.

**Contraste conferido:** branco sobre `#D62839` e sobre `#173A5E`, `#2B2B30` sobre `#FF4FA3`, `#141A17` sobre `#9BDB4D` passam de 4,5:1. O rosa `#FF4FA3` e o vermelho `#D62839` **não** podem ser usados como cor de texto pequeno sobre os fundos claros.

A tela `/modos` tem 5 cartões de escolha (radio) com 3 bolinhas de cor cada, uma **prévia ao vivo** da tela Hoje no modo escolhido e a lista "O que muda no modo X".

### 4.2 Paletas do grupo (tema do app do grupo)

> Acrescentado em 21/12/2026 a pedido do Gleydson. Estas paletas vieram do app do grupo (repositório `Ordep-42/PERSONAL-LIFE-PLANNER`, versão V3), onde ficavam em Configurações → Aparência.

O tema original do app do grupo é o **Verde-floresta**. Ele entra como paleta, junto com as outras três de lá e a personalizada. Como as paletas da seção 4.1, estas mudam **só o modo Calmo**.

Cada paleta do grupo tem duas cores: a **principal** (botões, blocos e o que é "agora") e a **suave** (selos e fundos de apoio). O fundo, o cartão e o texto são os mesmos nas cinco.

| Paleta | Principal (claro) | Suave (claro) | Principal (escuro) | Suave (escuro) |
|---|---|---|---|---|
| **Verde-floresta** | `#31563C` | `#E9F1E9` | `#9BC5A2` | `#293B2E` |
| **Sálvia** | `#5B7562` | `#EDF2EC` | `#A9C4B0` | `#2A382E` |
| **Azul sereno** | `#41677A` | `#E8F0F4` | `#9CC3D6` | `#26363D` |
| **Terracota suave** | `#8C6450` | `#F3EBE5` | `#DBB5A1` | `#3A2F29` |
| **Personalizada** | a pessoa escolhe | a pessoa escolhe | calculada | calculada |

| Tema | Fundo | Cartão | Texto | Texto de apoio | Linha |
|---|---|---|---|---|---|
| **Claro** | `#F6F8F5` | `#FFFFFF` | `#34463A` | `#5C6B5F` | `#E7ECE5` |
| **Escuro** | `#141B17` | `#1E2922` | `#E2EAE2` | `#9AA99C` | `#344238` |

Estas paletas têm **tema Claro, Escuro e Automático** (o Automático segue o tema do sistema). O tema vale só para as paletas do grupo.

Diferenças em relação ao app do grupo, por causa do contraste mínimo de 4,5:1:
- o texto de apoio no claro é `#5C6B5F` (lá era `#89958B`, que dá 3,1:1 sobre branco);
- Sálvia e Terracota usam a cor principal um pouco mais escura (lá: `#617B68` e `#956B55`);
- no tema escuro, a cor principal é a versão clara da tabela (lá a cor ficava igual e sumia no fundo escuro).

Na paleta **Personalizada**, a cor do texto sobre a cor principal (branco ou quase preto) é calculada para dar a melhor leitura. Se a cor principal for clara demais para ser lida sobre branco, a tela mostra um aviso, e a escolha continua sendo da pessoa.

Implementação: `data-palette` com os nomes `floresta`, `salvia`, `sereno`, `terracota` e `personalizada`, e `data-scheme` (`claro` ou `escuro`) no `<html>`.

Na tela `/modos`, a seção **"Paletas do grupo"** fica logo abaixo de "Paleta de cores": controle segmentado Claro | Escuro | Automático, 5 cartões (radio, no mesmo grupo das outras paletas) com faixas "Fundo" e "Principal", e dois seletores de cor para a Personalizada.

### 4.3 Aparência: tamanho do texto, densidade e fonte

> Acrescentado em 21/12/2026. Também veio do app do grupo. Fica em `/configuracoes`, seção "Aparência".

| Opção | Valores | O que faz |
|---|---|---|
| **Tamanho do texto** | de 90% a 140%, de 10 em 10 | Aumenta ou diminui o conteúdo da tela inteiro. O menu e as janelas não mudam. |
| **Densidade** | Confortável (padrão), Compacta | Compacta diminui o espaço dentro dos cartões e entre as seções. Os botões continuam com 44px. |
| **Fonte** | Padrão do modo de tela, Inter, Atkinson Hyperlegible, Arial, Georgia, Fonte do sistema | Vale em todos os modos. "Padrão" mantém a fonte de cada modo (Geist, ou Atkinson em Sobrecarga e Baixo estímulo). |

Tudo é salvo junto com o modo de tela (`localStorage`, chave `planner:tela`).

---

## 5. Telas (especificação)

Todas as telas do grupo "app" têm o `GlassSidebar` à esquerda. Dados da fase 1 vêm de `packages/shared/src/mocks`. **Copie os textos exatamente** dos arquivos do protótipo indicados.

### 5.1 Hoje · `/hoje` · `Main.dc.html`
1. Cabeçalho: data ("Sábado, 19 de dezembro" → usar a data real), h1 "Seu dia tem 5 blocos." + trecho **"Você está no 2º."** com fundo limão. Ações: "Como está sua energia?" (secundário), "+ Capturar ideia" (primário).
2. **Aviso de mudança** (cartão largo): ícone de relógio + "**1 mudança avisada com antecedência:** a orientação com a Profa. [NOME] passou de 14h para 15h. O resto do dia continua igual." + botão "Entendi".
3. Grade de 2 colunas:
   - **Agora**: rótulo "AGORA · 10H00–11H30", título da tarefa, "Um passo só: **…**", cronômetro grande `18:42` + "Pomodoro 2 de 3 / Pausa de 5 min depois deste", barra de progresso, botões "Abrir modo foco" e "Abrir o documento".
   - **Roteiro do dia**: lista com horário mono, título, detalhe e chip (Feito, **Agora** em limão, Pausa, Reunião, Estudo).
4. **Foco de hoje** (cartão largo): `DotChart` de 24 colunas (minutos em foco por hora; feito × planejado), chip preto "AGORA 10:41", legenda "● feito ○ planejado"; à direita `StatBlock` "340" + "↑ 20%" + "minutos em foco nesta semana…" + linhas (Pomodoros feitos 7, Maior bloco 50 min, Pausas feitas 6 de 7).
5. Grade de 2 colunas: **Próximos prazos** (texto + "em N dias") e **Grupo de estudo · 5 pessoas** (avatar com iniciais + nome + status: Em foco, Disponível, Pausa, Não perturbe).

### 5.2 Calendário · `/calendario` · `Calendario.dc.html`
- Cabeçalho: rótulo "SEMANA 51 · 14 A 20 DE DEZEMBRO", h1, `SegmentedControl` **Semana | Mês**, botão "+ Novo evento".
- **Semana:** coluna de horas 07h–20h (44px por hora) + 7 colunas. Cabeçalho do dia em pílula (dia de hoje preto). Eventos posicionados pelo horário:
  - aula = preto com texto branco; estudo = branco com borda; **demanda fixa = cinza com borda tracejada**; **acontecendo agora = limão**.
  - Eventos com menos de 1h24 mostram só o título numa linha (com reticências) e o horário fica no `title`/tooltip.
  - **Linha do agora:** 2px preta com bolinha de 10px, só na coluna de hoje, **atrás** dos eventos.
- **Mês:** grade 7 colunas (segunda a domingo), dia de hoje em pílula preta, até 2 marcações por dia (prazo em preto, evento neutro, "agora" em limão).
- Coluna direita: "HOJE · DOMINGO, 20" (lista com horário mono e chip) e "PRAZOS DESTE MÊS"; texto de rodapé explicando o tracejado.

### 5.3 Projetos · `/projetos` · `Kanban.dc.html`
- Rótulo "Projeto · Mestrado em Educação", h1 com o nome do projeto, `SegmentedControl` **Quadro | Lista | Calendário**.
- Barra do **ciclo** (no lugar do Plane): "Ciclo atual: 15 a 28 de dezembro · 6 de 11 tarefas concluídas" + barra + "Sincronizado há 2 min".
- Quadro com 4 colunas: **A fazer, Fazendo, Esperando alguém, Feito** (fundo `#E6E6E6`, raio 16px, contador). Cartão: título, "Próximo passo: …", chips (tipo, estimativa em pomodoros, origem).
- Cartões **arrastáveis** entre colunas (dnd-kit), com teclado (espaço para pegar, setas para mover).

### 5.4 Hábitos e objetivos · `/habitos` · `Habitos.dc.html`
- Resumo: número grande "23" + "de 35 hábitos cumpridos / nesta semana" + texto **"Aqui não existe sequência para quebrar…"** + chip limão "↑ 3 vs. semana passada".
- **Hábitos:** cabeçalho S T Q Q S S D em mono; cada linha com nome, quando, 7 bolinhas (feito preto, não feito vazada, **hoje com borda preta 2px**) e botão "N/7" que marca/desmarca hoje (limão quando marcado). O total do topo atualiza.
- **Objetivos:** cartões com área (rótulo), "até mês/ano", número grande (42%, 70%, 1/12), nome, barra, "Próximo marco: …", chip de ligações ("12 tarefas ligadas em Projetos").

### 5.5 Demandas fixas · `/demandas-fixas` · `Rotinas.dc.html`
- Lista de demandas: título, recorrência ("Toda quarta, 19h00"), "Aviso 1 hora antes · próxima vez: …", 3 chips liga/desliga de canal: **No app, E-mail, WhatsApp** (ligado = preto com ✓).
- Formulário "Nova demanda fixa": O que é, Repete (select), Horário, Avisar antes (select), checkbox "Se cair em feriado, avisar no dia útil anterior", botão "Salvar demanda fixa".
- Prévia "Como chega no WhatsApp": bolha com "Personal Life Planner / Amanhã, 09h00: … / Responda 1 para marcar como feito ou 2 para adiar 1 hora." + "A mesma mensagem, com as mesmas palavras, toda vez."

### 5.6 Acadêmico · `/academico` · `Academico.dc.html`
- 3 cartões de disciplina (radio): onde (IMD · técnico / UNINTER · CC / Mestrado), "N/M conteúdos", nome, **bolinhas por conteúdo**, próxima avaliação + chip de prazo. Selecionado = borda preta 2px.
- **Tutor de [disciplina]**: chip "conhece só os materiais desta disciplina", pergunta (bolha preta à direita), resposta (bolha cinza) com **citação em chip limão** ("Apostila cap. 3, p. 41"), botões "Gerar resumo, 10 questões, Simulado, Flashcards", campo de pergunta + botão de microfone.
- **Simulados**: número grande da última nota + barras das últimas notas (a última em limão).
- **Avaliações e prazos**: data mono, nome, origem.

### 5.7 Biblioteca · `/biblioteca` · `Biblioteca.dc.html`
- Busca ("Buscar título, autor ou trecho…") + "+ Enviar arquivo".
- Filtros pílula: Tudo, Livros, Artigos, PDFs, Notas à mão (com contagem).
- Coluna de coleções: Por projeto e Status (Lendo agora, Para ler, Lidos).
- Grade de cartões: **capa tipográfica** (sem imagem: livro = preto, PDF = cinza, artigo = cinza claro, nota à mão = limão; tipo em mono no topo, título embaixo), título, autor, barra de leitura + %, botão "Abrir no leitor".

### 5.8 Leitor e caderno · `/biblioteca/[id]` · `Leitor.dc.html`
- Topo: "‹ Biblioteca", título, `SegmentedControl` **PDF | Caderno em branco**, "página 42 de 88".
- Barra de ferramentas pílula: **Selecionar, Caneta, Marca-texto, Texto, Borracha** (ativa = preta) + 3 cores (preto, cinza, limão) + dica mono da ferramenta atual.
- **PDF:** página branca centralizada com o PDF; por cima, uma **camada de anotações** (SVG): traços de caneta, marca-texto, notas em Caveat na margem. **O PDF original nunca é alterado**; as anotações ficam salvas separadas.
- **Caderno em branco:** página com fundo pontilhado (24px), escrita à mão.
- Coluna direita: "ANOTAÇÕES DESTA PÁGINA" (lista com o tipo de cada uma), "USAR ESTA PÁGINA" ("Perguntar ao tutor de Redes", "Virar 3 flashcards", "Ouvir a página") e "Salvo · aparece igual no celular".

### 5.9 Estudo e notas · `/estudo` · `Estudo.dc.html`
Três colunas: **Fontes do caderno** (checkbox por fonte, tipo, "+ Enviar arquivo"); **Documento** (caminho, barra de formatação, editor Tiptap, trecho marcado em limão, tarefa que "vira cartão no quadro"); **Assistente** (cartão preto "RESUMO EM ÁUDIO" com play, barra e velocidades 0,75x/1x/1,25x; "Pergunte às suas fontes" com chip "IA open source", respostas com citação e campo com microfone).

### 5.10 Modo estudo · `/modo-estudo` · `ModoEstudo.dc.html`
Tela sem menu lateral. Barra superior preta ("‹ Sair do modo estudo", sessão, "Bloco 1 de 2", tempo grande fino). Material à esquerda (texto grande, trecho em limão, botões Destacar / Virar flashcard / Anotar à mão). À direita: assistente com **botão de microfone grande (80px)**, que alterna entre "Toque e fale sua pergunta" e "Ouvindo… toque de novo para parar"; abaixo, quiz "No fim do bloco: 3 perguntas" (resposta certa fica preta, errada cinza, com explicação).

### 5.11 Foco · `/foco` · `Foco.dc.html`
Pensada para celular (390px), fundo preto `#141414`. "‹ Hoje", "Notificações pausadas", estado (PAUSADO / EM FOCO / BLOCO CONCLUÍDO), tarefa e passo, **anel de 260px** (trilho `#3A3A3A`, progresso limão) com tempo grande fino, opções 15/25/45 min, botões "Começar/Pausar" e "Recomeçar", aviso "Aviso suave 2 min antes do fim…". O cronômetro **funciona de verdade**.

### 5.12 Histórico · `/historico` · `Historico.dc.html`
Rótulo "Só você vê isto · o grupo vê apenas seu status", 4 `StatBlock` (Tarefas feitas, Tempo em foco, Materiais lidos, Hábitos), filtros (Tudo, Tarefas, Estudo, Foco, Hábitos, Arquivos) e linha do tempo agrupada por dia (hora mono, bolinha do tipo, texto, chip da área).

### 5.13 Modos de tela · `/modos` · `Modos.dc.html`
Ver seções 4 e 4.1.

### 5.14 Importar e conectar · `/importar` · `Integracoes.dc.html`
Texto: "O quadro, as notas, os projetos e a IA de estudo são do próprio Planner. Aqui você traz o que já tem nos apps antigos…". Cartões: Notion, Trello, ClickUp, Plane, Google Drive e Agenda, Samsung Notes (por arquivo), NotebookLM (só importa). Cada um com chip do tipo ("Vai e volta", "Só importa", "Por arquivo"), o que faz, "Como: …" e botão. **Na fase 1 os botões não conectam nada.**

### 5.15 Entrar · `/entrar`
Não existe no protótipo. Simples: cartão central branco, título "Personal Life Planner", e-mail, senha, botão preto "Entrar", link "Tenho um convite". Mesmo estilo.

### 5.16 Telas que vieram do app do grupo

> Acrescentado em 21/12/2026 a pedido do Gleydson. Estas telas não têm protótipo `.dc.html`: reproduzem as funções do app do grupo (V3) com os componentes e tokens deste documento. Tudo o que a pessoa cria fica salvo no navegador (`planner:dados`) até a Fase 2.

Regras comuns: um `h1` por tela; criar registro abre uma janela (`Modal`); apagar pede confirmação (`ConfirmDialog`); lista vazia mostra uma frase literal (`EmptyState`); telas irmãs usam abas que são links (`PageTabs`).

| Tela | Endereço | O que tem |
|---|---|---|
| Visão geral | `/visao-geral` | 4 indicadores, Prioridades (até 5), rosca de progresso (`role="img"`), Próximos compromissos, Lembretes, estado da rede |
| Tarefas | `/tarefas` | Filtro Todas / Pendentes / Concluídas, "Nova tarefa", prioridade em chip com texto |
| Caixa de entrada | `/tarefas/caixa-de-entrada` | "Capturar": título e descrição, sem classificar |
| Notificações | `/notificacoes` | Lembretes, "Novo lembrete", permissão de notificação do navegador (sem som, só com o app aberto) |
| Automações | `/notificacoes/automacoes` | Um modelo de regra: tarefa com prazo hoje cria lembrete. Ligar, desligar, executar agora |
| Sessões de estudo | `/academico/sessoes` | Lista, "Nova sessão", marcar feita, resumo em texto |
| Arquivo da biblioteca | `/biblioteca/arquivo?id=` | PDF enviado pela pessoa, troca de página, comentários por página, exportar em Markdown |
| Buscar | `/buscar?q=` | Campo e resultados com o tipo de cada registro; cada resultado leva à tela onde ele mora |
| Central de IA | `/central-de-ia` | 4 cartões "Ainda não ligado" e a conversa com uma API compatível com chat completions. A chave nunca é salva |
| Assistente local | `/central-de-ia/assistente` | Respostas montadas a partir dos dados, sem IA (`role="log"`) |
| Configurações | `/configuracoes` | Aparência (seção 4.3), backup, restauração, apagar dados locais, estado do dispositivo |
| Conta e sincronização | `/configuracoes/conta` | Texto sobre o login (Fase 2), estado da sincronização, endereço e modelo da IA |

Acréscimos em telas que já existiam:
- **Calendário (5.2):** visões Agenda e Ano, "Novo evento", troca de mês e de ano, cartão "Eventos criados por você".
- **Projetos (5.3):** seção "Outros projetos" abaixo do quadro.
- **Hábitos e objetivos (5.4):** "Novo hábito" e "Nova meta" (progresso de 0 a 100). Sem sequência.
- **Acadêmico (5.6):** seção "Disciplinas e notas" com média ponderada.
- **Biblioteca (5.7):** seção "Seus arquivos" (arquivos reais no IndexedDB, links, pastas, etiquetas).
- **Leitor (5.8):** lembra a última página e tem "Exportar anotações".
- **Estudo e notas (5.9):** seção "Cadernos".
- **Foco (5.11):** painel "Leitura em voz alta". O som só começa por clique.
- **Histórico (5.12):** inclui os registros criados pela pessoa e o filtro "Eventos".

Menu: os itens **Visão geral**, **Tarefas**, **Notificações**, **Central de IA** e **Configurações** entraram no menu lateral (seção 3), que passou de 13 para 18 itens. No celular, o menu "Mais" ganhou o link "Buscar em tudo".
