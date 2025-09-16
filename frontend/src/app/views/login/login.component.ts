import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { LoginServices } from '../../services/login.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
  <form [formGroup]="form" (ngSubmit)="login()" style="max-width:360px;margin:24px auto">
    <h2>Login</h2>
    <input type="email" class="form-control mb-2" placeholder="Email" formControlName="email">
    <input type="password" class="form-control mb-2" placeholder="Contraseña" formControlName="contrasenia">
    <button class="btn btn-primary w-100" [disabled]="form.invalid || cargando">
      {{ cargando ? 'Entrando...' : 'Entrar' }}
       <div *ngIf="mostrarCredencialesDemo" class="demo-hint" role="note" aria-live="polite">
  <strong>Credenciales de prueba:</strong>
  <code>{{ demoCred.email }}</code> / <code>{{ demoCred.pass }}</code>
</div>
    </button>
  </form>
  `
})
export class LoginComponent {
  cargando = false;
  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    contrasenia: new FormControl('', [Validators.required]),
  });

   mostrarCredencialesDemo = true; 
  demoCred = { email: 'admin@demo.com', pass: '123456' };
constructor(private auth: LoginServices, private router: Router) {}  login() {
    if (this.form.invalid) return;
    this.cargando = true;
    this.auth.login(this.form.getRawValue() as any).subscribe({
next: (u) => {
  localStorage.setItem('user', JSON.stringify(u));
  this.router.navigateByUrl('/facturas');   // 
},      error: (e) => alert(e?.error?.mensaje || 'Usuario o contraseña incorrectos'),
      complete: () => this.cargando = false
    });
  }
}
