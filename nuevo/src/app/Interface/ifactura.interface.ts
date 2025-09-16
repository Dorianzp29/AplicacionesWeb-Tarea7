// src/app/Interface/ifactura.interface.ts
export interface IFactura {
  empresa: IEmpresa;
  numero: string;
  fecha: string;          // ISO
  formaPago?: string;
  observacion?: string;
  cliente: ICliente;
  items: IItemFactura[];
  ivaPct: number;         // 0.12
}
export interface IEmpresa {
  nombre: string; ruc: string; direccion: string;
  telefono?: string; email?: string; logoBase64?: string;
}
export interface ICliente {
  nombreORazonSocial: string; identificacion: string;
  direccion?: string; email?: string; telefono?: string;
}
export interface IItemFactura {
  descripcion: string; cantidad: number; precioUnitario: number; descuento?: number;
}
