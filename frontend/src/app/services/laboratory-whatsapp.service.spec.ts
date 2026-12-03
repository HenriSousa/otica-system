import { LaboratoryOrder } from '../models/laboratory.model';
import { LaboratoryWhatsAppService } from './laboratory-whatsapp.service';

describe('LaboratoryWhatsAppService', () => {
  const service = new LaboratoryWhatsAppService();
  const order: LaboratoryOrder = {
    id: 12,
    serviceOrderId: 45,
    customerName: 'Cliente Exemplo',
    customerPhone: '81999990000',
    rightEyeSphere: '-2.00',
    rightEyeCylinder: '-0.50',
    rightEyeAxis: '180',
    leftEyeSphere: '-1.75',
    leftEyeCylinder: '-0.25',
    leftEyeAxis: '170',
    ad: '2.00',
    dp: '64',
    dnp: '32/32',
    lensType: 'Multifocal',
    laboratoryId: 3,
    laboratoryName: 'Lab Exemplo',
    laboratoryWhatsapp: '(81) 3333-4444',
    status: 'PENDING_SEND',
    createdAt: '2026-12-01T10:00:00',
    updatedAt: '2026-12-01T10:00:00'
  };

  it('includes the OS and existing prescription fields in the message', () => {
    const message = service.buildMessage(order);

    expect(message).toContain('OS #45');
    expect(message).toContain('Cliente: Cliente Exemplo');
    expect(message).toContain('OD: Esf. -2.00 | Cil. -0.50 | Eixo 180');
    expect(message).toContain('OE: Esf. -1.75 | Cil. -0.25 | Eixo 170');
    expect(message).toContain('AD: 2.00 | DP: 64 | DNP: 32/32');
  });

  it('normalizes the laboratory phone and encodes the reviewed message', () => {
    const message = 'Pedido revisado pelo usuário';

    expect(service.buildUrl(order, message)).toBe(
      `https://wa.me/558133334444?text=${encodeURIComponent(message)}`
    );
  });

  it('does not build a WhatsApp link without a laboratory number', () => {
    expect(service.buildUrl({ ...order, laboratoryWhatsapp: '' })).toBeNull();
  });
});
