import { Component } from '@angular/core';
import { FacturaPdfService } from '../../service/factura-pdf.service';
import { IFactura } from '../../Interface/ifactura.interface';

@Component({
  selector: 'app-factura-reporte',
  template: `<button (click)="exportar()">Exportar PDF</button>`
})
export class FacturaReporteComponent {
  factura!: IFactura; 

  constructor(private facturaPdf: FacturaPdfService) {}

  async exportar() {
    if (!this.factura) return;
    const file = await this.facturaPdf.generar(this.factura);
    this.facturaPdf.descargar(file, `Factura_${this.factura.numero}.pdf`);
  }
}