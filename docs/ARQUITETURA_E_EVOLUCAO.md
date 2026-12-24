# Arquitetura e plano de evolução incremental da V3

## Princípio

A V3 é a base de produto e de interface. Não redesenhar nem substituir módulos funcionais sem necessidade. Evoluir por extrações pequenas e verificáveis.

## Estado atual

- `App.tsx`: UI, estado e regras ainda acoplados.
- `styles.css`: identidade visual atual.
- `localStorage`: estado estruturado.
- IndexedDB: blobs de arquivos.
- Service Worker: cache básico do shell.
- `infrastructure/storage/fileStore.ts`: camada extraída de persistência binária.
- `infrastructure/api/*`: contratos e cliente HTTP preparados, ainda não conectados.

## Estrutura-alvo, sem migração em massa

```text
src/
├── app/
│   ├── App.tsx                 # composição e providers
│   └── navigation.ts
├── modules/
│   ├── dashboard/
│   ├── inbox/
│   ├── tasks/
│   ├── calendar/
│   ├── projects/
│   ├── notes/
│   ├── library/
│   ├── pdf-reader/
│   ├── studies/
│   ├── habits/
│   ├── goals/
│   ├── focus/
│   ├── timeline/
│   ├── notifications/
│   ├── automations/
│   └── assistant/
├── infrastructure/
│   ├── storage/
│   ├── api/
│   ├── auth/
│   ├── sync/
│   └── files/
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── types/
│   └── utils/
└── styles.css
```

## Sequência de refatoração segura

1. Extrair utilitários puros (datas, formatação, IDs) sem alterar comportamento.
2. Extrair `fileStore` (feito nesta entrega).
3. Extrair backup/restore para `infrastructure/backup`.
4. Extrair notificações para `infrastructure/notifications`.
5. Extrair leitura em voz alta para `modules/reader`.
6. Extrair regras de tarefas para `modules/tasks`.
7. Extrair calendário e detecção de conflito para `modules/calendar`.
8. Separar componentes visuais por página.
9. Introduzir testes de regressão antes de alterar regras de negócio.

Após cada passo, executar `bun check` e `bun run build` e verificar as telas tocadas.

## Princípios de código

- UI não deve abrir IndexedDB diretamente.
- Regras de domínio não devem depender de JSX.
- Persistência deve ser acessada por interfaces.
- Dados importados devem ser validados antes de substituir estado atual.
- Não mudar a chave de storage sem migração.
- Evitar `any` em novos arquivos.
- Erros devem ser apresentados ao usuário sem apagar dados.
- Nunca fazer uma migração destrutiva sem backup e validação de contagens.
