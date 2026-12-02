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