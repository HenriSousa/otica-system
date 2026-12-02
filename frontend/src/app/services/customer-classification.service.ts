import { Injectable } from '@angular/core';

export interface ClientData {
  totalOrders?: number;
  totalSpent?: number;
  lastIssueDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CustomerClassificationService {
  private readonly vipThreshold = 1000;
  private readonly inactiveDaysThreshold = 180;

  classify(data: ClientData): string {
    if (this.isInactive(data.lastIssueDate)) {
      return 'Inativo';
    }

    if (this.isVip(data.totalOrders, data.totalSpent)) {
      return 'VIP';
    }

    if (this.isRecurring(data.totalOrders)) {
      return 'Recorrente';
    }

    return 'Novo';
  }

  classifyBirthday(data: ClientData): string {
    return this.classify(data);
  }

  private isInactive(lastIssueDate?: string): boolean {
    if (!lastIssueDate) {
      return true;
    }

    const parsedDate = new Date(lastIssueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return false;
    }

    const diffDays = (Date.now() - parsedDate.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays > this.inactiveDaysThreshold;
  }

  private isVip(totalOrders?: number, totalSpent?: number): boolean {
    return (totalOrders !== undefined && totalOrders >= 5)
        || (totalSpent !== undefined && totalSpent >= this.vipThreshold);
  }

  private isRecurring(totalOrders?: number): boolean {
    return totalOrders !== undefined && totalOrders >= 2 && totalOrders <= 4;
  }
}
