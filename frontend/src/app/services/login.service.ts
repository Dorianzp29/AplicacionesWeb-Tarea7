import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoginServices {
  private readonly rutaAPI = 'http://localhost:5153/api/usuarios'; // ← tu backend

  constructor(private http: HttpClient) {}

  login(body: { email: string; contrasenia: string }): Observable<any> {
    return this.http.post(`${this.rutaAPI}/login`, body);
  }
}
