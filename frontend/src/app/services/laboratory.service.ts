import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateLaboratoryOrder,
  Laboratory,
  LaboratoryOrder,
  LaboratoryOrderHistory,
  SaveLaboratory
} from '../models/laboratory.model';

@Injectable({ providedIn: 'root' })
export class LaboratoryService {
  private readonly laboratoriesUrl = '/api/laboratories';
  private readonly ordersUrl = '/api/laboratory-orders';

  constructor(private http: HttpClient) {}

  findLaboratories(): Observable<Laboratory[]> {
    return this.http.get<Laboratory[]>(this.laboratoriesUrl);
  }

  findActiveLaboratories(): Observable<Laboratory[]> {
    return this.http.get<Laboratory[]>(`${this.laboratoriesUrl}/active`);
  }

  findLaboratory(id: number): Observable<Laboratory> {
    return this.http.get<Laboratory>(`${this.laboratoriesUrl}/${id}`);
  }

  createLaboratory(laboratory: SaveLaboratory): Observable<Laboratory> {
    return this.http.post<Laboratory>(this.laboratoriesUrl, laboratory);
  }

  updateLaboratory(id: number, laboratory: SaveLaboratory): Observable<Laboratory> {
    return this.http.put<Laboratory>(`${this.laboratoriesUrl}/${id}`, laboratory);
  }

  setLaboratoryActive(id: number, active: boolean): Observable<Laboratory> {
    return this.http.patch<Laboratory>(`${this.laboratoriesUrl}/${id}/active`, { active });
  }

  findOrders(): Observable<LaboratoryOrder[]> {
    return this.http.get<LaboratoryOrder[]>(this.ordersUrl);
  }

  findOrder(id: number): Observable<LaboratoryOrder> {
    return this.http.get<LaboratoryOrder>(`${this.ordersUrl}/${id}`);
  }

  findOrderHistory(id: number): Observable<LaboratoryOrderHistory[]> {
    return this.http.get<LaboratoryOrderHistory[]>(`${this.ordersUrl}/${id}/history`);
  }

  createOrder(order: CreateLaboratoryOrder): Observable<LaboratoryOrder> {
    return this.http.post<LaboratoryOrder>(this.ordersUrl, order);
  }

  updateOrderStatus(id: number, status: string, notes?: string): Observable<LaboratoryOrder> {
    return this.http.patch<LaboratoryOrder>(`${this.ordersUrl}/${id}/status`, { status, notes });
  }
}
