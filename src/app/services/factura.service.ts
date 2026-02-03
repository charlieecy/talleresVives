import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { InvoiceData } from '../models/invoice.model';

@Injectable({
    providedIn: 'root'
})
export class FacturaService {
    private urlServicio = 'URL_DEL_SERVICIO_JAVA/grabarfactura';

    constructor(private http: HttpClient) { }

    grabarFactura(facturaData: InvoiceData): Observable<any> {
        return this.http.post<any>(this.urlServicio, facturaData);
    }
}
