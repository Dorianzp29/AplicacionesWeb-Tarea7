// src/app/service/factura-pdf.service.ts
import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable, { RowInput } from 'jspdf-autotable';
import { IFactura } from '../Interface/ifactura.interface';

@Injectable({ providedIn: 'root' })
export class FacturaPdfService {
  private money(n: number) {
    return n.toLocaleString('es-EC', { style: 'currency', currency: 'USD' });
  }
  private calc(f: IFactura) {
    const bruto = f.items.reduce((s, it) => s + it.cantidad * it.precioUnitario, 0);
    const desc = f.items.reduce((s, it) => s + (it.descuento ?? 0), 0);
    const subtotal = +(bruto - desc).toFixed(2);
    const iva = +(subtotal * f.ivaPct).toFixed(2);
    const total = +(subtotal + iva).toFixed(2);
    return { bruto, desc, subtotal, iva, total };
  }

  async generar(f: IFactura, titulo = 'Factura'): Promise<Blob> {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();

    // Empresa
    doc.setFontSize(16); doc.text(f.empresa.nombre, 40, 40);
    doc.setFontSize(10);
    doc.text(`RUC: ${f.empresa.ruc}`, 40, 56);
    doc.text(`Dirección: ${f.empresa.direccion}`, 40, 70);
    if (f.empresa.telefono) doc.text(`Tel: ${f.empresa.telefono}`, 40, 84);
    if (f.empresa.email) doc.text(`Email: ${f.empresa.email}`, 40, 98);
    if (f.empresa.logoBase64) { try { doc.addImage(f.empresa.logoBase64, 'PNG', pageW - 140, 30, 100, 50); } catch {} }

    // Cabecera
    doc.setFontSize(14); doc.text(titulo, pageW - 240, 40);
    doc.setFontSize(10);
    doc.text(`Nro: ${f.numero}`, pageW - 240, 56);
    doc.text(`Fecha: ${new Date(f.fecha).toLocaleString()}`, pageW - 240, 70);
    if (f.formaPago) doc.text(`Pago: ${f.formaPago}`, pageW - 240, 84);

    // Cliente
    const yCliente = 130;
    doc.setFontSize(12); doc.text('Cliente', 40, yCliente);
    doc.setFontSize(10);
    doc.text(`Nombre/Razón: ${f.cliente.nombreORazonSocial}`, 40, yCliente + 18);
    doc.text(`Identificación: ${f.cliente.identificacion}`, 40, yCliente + 34);
    if (f.cliente.direccion) doc.text(`Dirección: ${f.cliente.direccion}`, 40, yCliente + 50);

    // Ítems
    const body: RowInput[] = f.items.map((it, i) => [
      String(i + 1),
      it.descripcion,
      it.cantidad.toString(),
      this.money(it.precioUnitario),
      this.money(it.descuento ?? 0),
      this.money(it.cantidad * it.precioUnitario - (it.descuento ?? 0)),
    ]);

    autoTable(doc, {
      startY: yCliente + 80,
      head: [['#', 'Descripción', 'Cant.', 'P. Unit.', 'Desc.', 'Importe']],
      body,
      styles: { fontSize: 9, cellPadding: 6, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 64, 175] },
      columnStyles: {
        0:{cellWidth:24, halign:'right'},
        1:{cellWidth:240},
        2:{cellWidth:50, halign:'right'},
        3:{cellWidth:80, halign:'right'},
        4:{cellWidth:70, halign:'right'},
        5:{cellWidth:90, halign:'right'}
      },
      didDrawPage: data => {
        const curr = data.pageNumber;
        const total = (doc as any).getNumberOfPages?.() ?? curr;
        doc.setFontSize(9);
        doc.text(`Página ${curr} de ${total}`, pageW - 90, doc.internal.pageSize.getHeight() - 12);
      }
    });

    // Totales
    const y = (doc as any).lastAutoTable.finalY + 14;
    const { bruto, desc, subtotal, iva, total } = this.calc(f);
    const xBox = 300, wBox = 260, line = 18, pad = 10;
    const totales = [
      ['Bruto:', this.money(bruto)],
      ['Descuento:', this.money(desc)],
      ['Subtotal:', this.money(subtotal)],
      [`IVA (${(f.ivaPct*100).toFixed(0)}%):`, this.money(iva)],
      ['Total:', this.money(total)]
    ];
    doc.setDrawColor(200);
    doc.rect(xBox, y, wBox, pad*2 + line*totales.length);
    totales.forEach((t, i) => {
      doc.setFontSize(10);
      doc.text(t[0], xBox + pad, y + pad + line*(i+1) - 5);
      doc.text(t[1], xBox + wBox - pad, y + pad + line*(i+1) - 5, { align:'right' });
    });
    if (f.observacion) { doc.setFontSize(9); doc.text(`Obs: ${f.observacion}`, 40, y + 18); }

    return await doc.output('blob');
  }

  descargar(file: Blob, nombre = 'factura.pdf') {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.download = nombre; a.href = url; a.click();
    URL.revokeObjectURL(url);
  }
}
