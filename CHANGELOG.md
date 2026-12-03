## CRM V3 - Controle de Laboratórios

### Adicionado
- Gestão de laboratórios com cadastro, edição, listagem e ativação/desativação.
- Pedidos vinculados a OS e laboratórios, com filtros, indicadores, visualização da receita existente e histórico de movimentações.
- Fluxo próprio validado: `PENDING_SEND`, `SENT`, `IN_PRODUCTION`, `RECEIVED`, `COMPLETED` e `CANCELED`.
- Preparação manual de mensagem revisável pelo WhatsApp; abrir o link não marca o pedido como enviado.
- Entidades JPA aditivas para `laboratories`, `laboratory_orders` e `laboratory_order_history`.

### Compatibilidade
- Status e transições da OS permanecem inalterados; mudanças de status do laboratório não atualizam automaticamente a OS.
- OS com múltiplos pedidos são suportadas; pedidos ativos duplicados para o mesmo par OS/laboratório são rejeitados.
- Laboratórios vinculados são preservados e desativados em vez de excluídos fisicamente.

## Correção - Opções do Status da OS

### Corrigido
- Dropdown de status agora lista os sete valores oficiais, incluindo Aguardando laboratório e Aguardando retirada.
- Criação, edição, visualização da OS e histórico CRM compartilham os mesmos rótulos em português, preservando os enums enviados ao backend.

## CRM V3 - Aguardando Retirada

### Adicionado
- Tela CRM `/crm/awaiting-pickup` com pesquisa por cliente ou ID da OS, indicador baseado nos resultados da API, estado vazio, carregamento e tratamento de erro.
- Endpoint `GET /api/service-orders/awaiting-pickup`, consultando exclusivamente o status existente `AWAITING_PICKUP`.
- Ações para abrir a visualização existente da OS e preparar mensagem revisável no WhatsApp.
- Formatação de datas civis compartilhada, sem conversão de fuso ou alteração de dia.

### Compatibilidade
- Nenhum status, regra de transição ou registro do banco foi alterado.

## Correção - Datas de Nascimento no CRM

### Corrigido
- Datas exibidas um dia antes na tela de Aniversariantes devido à interpretação de strings `yyyy-MM-dd` como UTC pelo JavaScript e à formatação no fuso local.
- Formatação, cálculo de idade e ordenação agora usam os componentes da data civil sem conversão de fuso.
- Perfil CRM do cliente também apresenta a data de nascimento no formato `dd/MM/yyyy`.

### Compatibilidade
- Backend continua usando `LocalDate` e a API mantém o formato `yyyy-MM-dd`.
- Cadastro e edição permanecem enviando datas ISO diretamente; nenhum registro no banco foi alterado.

## v0.6 - CRM V3 - Aniversariantes & Centralized Classification

### Adicionado
- **Tela de Aniversariantes**: Novo módulo CRM para visualizar clientes aniversariantes do mês
  - Filtros por nome, CPF e telefone
  - Cálculo automático de idade
  - Ordenação por data próxima de aniversário
  - Integração com WhatsApp para mensagens personalizadas
  - Visualização de histórico (última OS, total de OS, categoria)
- **Serviço de Classificação Centralizado**: Backend service que centraliza as regras de classificação de clientes
  - Regras únicas para Novo, Recorrente, VIP e Inativo
  - Usado por Dashboard e Customer List para garantir consistência
  - Constantes: VIP_SPENDING_THRESHOLD=1000, INACTIVE_DAYS_THRESHOLD=180

### Corrigido
- Inconsistência nas métricas do Dashboard vs Customer List (agora ambos usam classificação centralizada)

### Melhorado
- Arquitetura de serviços backend com reutilização de classificação
- Consistência visual em todos os módulos CRM

## v0.5.1 - CRM UI/UX Polish

### Melhorado
- Refinamento visual do módulo CRM com foco em usabilidade e consistência.
- Nova tabela de clientes com badges de categoria, alinhamento financeiro e cabeçalhos padronizados.
- Filtros mais intuitivos, estado vazio amigável e breadcrumbs na navegação do CRM.
- Sidebar do CRM com tooltips para itens ainda em desenvolvimento.

## v0.5 - CRM V2 (Em desenvolvimento)

### Adicionado
- Dashboard do CRM
- Clientes VIP
- Clientes Inativos
- Card de Clientes Recorrentes

### Corrigido
- Vínculo entre Cliente e OS
- Remoção do RG
- Navegação do CRM unificada para a rota `/crm`

### Melhorado
- Layout da Ordem de Serviço
- Organização do dashboard em blocos temáticos
- Preparação da arquitetura para futuras áreas do CRM