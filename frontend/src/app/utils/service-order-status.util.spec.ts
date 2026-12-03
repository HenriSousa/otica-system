import { getServiceOrderStatusLabel, SERVICE_ORDER_STATUSES } from './service-order-status.util';

describe('service order status translations', () => {
  it('defines all seven backend enum values in the requested order', () => {
    expect(SERVICE_ORDER_STATUSES).toEqual([
      { value: 'OPEN', label: 'Aberta' },
      { value: 'IN_PROGRESS', label: 'Em andamento' },
      { value: 'READY', label: 'Pronta' },
      { value: 'WAITING_LABORATORY', label: 'Aguardando laboratório' },
      { value: 'AWAITING_PICKUP', label: 'Aguardando retirada' },
      { value: 'DELIVERED', label: 'Entregue' },
      { value: 'CANCELED', label: 'Cancelada' }
    ]);
  });

  it('translates every official status without changing its enum value', () => {
    for (const { value, label } of SERVICE_ORDER_STATUSES) {
      expect(getServiceOrderStatusLabel(value)).toBe(label);
    }
  });

  it('keeps unknown statuses visible and displays a dash for missing status', () => {
    expect(getServiceOrderStatusLabel('LEGACY_STATUS')).toBe('LEGACY_STATUS');
    expect(getServiceOrderStatusLabel()).toBe('—');
  });
});
