# Integração com API e backend

## Estado atual

O frontend V3 continua operando localmente. A tela **Conta e sincronização** permite configurar uma URL-base e registra as preferências, mas não substitui um backend real. A autenticação e a sincronização remota ainda não estão implementadas.

## Arquitetura sugerida

Monólito modular inicialmente:

- API REST `/api/v1`;
- PostgreSQL;
- autenticação por sessão segura em cookie HttpOnly, Secure e SameSite;
- autorização obrigatória por usuário;
- armazenamento de arquivos S3 compatível;
- OpenAPI como contrato;
- serviço de IA no backend;
- fila de jobs para OCR, indexação, notificações e automações.

## Recursos

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`
- `POST /auth/refresh`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- `GET /me`, `GET /me/sessions`, `DELETE /me/sessions/{id}`
- CRUD `/tasks`, `/events`, `/projects`, `/notes`, `/notebooks`, `/habits`, `/goals`, `/studies`
- `/academic/terms`, `/academic/courses`, `/academic/assessments`, `/academic/grades`, `/academic/attendance`
- `/files`, `/files/{id}/content`, `/files/{id}/index`
- `/ai/chat`, `/ai/assistants`, `/ai/knowledge-sources`
- `/notifications`, `/automations`
- `/sync/push`, `/sync/pull`

## Sincronização

Cada mutação offline deve gerar uma operação idempotente com `operationId`, entidade, `entityId`, `baseVersion`, tipo de operação e payload. O servidor retorna aceito, conflito ou rejeitado. O pull usa cursor. A fila local deve ser transacional com a gravação dos dados e nunca descartar uma operação sem confirmação.

## IA

O navegador não deve guardar credenciais de produção. O backend valida usuário, permissões e fontes de contexto; aplica limites; chama o provedor; registra rastreabilidade; e exige confirmação explícita antes de gravar ou excluir dados. Respostas devem distinguir informação encontrada nos materiais do conhecimento geral.

## Arquivos

O armazenamento atual é IndexedDB local. A futura camada remota deve oferecer upload multipart ou URL assinada, validação MIME/tamanho, checksum, download autorizado, remoção e política de retenção.

## Segurança

A alternância Larissa/Pedro no frontend não é autenticação. Todo acesso deve ser filtrado e autorizado no servidor. Nunca confiar em `owner` enviado pelo cliente. Não colocar segredos no bundle do frontend ou em `localStorage`.
