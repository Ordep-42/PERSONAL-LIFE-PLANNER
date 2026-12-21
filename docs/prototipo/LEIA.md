# Protótipo (referência visual)

Estes arquivos **não são código do app**. São a referência de como cada tela deve ficar.

- `telas/`: imagens de cada tela (cada imagem mostra duas telas lado a lado; o nome do arquivo de cada uma aparece no topo).
- `codigo/`: o código do protótipo, tela por tela. Use para copiar **textos, cores, tamanhos, espaçamentos e dados de exemplo**.

Os arquivos `.dc.html` usam um formato próprio de protótipo:
- `{{nome}}` é um valor calculado no `renderVals()` do script no fim do arquivo;
- `<sc-for list=... as=...>` repete um bloco para cada item de uma lista;
- `<sc-if value=...>` mostra o bloco só se o valor for verdadeiro;
- `<dc-import name="Sidebar">` insere o menu lateral (arquivo `Sidebar.dc.html`).

**Não copie esse formato.** Reescreva em React + Tailwind, seguindo o `docs/DESIGN.md`.

| Arquivo | Tela | Rota no app |
|---|---|---|
| Main.dc.html | Hoje | /hoje |
| Calendario.dc.html | Calendário | /calendario |
| Kanban.dc.html | Projetos | /projetos |
| Habitos.dc.html | Hábitos e objetivos | /habitos |
| Rotinas.dc.html | Demandas fixas | /demandas-fixas |
| Academico.dc.html | Acadêmico | /academico |
| Biblioteca.dc.html | Biblioteca | /biblioteca |
| Leitor.dc.html | Leitor e caderno | /biblioteca/[id] |
| Estudo.dc.html | Estudo e notas | /estudo |
| ModoEstudo.dc.html | Modo estudo | /modo-estudo |
| Foco.dc.html | Foco (celular) | /foco |
| Historico.dc.html | Histórico | /historico |
| Modos.dc.html | Modos de tela | /modos |
| Integracoes.dc.html | Importar e conectar | /importar |
| Sidebar.dc.html | Menu lateral de vidro | (componente) |
