import { Router } from '@angular/router';
import { of } from 'rxjs';
import { LaboratoryOrder } from '../../models/laboratory.model';
import { LaboratoryService } from '../../services/laboratory.service';
import { LaboratoryWhatsAppService } from '../../services/laboratory-whatsapp.service';
import { ServiceOrderService } from '../../services/service-order.service';
import { CrmLaboratoryComponent } from './crm-laboratory.component';

describe('CrmLaboratoryComponent', () => {
  let component: CrmLaboratoryComponent;
  let laboratoryService: jasmine.SpyObj<LaboratoryService>;
  let orderService: jasmine.SpyObj<ServiceOrderService>;
  let whatsappService: jasmine.SpyObj<LaboratoryWhatsAppService>;

  const orders: LaboratoryOrder[] = [
    {
      id: 1,
      serviceOrderId: 101,
      customerName: 'João Silva',
      customerPhone: '81999990000',
      laboratoryId: 11,
      laboratoryName: 'Lab Recife',
      status: 'PENDING_SEND',
      issueDate: '2026-12-01',
      createdAt: '2026-12-01T10:00:00',
      updatedAt: '2026-12-01T10:00:00'
    },
    {
      id: 2,
      serviceOrderId: 202,
      customerName: 'Maria Souza',
      customerPhone: '81988880000',
      laboratoryId: 22,
      laboratoryName: 'Lab Olinda',
      status: 'IN_PRODUCTION',
      createdAt: '2026-12-01T11:00:00',
      updatedAt: '2026-12-01T11:00:00'
    }
  ];

  beforeEach(() => {
    laboratoryService = jasmine.createSpyObj<LaboratoryService>('LaboratoryService', [
      'findOrders', 'findLaboratories', 'findActiveLaboratories', 'findOrder', 'findOrderHistory', 'updateOrderStatus'
    ]);
    orderService = jasmine.createSpyObj<ServiceOrderService>('ServiceOrderService', ['findAll']);
    whatsappService = jasmine.createSpyObj<LaboratoryWhatsAppService>('LaboratoryWhatsAppService', [
      'buildMessage', 'buildUrl'
    ]);
    component = new CrmLaboratoryComponent(
      laboratoryService,
      orderService,
      whatsappService
    );
  });

  it('filters orders by OS number, customer, laboratory, and status and calculates indicators from API rows', () => {
    component.orders = orders;
    component.searchTerm = 'joao';
    expect(component.filteredOrders.map((order) => order.id)).toEqual([1]);

    component.searchTerm = '202';
    expect(component.filteredOrders.map((order) => order.id)).toEqual([2]);

    component.searchTerm = '';
    component.laboratoryFilter = '22';
    component.statusFilter = 'IN_PRODUCTION';
    expect(component.filteredOrders.map((order) => order.id)).toEqual([2]);
    expect(component.pendingCount).toBe(1);
    expect(component.productionCount).toBe(1);
    expect(component.sentCount).toBe(0);
  });

  it('formats calendar dates and local movement timestamps without timezone conversion', () => {
    expect(component.formatDate('1995-12-25')).toBe('25/12/1995');
    expect(component.formatDateTime('2026-12-01T08:45:59')).toBe('01/12/2026 08:45');
  });

  it('prepares and opens WhatsApp without changing the order status', () => {
    const openSpy = spyOn(window, 'open');
    component.selectedOrder = orders[0];
    whatsappService.buildMessage.and.returnValue('Revisar pedido');
    whatsappService.buildUrl.and.returnValue('https://wa.me/5581999900000?text=Revisar');

    component.prepareWhatsApp();
    component.openWhatsApp();

    expect(openSpy).toHaveBeenCalled();
    expect(component.selectedOrder.status).toBe('PENDING_SEND');
    expect(laboratoryService.updateOrderStatus).not.toHaveBeenCalled();
  });

  it('loads the initial order and laboratory collections', () => {
    laboratoryService.findOrders.and.returnValue(of(orders));
    laboratoryService.findLaboratories.and.returnValue(of([]));

    component.load();

    expect(component.orders).toEqual(orders);
    expect(component.loading).toBeFalse();
  });

  it('keeps inactive laboratories in administration but only active ones available for new orders', () => {
    const activeLaboratory = {
      id: 11,
      name: 'Lab Ativo',
      active: true,
      createdAt: '',
      updatedAt: ''
    };
    const inactiveLaboratory = {
      id: 22,
      name: 'Lab Inativo',
      active: false,
      createdAt: '',
      updatedAt: ''
    };
    laboratoryService.findOrders.and.returnValue(of(orders));
    laboratoryService.findLaboratories.and.returnValue(of([activeLaboratory, inactiveLaboratory]));
    orderService.findAll.and.returnValue(of([]));
    laboratoryService.findActiveLaboratories.and.returnValue(of([activeLaboratory]));

    component.load();
    component.createOrder();

    expect(component.laboratories.map((laboratory) => laboratory.id)).toEqual([11, 22]);
    expect(component.activeLaboratories.map((laboratory) => laboratory.id)).toEqual([11]);
  });
});
