import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ServiceOrder } from '../../models/service-order.model';
import { ServiceOrderService } from '../../services/service-order.service';
import { formatDateOnly } from '../../utils/date-only.util';

@Component({
  selector: 'app-crm-awaiting-pickup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './crm-awaiting-pickup.component.html',
  styleUrls: ['./crm-awaiting-pickup.component.scss']
})
export class CrmAwaitingPickupComponent implements OnInit {
  orders: ServiceOrder[] = [];
  filteredOrders: ServiceOrder[] = [];
  loading = false;
  error = '';
  searchTerm = '';

  constructor(
    private serviceOrderService: ServiceOrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.error = '';

    this.serviceOrderService.findAwaitingPickup().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.error = 'Não foi possível carregar as ordens aguardando retirada.';
        this.loading = false;
      }
    });
  }

  applyFilter(): void {
    const term = this.normalize(this.searchTerm.trim());
    this.filteredOrders = this.orders.filter((order) => {
      const matchesName = this.normalize(order.customerName || '').includes(term);
      const matchesId = String(order.id ?? '').includes(term);
      return !term || matchesName || matchesId;
    });
  }

  clearFilter(): void {
    this.searchTerm = '';
    this.applyFilter();
  }

  viewOrder(id?: number): void {
    if (id !== undefined && id !== null) {
      this.router.navigate([`/service-orders/${id}/view`]);
    }
  }

  openWhatsApp(order: ServiceOrder): void {
    const digits = (order.customerPhone || '').replace(/\D/g, '');
    if (!digits) {
      return;
    }

    const phone = digits.startsWith('55') ? digits : `55${digits}`;
    const message = 'Olá, tudo bem? Aqui é da DK VISION! Estamos entrando em contato para avisar que seus óculos estão disponíveis para retirada em nossa loja. Aguardamos sua visita!';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  formatDate(value?: string): string {
    return formatDateOnly(value);
  }

  private normalize(value: string): string {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
}
