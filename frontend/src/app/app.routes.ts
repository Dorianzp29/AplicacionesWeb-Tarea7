import { Routes } from '@angular/router';
import { LoginComponent } from './views/login/login.component';
import { FacturasComponent } from './views/facturas/factura.component';
import { FacturaNuevaComponent } from './views/facturas/factura-nueva.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: LoginComponent },
  { path: 'facturas', component: FacturasComponent },
  { path: 'facturas/nueva', component: FacturaNuevaComponent },
  { path: '**', redirectTo: 'login' }
];
