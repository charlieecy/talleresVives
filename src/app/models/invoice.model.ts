export interface InvoiceLine {
    numero: number;
    cantidad: number;
    descripcion: string;
    precio: number;
    ivaRate: number; // 21, 10, or 4
    importe: number; // cantidad * precio
    ivaImporte: number; // importe * (ivaRate/100)
    total: number; // importe + ivaImporte
}

export interface InvoiceData {
    // Client data
    numFactura: string;
    fecha: string;
    nombre: string;
    direccion: string;
    cp: string;
    ciudad: string;
    nif: string;
    telefono?: string;
    email: string;

    // Invoice lines
    lineas: InvoiceLine[];

    // Totals
    base21: number;
    iva21: number;
    base10: number;
    iva10: number;
    base4: number;
    iva4: number;
    totalFactura: number;
}
