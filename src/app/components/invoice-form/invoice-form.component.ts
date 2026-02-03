import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CaptchaComponent } from '../captcha/captcha.component';
import { FacturaService } from '../../services/factura.service';
import { InvoiceData, InvoiceLine } from '../../models/invoice.model';
import {
    nifNieCifValidator,
    invoiceNumberValidator,
    dateCurrentYearValidator,
    postalCodeValidator,
    phoneValidator,
    stringLengthValidator,
    quantityValidator,
    priceValidator
} from '../../validators/form-validators';

@Component({
    selector: 'app-invoice-form',
    imports: [CommonModule, ReactiveFormsModule, CaptchaComponent],
    templateUrl: './invoice-form.component.html'
})
export class InvoiceFormComponent implements OnInit {
    invoiceForm!: FormGroup;
    lineaCounter = 0;
    showModal = false;
    modalData: InvoiceData | null = null;

    // Totals
    base21 = 0;
    iva21 = 0;
    base10 = 0;
    iva10 = 0;
    base4 = 0;
    iva4 = 0;
    totalFactura = 0;

    constructor(
        private fb: FormBuilder,
        private facturaService: FacturaService
    ) { }

    ngOnInit() {
        this.initForm();
        this.anadirLinea(); // Add first line
    }

    initForm() {
        this.invoiceForm = this.fb.group({
            numFactura: ['', [Validators.required, invoiceNumberValidator()]],
            fecha: ['', [Validators.required, dateCurrentYearValidator()]],
            nombre: ['', [Validators.required, stringLengthValidator(1, 100)]],
            direccion: ['', [Validators.required, stringLengthValidator(1, 100)]],
            cp: ['', [Validators.required, postalCodeValidator()]],
            ciudad: ['', [Validators.required, stringLengthValidator(2, 100)]],
            nif: ['', [Validators.required, nifNieCifValidator()]],
            telefono: ['', [phoneValidator()]], // Optional
            email: ['', [Validators.required, Validators.email]],
            lineas: this.fb.array([]),
            captchaValid: [false, [Validators.requiredTrue]]
        });
    }

    get lineas(): FormArray {
        return this.invoiceForm.get('lineas') as FormArray;
    }

    createLineaGroup(): FormGroup {
        this.lineaCounter++;
        return this.fb.group({
            numero: [this.lineaCounter],
            cantidad: ['', [Validators.required, quantityValidator()]],
            descripcion: ['', [Validators.required, stringLengthValidator(1, 50)]],
            precio: ['', [Validators.required, priceValidator()]],
            ivaRate: [21, [Validators.required]],
            importe: [{ value: 0, disabled: true }],
            ivaImporte: [{ value: 0, disabled: true }],
            total: [{ value: 0, disabled: true }]
        });
    }

    anadirLinea() {
        const newLinea = this.createLineaGroup();
        this.lineas.push(newLinea);

        // Subscribe to value changes for calculation
        newLinea.valueChanges.subscribe(() => {
            this.calcularLinea(this.lineas.length - 1);
        });
    }

    borrarLinea(index: number) {
        this.lineas.removeAt(index);
        this.calcularTotales();
    }

    calcularLinea(index: number) {
        const linea = this.lineas.at(index);
        const cantidadControl = linea.get('cantidad');
        const precioControl = linea.get('precio');
        const ivaRateControl = linea.get('ivaRate');

        if (!cantidadControl?.value || !precioControl?.value) {
            return;
        }

        if (cantidadControl.invalid || precioControl.invalid) {
            return;
        }

        const cantidad = parseFloat(String(cantidadControl.value).replace(',', '.'));
        const precio = parseFloat(String(precioControl.value).replace(',', '.'));
        const ivaRate = parseFloat(ivaRateControl?.value || '21');

        if (isNaN(cantidad) || isNaN(precio)) return;

        const base = cantidad * precio;
        const importeIva = base * (ivaRate / 100);
        const total = base + importeIva;

        linea.patchValue({
            importe: base.toFixed(2),
            ivaImporte: importeIva.toFixed(2),
            total: total.toFixed(2)
        }, { emitEvent: false });

        this.calcularTotales();
    }

    calcularTotales() {
        this.base21 = 0;
        this.iva21 = 0;
        this.base10 = 0;
        this.iva10 = 0;
        this.base4 = 0;
        this.iva4 = 0;
        this.totalFactura = 0;

        this.lineas.controls.forEach(linea => {
            const ivaRate = parseFloat(linea.get('ivaRate')?.value || '0');
            const base = parseFloat(linea.get('importe')?.value || '0');
            const importeIva = parseFloat(linea.get('ivaImporte')?.value || '0');
            const total = parseFloat(linea.get('total')?.value || '0');

            if (isNaN(base) || isNaN(importeIva)) return;

            switch (ivaRate) {
                case 21:
                    this.base21 += base;
                    this.iva21 += importeIva;
                    break;
                case 10:
                    this.base10 += base;
                    this.iva10 += importeIva;
                    break;
                case 4:
                    this.base4 += base;
                    this.iva4 += importeIva;
                    break;
            }

            this.totalFactura += total;
        });
    }

    get canAddLine(): boolean {
        if (this.lineas.length === 0) return true;

        const lastLinea = this.lineas.at(this.lineas.length - 1);
        return lastLinea.valid;
    }

    get hasErrors(): { [key: string]: boolean } {
        const errors: { [key: string]: boolean } = {};
        Object.keys(this.invoiceForm.controls).forEach(key => {
            const control = this.invoiceForm.get(key);
            if (control?.invalid && control?.touched) {
                errors[key] = true;
            }
        });
        return errors;
    }

    onSubmit() {
        // Validate all fields
        Object.keys(this.invoiceForm.controls).forEach(key => {
            this.invoiceForm.get(key)?.markAsTouched();
        });

        // Validate all lines
        this.lineas.controls.forEach(linea => {
            Object.keys(linea.value).forEach(key => {
                linea.get(key)?.markAsTouched();
            });
        });

        if (this.lineas.length === 0) {
            alert('Debe añadir al menos una línea a la factura.');
            return;
        }

        if (!this.canAddLine) {
            alert('La última línea de la factura no está completa o tiene errores. Por favor, corríjala.');
            return;
        }

        if (this.invoiceForm.invalid) {
            alert('Por favor, revise los campos en rojo y asegúrese de que el captcha es correcto.');
            return;
        }

        // Prepare invoice data
        const formValue = this.invoiceForm.getRawValue();

        const lineasData: InvoiceLine[] = formValue.lineas.map((linea: any) => ({
            numero: linea.numero,
            cantidad: parseFloat(String(linea.cantidad).replace(',', '.')),
            descripcion: linea.descripcion,
            precio: parseFloat(String(linea.precio).replace(',', '.')),
            ivaRate: linea.ivaRate,
            importe: parseFloat(linea.importe),
            ivaImporte: parseFloat(linea.ivaImporte),
            total: parseFloat(linea.total)
        }));

        this.modalData = {
            numFactura: formValue.numFactura,
            fecha: formValue.fecha,
            nombre: formValue.nombre,
            direccion: formValue.direccion,
            cp: formValue.cp,
            ciudad: formValue.ciudad,
            nif: formValue.nif,
            telefono: formValue.telefono,
            email: formValue.email,
            lineas: lineasData,
            base21: this.base21,
            iva21: this.iva21,
            base10: this.base10,
            iva10: this.iva10,
            base4: this.base4,
            iva4: this.iva4,
            totalFactura: this.totalFactura
        };

        // Show modal with invoice data
        this.showModal = true;

        // Optionally call service (service endpoint doesn't exist yet)
        // this.facturaService.grabarFactura(this.modalData).subscribe({
        //   next: (response) => console.log('Invoice saved', response),
        //   error: (error) => console.error('Error saving invoice', error)
        // });
    }

    closeModal() {
        this.showModal = false;
        this.modalData = null;
    }

    getFieldError(fieldName: string): string {
        const control = this.invoiceForm.get(fieldName);
        if (!control || !control.errors || !control.touched) return '';

        const errors = control.errors;

        if (errors['required']) return 'Este campo es requerido.';
        if (errors['email']) return 'Email no válido.';
        if (errors['invoiceNumber']) return 'Nº de factura requerido (máximo 5 dígitos).';
        if (errors['dateFormat']) return 'Formato de fecha incorrecto (dd/mm/aaaa).';
        if (errors['dateInvalid']) return 'Fecha no válida.';
        if (errors['dateNotCurrentYear']) return 'La fecha debe ser del año actual.';
        if (errors['dateFuture']) return 'La fecha no puede ser futura.';
        if (errors['postalCode']) return 'CP no válido (5 dígitos, 01-52).';
        if (errors['phone']) return 'Teléfono no válido.';
        if (errors['nifNieCif']) return 'Documento no válido.';
        if (errors['stringLength']) {
            const err = errors['stringLength'];
            return `Longitud debe estar entre ${err.min} y ${err.max} caracteres.`;
        }

        return 'Campo inválido.';
    }

    getLineFieldError(lineIndex: number, fieldName: string): string {
        const control = this.lineas.at(lineIndex)?.get(fieldName);
        if (!control || !control.errors || !control.touched) return '';

        const errors = control.errors;

        if (errors['required']) return 'Requerido';
        if (errors['quantityFormat']) return 'Formato inválido';
        if (errors['quantityRange']) return 'Debe estar entre 0 y 1000';
        if (errors['priceFormat']) return 'Formato inválido';
        if (errors['priceRange']) return 'Debe estar entre 0 y 10000';
        if (errors['stringLength']) return 'Longitud inválida';

        return 'Inválido';
    }
}
