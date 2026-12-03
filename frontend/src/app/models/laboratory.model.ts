export type LaboratoryOrderStatus =
  | 'PENDING_SEND'
  | 'SENT'
  | 'IN_PRODUCTION'
  | 'RECEIVED'
  | 'COMPLETED'
  | 'CANCELED';

export interface Laboratory {
  id: number;
  name: string;
  contactName?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaveLaboratory {
  name: string;
  contactName?: string;
  phone?: string;
  whatsapp?: string;
  email?: string | null;
  address?: string;
}

export interface LaboratoryOrder {
  id: number;
  serviceOrderId: number;
  serviceOrderStatus?: string;
  customerName: string;
  customerPhone: string;
  issueDate?: string;
  deliveryDate?: string;
  rightEyeSphere?: string;
  rightEyeCylinder?: string;
  rightEyeAxis?: string;
  leftEyeSphere?: string;
  leftEyeCylinder?: string;
  leftEyeAxis?: string;
  ad?: string;
  dp?: string;
  dnp?: string;
  lensType?: string;
  laboratoryId: number;
  laboratoryName: string;
  laboratoryWhatsapp?: string;
  status: LaboratoryOrderStatus;
  sentAt?: string;
  receivedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLaboratoryOrder {
  serviceOrderId: number;
  laboratoryId: number;
  notes?: string;
}

export interface LaboratoryOrderHistory {
  id: number;
  previousStatus?: LaboratoryOrderStatus;
  newStatus: LaboratoryOrderStatus;
  notes?: string;
  createdAt: string;
}
