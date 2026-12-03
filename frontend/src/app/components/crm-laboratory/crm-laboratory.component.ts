import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ServiceOrder } from '../../models/service-order.model';
import {
  CreateLaboratoryOrder,
  Laboratory,
  LaboratoryOrder,
  LaboratoryOrderHistory,
  LaboratoryOrderStatus,
  SaveLaboratory
} from '../../models/laboratory.model';
import { ServiceOrderService } from '../../services/service-order.service';
import { LaboratoryService } from '../../services/laboratory.service';
import { LaboratoryWhatsAppService } from '../../services/laboratory-whatsapp.service';
import {
  getAllowedLaboratoryOrderTransitions,
  getLaboratoryOrderStatusLabel,
  LABORATORY_ORDER_STATUSES
} from '../../utils/laboratory-order-status.util';
import { formatDateOnly } from '../../utils/date-only.util';
import { getServiceOrderStatusLabel } from '../../utils/service-order-status.util';

@Component({
  selector: 'app-crm-laboratory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './crm-laboratory.component.html',
  styleUrls: ['./crm-laboratory.component.scss']
})
export class CrmLaboratoryComponent implements OnInit {
  orders: LaboratoryOrder[] = [];
  laboratories: Laboratory[] = [];
  activeLaboratories: Laboratory[] = [];
  serviceOrders: ServiceOrder[] = [];
  history: LaboratoryOrderHistory[] = [];
  selectedOrder: LaboratoryOrder | null = null;

  loading = false;
  saving = false;
  error = '';
  success = '';
  activeTab: 'orders' | 'laboratories' = 'orders';
  searchTerm = '';
  laboratoryFilter = '';
  statusFilter = '';
  showLaboratoryForm = false;
  showOrderForm = false;
  selectedLaboratory: Laboratory | null = null;
  laboratoryDraft: SaveLaboratory = this.emptyLaboratoryDraft();
  orderDraft: CreateLaboratoryOrder = { serviceOrderId: 0, laboratoryId: 0, notes: '' };
  nextStatus: LaboratoryOrderStatus | '' = '';
  statusNotes = '';
  whatsappMessage = '';

  readonly statusOptions = LABORATORY_ORDER_STATUSES;

  constructor(
    private laboratoryService: LaboratoryService,
    private serviceOrderService: ServiceOrderService,
    private whatsappService: LaboratoryWhatsAppService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      orders: this.laboratoryService.findOrders(),
      laboratories: this.laboratoryService.findLaboratories()
    }).subscribe({
      next: ({ orders, laboratories }) => {
        this.orders = orders;
        this.laboratories = laboratories;
        this.activeLaboratories = laboratories.filter((laboratory) => laboratory.active);
        this.loading = false;
      },
      error: () => {
        this.error = 'Não foi possível carregar os dados do laboratório.';
        this.loading = false;
      }
    });
  }

  get filteredOrders(): LaboratoryOrder[] {
    const term = this.normalize(this.searchTerm.trim());
    return this.orders.filter((order) => {
      const matchesSearch = !term
        || String(order.serviceOrderId).includes(term)
        || this.normalize(order.customerName).includes(term)
        || this.normalize(order.laboratoryName).includes(term);
      const matchesLaboratory = !this.laboratoryFilter
        || String(order.laboratoryId) === this.laboratoryFilter;
      const matchesStatus = !this.statusFilter || order.status === this.statusFilter;
      return matchesSearch && matchesLaboratory && matchesStatus;
    });
  }

  get pendingCount(): number {
    return this.countByStatus('PENDING_SEND');
  }

  get sentCount(): number {
    return this.countByStatus('SENT');
  }

  get productionCount(): number {
    return this.countByStatus('IN_PRODUCTION');
  }

  get receivedCount(): number {
    return this.countByStatus('RECEIVED');
  }

  get selectedServiceOrder(): ServiceOrder | undefined {
    return this.serviceOrders.find((order) => order.id === Number(this.orderDraft.serviceOrderId));
  }

  get availableTransitions(): LaboratoryOrderStatus[] {
    return this.selectedOrder
      ? getAllowedLaboratoryOrderTransitions(this.selectedOrder.status)
      : [];
  }

  setTab(tab: 'orders' | 'laboratories'): void {
    this.activeTab = tab;
    this.clearMessages();
  }

  createLaboratory(): void {
    this.selectedLaboratory = null;
    this.laboratoryDraft = this.emptyLaboratoryDraft();
    this.showLaboratoryForm = true;
    this.clearMessages();
  }

  editLaboratory(laboratory: Laboratory): void {
    this.selectedLaboratory = laboratory;
    this.laboratoryDraft = {
      name: laboratory.name,
      contactName: laboratory.contactName || '',
      phone: laboratory.phone || '',
      whatsapp: laboratory.whatsapp || '',
      email: laboratory.email || '',
      address: laboratory.address || ''
    };
    this.showLaboratoryForm = true;
    this.clearMessages();
  }

  saveLaboratory(): void {
    const payload: SaveLaboratory = {
      ...this.laboratoryDraft,
      name: this.laboratoryDraft.name.trim(),
      email: this.laboratoryDraft.email?.trim() || null
    };
    if (!payload.name) {
      this.error = 'Informe o nome do laboratório.';
      return;
    }

    this.saving = true;
    this.clearMessages();
    const request = this.selectedLaboratory
      ? this.laboratoryService.updateLaboratory(this.selectedLaboratory.id, payload)
      : this.laboratoryService.createLaboratory(payload);
    request.subscribe({
      next: () => {
        this.showLaboratoryForm = false;
        this.saving = false;
        this.success = 'Laboratório salvo com sucesso.';
        this.load();
      },
      error: () => {
        this.saving = false;
        this.error = 'Não foi possível salvar o laboratório.';
      }
    });
  }

  toggleLaboratory(laboratory: Laboratory): void {
    const action = laboratory.active ? 'desativar' : 'ativar';
    if (!window.confirm(`Deseja ${action} o laboratório ${laboratory.name}?`)) {
      return;
    }

    this.laboratoryService.setLaboratoryActive(laboratory.id, !laboratory.active).subscribe({
      next: () => {
        this.success = `Laboratório ${laboratory.active ? 'desativado' : 'ativado'} com sucesso.`;
        this.load();
      },
      error: () => {
        this.error = 'Não foi possível alterar a situação do laboratório.';
      }
    });
  }

  createOrder(): void {
    this.clearMessages();
    forkJoin({
      orders: this.serviceOrderService.findAll(),
      laboratories: this.laboratoryService.findActiveLaboratories()
    }).subscribe({
      next: ({ orders, laboratories }) => {
        this.serviceOrders = orders;
        this.activeLaboratories = laboratories;
        this.orderDraft = { serviceOrderId: 0, laboratoryId: 0, notes: '' };
        this.showOrderForm = true;
      },
      error: () => {
        this.error = 'Não foi possível carregar OS e laboratórios ativos.';
      }
    });
  }

  saveOrder(): void {
    if (!this.orderDraft.serviceOrderId || !this.orderDraft.laboratoryId) {
      this.error = 'Selecione a OS e o laboratório.';
      return;
    }

    this.saving = true;
    this.clearMessages();
    this.laboratoryService.createOrder(this.orderDraft).subscribe({
      next: () => {
        this.saving = false;
        this.showOrderForm = false;
        this.success = 'Pedido de laboratório criado.';
        this.load();
      },
      error: (response) => {
        this.saving = false;
        this.error = response?.error?.message || 'Não foi possível criar o pedido.';
      }
    });
  }

  openDetails(order: LaboratoryOrder): void {
    this.clearMessages();
    forkJoin({
      details: this.laboratoryService.findOrder(order.id),
      history: this.laboratoryService.findOrderHistory(order.id)
    }).subscribe({
      next: ({ details, history }) => {
        this.selectedOrder = details;
        this.history = history;
        this.nextStatus = '';
        this.statusNotes = '';
        this.whatsappMessage = '';
      },
      error: () => {
        this.error = 'Não foi possível carregar o pedido e seu histórico.';
      }
    });
  }

  closeDetails(): void {
    this.selectedOrder = null;
    this.history = [];
    this.whatsappMessage = '';
  }

  updateStatus(): void {
    if (!this.selectedOrder || !this.nextStatus) {
      return;
    }
    if (this.nextStatus === 'SENT'
      && !window.confirm('Confirma que o pedido foi enviado manualmente ao laboratório?')) {
      return;
    }

    this.saving = true;
    this.laboratoryService.updateOrderStatus(
      this.selectedOrder.id,
      this.nextStatus,
      this.statusNotes.trim() || undefined
    ).subscribe({
      next: (updated) => {
        this.selectedOrder = updated;
        this.nextStatus = '';
        this.statusNotes = '';
        this.success = 'Status atualizado e registrado no histórico.';
        this.saving = false;
        this.refreshOrderData(updated.id);
      },
      error: (response) => {
        this.saving = false;
        this.error = response?.error?.message || 'Não foi possível atualizar o status.';
      }
    });
  }

  prepareWhatsApp(): void {
    if (!this.selectedOrder) {
      return;
    }
    this.whatsappMessage = this.whatsappService.buildMessage(this.selectedOrder);
  }

  openWhatsApp(): void {
    if (!this.selectedOrder || !this.whatsappMessage.trim()) {
      return;
    }
    const url = this.whatsappService.buildUrl(this.selectedOrder, this.whatsappMessage);
    if (!url) {
      this.error = 'Cadastre o WhatsApp do laboratório para preparar a conversa.';
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  statusLabel(status: LaboratoryOrderStatus): string {
    return getLaboratoryOrderStatusLabel(status);
  }

  serviceOrderStatusLabel(status?: string): string {
    return getServiceOrderStatusLabel(status);
  }

  statusClass(status: LaboratoryOrderStatus): string {
    return `status-${status.toLowerCase().replace(/_/g, '-')}`;
  }

  formatDate(value?: string): string {
    return formatDateOnly(value);
  }

  formatDateTime(value?: string): string {
    if (!value) {
      return '—';
    }
    const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value);
    return match ? `${formatDateOnly(match[1])} ${match[2]}` : value;
  }

  opticalValue(value?: string): string {
    return value?.trim() || '—';
  }

  closeLaboratoryForm(): void {
    this.showLaboratoryForm = false;
  }

  closeOrderForm(): void {
    this.showOrderForm = false;
  }

  private countByStatus(status: LaboratoryOrderStatus): number {
    return this.orders.filter((order) => order.status === status).length;
  }

  private refreshOrderData(id: number): void {
    forkJoin({
      details: this.laboratoryService.findOrder(id),
      history: this.laboratoryService.findOrderHistory(id),
      orders: this.laboratoryService.findOrders()
    }).subscribe({
      next: ({ details, history, orders }) => {
        this.selectedOrder = details;
        this.history = history;
        this.orders = orders;
      },
      error: () => {
        this.error = 'Status salvo, mas não foi possível atualizar a tela.';
      }
    });
  }

  private emptyLaboratoryDraft(): SaveLaboratory {
    return { name: '', contactName: '', phone: '', whatsapp: '', email: '', address: '' };
  }

  private normalize(value: string): string {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  private clearMessages(): void {
    this.error = '';
    this.success = '';
  }
}
