import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BirthdayCustomer {
  customerId: number;
  customerName: string;
  customerPhone: string;
  customerCpf: string;
  birthDate?: string;
  totalOrders: number;
  totalSpent: number;
  lastIssueDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BirthdayService {
  private apiUrl = '/api/crm/birthdays';

  constructor(private http: HttpClient) {}

  getBirthdayCustomers(): Observable<BirthdayCustomer[]> {
    return this.http.get<BirthdayCustomer[]>(this.apiUrl);
  }
}
