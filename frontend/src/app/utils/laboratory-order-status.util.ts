import { LaboratoryOrderStatus } from '../models/laboratory.model';

export const LABORATORY_ORDER_STATUSES: ReadonlyArray<{ value: LaboratoryOrderStatus; label: string }> = [
  { value: 'PENDING_SEND', label: 'Aguardando envio' },
  { value: 'SENT', label: 'Enviado ao laboratório' },
  { value: 'IN_PRODUCTION', label: 'Em produção' },
  { value: 'RECEIVED', label: 'Recebido pela ótica' },
  { value: 'COMPLETED', label: 'Finalizado' },
  { value: 'CANCELED', label: 'Cancelado' }
];

const statusLabels = new Map(LABORATORY_ORDER_STATUSES.map(({ value, label }) => [value, label]));

const allowedTransitions: Record<LaboratoryOrderStatus, LaboratoryOrderStatus[]> = {
  PENDING_SEND: ['SENT', 'CANCELED'],
  SENT: ['IN_PRODUCTION', 'RECEIVED', 'CANCELED'],
  IN_PRODUCTION: ['RECEIVED', 'CANCELED'],
  RECEIVED: ['COMPLETED', 'CANCELED'],
  COMPLETED: [],
  CANCELED: []
};

export function getLaboratoryOrderStatusLabel(status: LaboratoryOrderStatus): string {
  return statusLabels.get(status) || status;
}

export function getAllowedLaboratoryOrderTransitions(status: LaboratoryOrderStatus): LaboratoryOrderStatus[] {
  return allowedTransitions[status];
}
