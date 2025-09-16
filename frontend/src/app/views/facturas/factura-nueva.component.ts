import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FacturaService } from '../../services/factura.service';

@Component({
  selector: 'app-factura-nueva',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './factura-nueva.component.html',
  styleUrls: ['./factura-nueva.component.css']
})
export class FacturaNuevaComponent {
  form!: FormGroup;
  cargando = false;

  constructor(private fb: FormBuilder, private api: FacturaService, private router: Router) {
    this.form = this.fb.group({
      numero: ['', Validators.required],
      fecha: [new Date().toISOString().slice(0, 10), Validators.required],
      formaPago: ['Contado', Validators.required],
      clienteNombre: ['', Validators.required],
      clienteIdentificacion: [''],
      ivaPct: [0.12, [Validators.required, Validators.min(0), Validators.max(1)]],
      detalles: this.fb.array([ this.nuevoDetalle() ])
    });
  }
  private toNum(v: any): number {
    if (v === null || v === undefined) return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'string') return Number(v.replace(',', '.'));
    return Number(v) || 0;
  }

  get detalles(): FormArray { return this.form.get('detalles') as FormArray; }

  nuevoDetalle(): FormGroup {
    return this.fb.group({
      descripcion: ['', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      precioUnitario: [0, [Validators.required, Validators.min(0)]],
      descuento: [0, [Validators.min(0)]]
    });
  }

  agregarDetalle() { this.detalles.push(this.nuevoDetalle()); }
  quitarDetalle(i: number) { if (this.detalles.length > 1) this.detalles.removeAt(i); }

  subTotalItem(i: number) {
    const d = this.detalles.at(i).value as any;
    const cant = this.toNum(d.cantidad);
    const precio = this.toNum(d.precioUnitario);
    const desc = this.toNum(d.descuento);
    return cant * precio - desc;
  }
  subTotalFactura() { return this.detalles.controls.reduce((acc,_,i)=> acc + this.subTotalItem(i), 0); }
  totalFactura() { return this.subTotalFactura() * (1 + this.toNum(this.form.value['ivaPct'])); }

  async guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();

    const payload = {
      numero: v.numero,
      fecha: new Date(v.fecha).toISOString(),   
      formaPago: v.formaPago,
      clienteNombre: v.clienteNombre,
      clienteIdentificacion: v.clienteIdentificacion,
      ivaPct: this.toNum(v.ivaPct),
      detalles: (v.detalles as any[]).map(d => ({
        descripcion: d.descripcion,
        cantidad: this.toNum(d.cantidad),
        precioUnitario: this.toNum(d.precioUnitario),
        descuento: this.toNum(d.descuento)
      }))
    };

    try {
      this.cargando = true;
      
      
      await this.api.create(payload);
      this.router.navigateByUrl('/facturas');
    } catch (e:any) {
      console.error('POST /facturas error', e);
      alert(e?.error?.title || e?.error || 'No se pudo crear la factura');
    } finally {
      this.cargando = false;
    }
  }
}
