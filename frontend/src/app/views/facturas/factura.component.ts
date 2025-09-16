import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { FacturaService } from '../../services/factura.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-facturas',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <div style="max-width:960px;margin:24px auto">
    <h2>Facturas</h2>

    <div class="toolbar">
      <button (click)="refrescar()" [disabled]="cargando">
        {{ cargando ? 'Cargando...' : 'Refrescar' }}
      </button>
      <a routerLink="/facturas/nueva"><button type="button">Nueva factura</button></a>
      <button (click)="exportarPDF()" [disabled]="cargando || !lista?.length">
        Exportar PDF
      </button>
    </div>

    <div class="content">
      <p *ngIf="!lista?.length && !cargando">(No hay facturas)</p>

      <table *ngIf="lista?.length" class="table" style="width:100%">
        <thead>
          <tr>
            <th>#</th>
            <th>Número</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Forma de pago</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let f of lista; index as i">
            <td>{{ i + 1 }}</td>
            <td>{{ f.numero }}</td>
            <td>{{ f.fecha | date:'yyyy-MM-dd' }}</td>
            <td>{{ f.clienteNombre }}</td>
            <td>{{ f.formaPago }}</td>
            <td>{{ total(f) | number:'1.2-2' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `,
  styles: [`
    .toolbar { display:flex; gap:8px; margin: 8px 0 16px; }
    .content { margin-top: 8px; }
  `]
})
export class FacturasComponent {
  cargando = false;
  lista: any[] = [];

  constructor(private facturas: FacturaService, private router: Router) {
    // Auto-refresca cada vez que entras/retornas a /facturas
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        if (e.urlAfterRedirects?.startsWith('/facturas')) this.refrescar();
      });
  }

  async ngOnInit(){ await this.refrescar(); }

  async refrescar(){
    this.cargando = true;
    try {
      const data = await this.facturas.all();
      this.lista = [...data].sort((a:any, b:any) =>
        +new Date(b.fecha) - +new Date(a.fecha));
    } finally {
      this.cargando = false;
    }
  }

  total(f:any){
    const sub = (f.detalles ?? []).reduce((acc:number, d:any) => {
      const cant = Number(d.cantidad) || 0;
      const precio = Number(d.precioUnitario) || 0;
      const desc = Number(d.descuento) || 0;
      return acc + (cant * precio - desc);
    }, 0);
    const iva = Number(f.ivaPct) || 0;
    return sub * (1 + iva);
  }

  exportarPDF(){
    if (!this.lista?.length) return;
    const doc = new jsPDF({orientation:'portrait', unit:'pt', format:'a4'});
    doc.setFontSize(16); doc.text('Listado de Facturas', 40, 40);
    doc.setFontSize(11); doc.text(`Generado: ${new Date().toLocaleString()}`, 40, 60);

    const body = this.lista.map((f,i)=>[
      String(i+1),
      f.numero,
      (new Date(f.fecha)).toISOString().slice(0,10),
      f.clienteNombre ?? '',
      f.formaPago ?? '',
      this.total(f).toFixed(2)
    ]);

    autoTable(doc,{
      head: [['#','Número','Fecha','Cliente','Forma de pago','Total']],
      body, startY: 80,
      styles:{ fontSize:9, cellPadding:6 },
      headStyles:{ fillColor:[30,64,175] },
      columnStyles:{
        0:{cellWidth:30},1:{cellWidth:90},2:{cellWidth:80},
        3:{cellWidth:160},4:{cellWidth:110},5:{cellWidth:70}
      }
    });

    doc.save('facturas.pdf');
  }
}
