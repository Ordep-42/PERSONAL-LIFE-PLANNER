# Evolução da V3 — Personal Life Planner

## Diretriz

Esta evolução parte diretamente da V3 original. A identidade visual, estrutura principal de navegação, componentes existentes, paleta verde-floresta original e fluxos já funcionais foram preservados. As mudanças são incrementais.

## Implementado nesta entrega

- Novas áreas de navegação: Ambiente acadêmico, Central de IA e Conta e sincronização.
- Ambiente acadêmico local com cadastro e remoção de disciplinas e avaliações, datas, pesos e notas.
- Central de IA com áreas de tutor, planejamento, leitura inteligente e treinador acadêmico.
- Cliente de chat compatível com endpoint `chat/completions`, configurável, sem chave persistida no localStorage.
- Tela de conta com formulário de autenticação preparado e explicitamente bloqueado até existir endpoint de backend.
- Tela de sincronização com estado online/offline e configuração de intenção de sincronizar.
- Personalização por usuário: tamanho global de fonte, paletas predefinidas, cor principal e cor de destaque personalizadas.
- Persistência independente dos novos dados acadêmicos e das configurações de integração.
- CSS responsivo para as novas telas, mantendo a linguagem visual da V3.

## Limitações deliberadas

- A tela de login não autentica usuários: não há backend de identidade, banco de dados ou autorização.
- A sincronização entre dispositivos ainda não ocorre. O toggle apenas registra a preferência.
- O chat faz uma chamada real somente se endpoint, modelo e chave válidos forem configurados. Não há RAG, contexto automático dos documentos nem execução de ações.
- As novas avaliações ainda não implementam cálculo de médias ponderadas, frequência, recuperação ou histórico letivo completo.
- A área acadêmica é uma primeira camada funcional; faltam turmas, períodos letivos, tópicos, materiais por disciplina e relatórios.
- Paletas customizadas controlam a cor principal e a cor de destaque; não há ainda editor completo de todos os tokens, cartões, ícones e fundos.
- Não foi possível executar `bun run build` nesta sessão porque as dependências não estão instaladas no ambiente e não houve instalação de pacotes. O código precisa passar por build/typecheck antes de produção.

## Segurança

- Não usar alternância de perfil como autenticação.
- Não publicar o frontend com credenciais de produção embutidas.
- A chamada direta ao provedor de IA no navegador é apenas um modo de integração/desenvolvimento; produção deve intermediar as chamadas pelo backend.
- A separação efetiva de contas deve ser aplicada no servidor, com autorização por usuário em toda consulta e mutação.

## Próximas integrações necessárias

1. API e banco de dados PostgreSQL.
2. Autenticação segura, recuperação de conta, sessões e isolamento por usuário.
3. Sincronização offline com outbox transacional, cursores, versionamento e resolução de conflitos.
4. Armazenamento de arquivos remoto e controle de acesso.
5. Serviço de IA no backend, RAG, indexação de documentos e ferramentas com confirmação.
6. Módulo acadêmico completo (períodos, disciplinas, notas, pesos, frequência, atividades e relatórios).
7. Editor de cadernos com escrita, desenho, páginas e anexos.
8. Extração de texto/OCR, destaques persistentes e pesquisa integral em PDFs.
9. Lixeira, histórico de alterações, backups automáticos e restauração granular.
10. Notificações push e automações agendadas no servidor.
