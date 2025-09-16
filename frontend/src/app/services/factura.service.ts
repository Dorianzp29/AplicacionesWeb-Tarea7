import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FacturaService {
  private api = 'http://localhost:5153/api/facturas';

  constructor(private http: HttpClient) {}

  all(): Promise<any[]> {
    return firstValueFrom(this.http.get<any[]>(this.api));
  }

  getById(id: number): Promise<any> {
    return firstValueFrom(this.http.get<any>(`${this.api}/${id}`));
  }

  create(payload: any): Promise<any> {
  return firstValueFrom(this.http.post<any>(this.api, payload));
}
}
