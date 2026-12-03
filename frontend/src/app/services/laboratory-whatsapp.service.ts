import { Injectable } from '@angular/core';
import { LaboratoryOrder } from '../models/laboratory.model';

@Injectable({ providedIn: 'root' })
export class LaboratoryWhatsAppService {
  buildMessage(order: LaboratoryOrder): string {
    const prescription = [
      `OD: Esf. ${order.rightEyeSphere || '—'} | Cil. ${order.rightEyeCylinder || '—'} | Eixo ${order.rightEyeAxis || '—'}`,
      `OE: Esf. ${order.leftEyeSphere || '—'} | Cil. ${order.leftEyeCylinder || '—'} | Eixo ${order.leftEyeAxis || '—'}`,
      `AD: ${order.ad || '—'} | DP: ${order.dp || '—'} | DNP: ${order.dnp || '—'}`
    ].join('\n');

    return [
      `Olá, ${order.laboratoryName}!`,
      '',
      `Segue pedido do laboratório #${order.id}, referente à OS #${order.serviceOrderId}.`,
      `Cliente: ${order.customerName}`,
      `Tipo de lente: ${order.lensType || 'Não informado'}`,
      '',
      'Receita óptica:',
      prescription,
      '',
      'Por favor, confirme o recebimento deste pedido.'
    ].join('\n');
  }

  buildUrl(order: LaboratoryOrder, message = this.buildMessage(order)): string | null {
    const digits = (order.laboratoryWhatsapp || '').replace(/\D/g, '');
    if (!digits) {
      return null;
    }

    const phone = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }
}
