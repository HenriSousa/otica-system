import {
  getAllowedLaboratoryOrderTransitions,
  getLaboratoryOrderStatusLabel,
  LABORATORY_ORDER_STATUSES
} from './laboratory-order-status.util';

describe('laboratory order statuses', () => {
  it('translates all laboratory order states', () => {
    expect(LABORATORY_ORDER_STATUSES).toEqual([
      { value: 'PENDING_SEND', label: 'Aguardando envio' },
      { value: 'SENT', label: 'Enviado ao laboratório' },
      { value: 'IN_PRODUCTION', label: 'Em produção' },
      { value: 'RECEIVED', label: 'Recebido pela ótica' },
      { value: 'COMPLETED', label: 'Finalizado' },
      { value: 'CANCELED', label: 'Cancelado' }
    ]);
    expect(getLaboratoryOrderStatusLabel('PENDING_SEND')).toBe('Aguardando envio');
  });

  it('allows only the declared forward transitions and cancellation', () => {
    expect(getAllowedLaboratoryOrderTransitions('PENDING_SEND')).toEqual(['SENT', 'CANCELED']);
    expect(getAllowedLaboratoryOrderTransitions('SENT')).toEqual(['IN_PRODUCTION', 'RECEIVED', 'CANCELED']);
    expect(getAllowedLaboratoryOrderTransitions('IN_PRODUCTION')).toEqual(['RECEIVED', 'CANCELED']);
    expect(getAllowedLaboratoryOrderTransitions('RECEIVED')).toEqual(['COMPLETED', 'CANCELED']);
    expect(getAllowedLaboratoryOrderTransitions('COMPLETED')).toEqual([]);
    expect(getAllowedLaboratoryOrderTransitions('CANCELED')).toEqual([]);
  });
});
