import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { BirthdayService, BirthdayCustomer } from '../../services/birthday.service';
import { CustomerClassificationService } from '../../services/customer-classification.service';
import { formatDateOnly, parseDateOnly } from '../../utils/date-only.util';

type CustomerCategory = 'Novo' | 'Recorrente' | 'VIP' | 'Inativo';

interface BirthdayView {
  customer: BirthdayCustomer;
  category: CustomerCategory;
  age: number;
}

@Component({
  selector: 'app-crm-birthdays',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './crm-birthdays.component.html',
  styleUrls: ['./crm-birthdays.component.scss']
})
export class CrmBirthdaysComponent implements OnInit {
  customers: BirthdayView[] = [];
  loading = false;
  error = '';
  nameFilter = '';
  cpfFilter = '';
  phoneFilter = '';

  private allCustomers: BirthdayView[] = [];

  constructor(
    private birthdayService: BirthdayService,
    private classificationService: CustomerClassificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadBirthdays();
  }

  loadBirthdays(): void {
    this.loading = true;
    this.error = '';

    this.birthdayService.getBirthdayCustomers().subscribe({
      next: (customers) => {
        this.allCustomers = customers
          .map((customer) => ({
            customer,
            category: this.classificationService.classifyBirthday(customer) as CustomerCategory,
            age: this.calculateAge(customer.birthDate)
          }))
          .sort((a, b) => this.compareBirthdayOrder(a.customer.birthDate, b.customer.birthDate));
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Erro ao carregar aniversariantes.';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    const normalize = (value: string | undefined) =>
      (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    this.customers = this.allCustomers.filter((view) => {
      const customer = view.customer;
      const matchesName = !this.nameFilter || normalize(customer.customerName).includes(normalize(this.nameFilter));
      const matchesCpf = !this.cpfFilter || normalize(customer.customerCpf).includes(normalize(this.cpfFilter));
      const matchesPhone = !this.phoneFilter || normalize(customer.customerPhone).includes(normalize(this.phoneFilter));

      return matchesName && matchesCpf && matchesPhone;
    });
  }

  clearFilters(): void {
    this.nameFilter = '';
    this.cpfFilter = '';
    this.phoneFilter = '';
    this.applyFilters();
  }

  openCustomerProfile(customerId: number): void {
    this.router.navigate(['/crm/customers', customerId]);
  }

  openWhatsApp(customer: BirthdayCustomer): void {
    const message = `Olá, ${customer.customerName}!\n\nToda a equipe da DK Vision deseja um feliz aniversário!\n\nAproveitamos para agradecer pela confiança em nossa ótica.\n\nConte sempre conosco!\n\nEquipe DK Vision.`;
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/55${customer.customerPhone}?text=${encoded}`;
    window.open(url, '_blank');
  }

  formatDate(value?: string): string {
    return formatDateOnly(value);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  }

  getCategoryClass(category: CustomerCategory): string {
    switch (category) {
      case 'Recorrente':
        return 'recorrente';
      case 'VIP':
        return 'vip';
      case 'Inativo':
        return 'inativo';
      default:
        return 'novo';
    }
  }

  private calculateAge(birthDate?: string): number {
    if (!birthDate) {
      return 0;
    }

    const birth = parseDateOnly(birthDate);
    if (!birth) {
      return 0;
    }

    const today = new Date();
    let age = today.getFullYear() - birth.year;
    const currentMonth = today.getMonth() + 1;

    if (currentMonth < birth.month || (currentMonth === birth.month && today.getDate() < birth.day)) {
      age--;
    }

    return age;
  }

  private compareBirthdayOrder(dateA?: string, dateB?: string): number {
    const birthdayA = parseDateOnly(dateA);
    const birthdayB = parseDateOnly(dateB);
    if (!birthdayA || !birthdayB) return 0;

    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;

    const getUpcomingDayOfYear = (month: number, day: number): number => {
      if (month > currentMonth || (month === currentMonth && day >= currentDay)) {
        return month * 100 + day;
      } else {
        return (month + 12) * 100 + day;
      }
    };

    return getUpcomingDayOfYear(birthdayA.month, birthdayA.day)
      - getUpcomingDayOfYear(birthdayB.month, birthdayB.day);
  }
}
