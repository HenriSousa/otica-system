import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ServiceOrder } from '../../models/service-order.model';
import { ServiceOrderService } from '../../services/service-order.service';
import { CrmAwaitingPickupComponent } from './crm-awaiting-pickup.component';

describe('CrmAwaitingPickupComponent', () => {
  const orders: ServiceOrder[] = [
    {
      id: 101,
      customerName: 'João Silva',
      customerPhone: '(81) 99999-1234',
      issueDate: '2026-07-01',
      deliveryDate: '2026-07-10',
      status: 'AWAITING_PICKUP'
    },
    {
      id: 202,
      customerName: 'Maria Souza',
      customerPhone: '5581998887766',
      issueDate: '2026-06-20',
      status: 'AWAITING_PICKUP'
    }
  ];

  let service: jasmine.SpyObj<ServiceOrderService>;
  let router: jasmine.SpyObj<Router>;
  let component: CrmAwaitingPickupComponent;

  beforeEach(() => {
    service = jasmine.createSpyObj<ServiceOrderService>('ServiceOrderService', ['findAwaitingPickup']);
    service.findAwaitingPickup.and.returnValue(of(orders));
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    component = new CrmAwaitingPickupComponent(service, router);
  });

  it('loads the waiting pickup orders and filters by normalized customer name or order ID', () => {
    component.ngOnInit();

    component.searchTerm = 'joao';
    component.applyFilter();
    expect(component.filteredOrders.map((order) => order.id)).toEqual([101]);

    component.searchTerm = '202';
    component.applyFilter();
    expect(component.filteredOrders.map((order) => order.id)).toEqual([202]);
  });

  it('navigates to the existing service order view', () => {
    component.viewOrder(101);

    expect(router.navigate).toHaveBeenCalledWith(['/service-orders/101/view']);
  });

  it('opens WhatsApp with a normalized Brazilian phone and encoded message', () => {
    const openSpy = spyOn(window, 'open');
    component.openWhatsApp(orders[0]);

    const message = 'Olá, tudo bem? Aqui é da DK VISION! Estamos entrando em contato para avisar que seus óculos estão disponíveis para retirada em nossa loja. Aguardamos sua visita!';
    expect(openSpy).toHaveBeenCalledWith(
      `https://wa.me/5581999991234?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('preserves date-only values while formatting them', () => {
    expect(component.formatDate('1995-12-25')).toBe('25/12/1995');
    expect(component.formatDate('1988-02-29')).toBe('29/02/1988');
  });

  it('keeps an empty result set ready for the empty state', () => {
    service.findAwaitingPickup.and.returnValue(of([]));

    component.loadOrders();

    expect(component.orders).toEqual([]);
    expect(component.filteredOrders).toEqual([]);
    expect(component.loading).toBeFalse();
  });

  it('shows an error when the endpoint fails', () => {
    service.findAwaitingPickup.and.returnValue(throwError(() => new Error('network error')));

    component.loadOrders();

    expect(component.error).toContain('Não foi possível carregar');
    expect(component.loading).toBeFalse();
  });
});
