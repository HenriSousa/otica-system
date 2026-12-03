export const SERVICE_ORDER_STATUSES = [
  { value: 'OPEN', label: 'Aberta' },
  { value: 'IN_PROGRESS', label: 'Em andamento' },
  { value: 'READY', label: 'Pronta' },
  { value: 'WAITING_LABORATORY', label: 'Aguardando laboratório' },
  { value: 'AWAITING_PICKUP', label: 'Aguardando retirada' },
  { value: 'DELIVERED', label: 'Entregue' },
  { value: 'CANCELED', label: 'Cancelada' }
] as const;

const serviceOrderStatusLabels = new Map<string, string>(
  SERVICE_ORDER_STATUSES.map(({ value, label }) => [value, label])
);

export function getServiceOrderStatusLabel(status?: string | null): string {
  if (!status) {
    return '—';
  }

  return serviceOrderStatusLabels.get(status) || status;
}
