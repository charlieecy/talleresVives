import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validates Spanish DNI format (8 digits + letter)
 */
export function dniValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const dni = control.value.toUpperCase().trim();
        const regex = /^[0-9]{8}[A-Z]$/;

        if (!regex.test(dni)) return { dni: true };

        const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
        const numero = parseInt(dni.substring(0, 8), 10);
        const isValid = letras[numero % 23] === dni.substring(8);

        return isValid ? null : { dni: true };
    };
}

/**
 * Validates Spanish NIE format (X/Y/Z + 7 digits + letter)
 */
export function nieValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const nie = control.value.toUpperCase().trim();

        if (!/^[XYZ]\d{7}[A-Z]$/.test(nie)) return { nie: true };

        const reemplazo: { [key: string]: string } = { X: "0", Y: "1", Z: "2" };
        const nieNum = nie.replace(/^[XYZ]/, (letra: string) => reemplazo[letra]);
        const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
        const numero = parseInt(nieNum.slice(0, 8), 10);
        const isValid = letras[numero % 23] === nie.charAt(8);

        return isValid ? null : { nie: true };
    };
}

/**
 * Validates Spanish CIF format
 */
export function cifValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const cif = control.value.toUpperCase().trim();

        if (!/^[ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]$/.test(cif)) return { cif: true };

        const letraInicial = cif.charAt(0);
        const numeros = cif.substring(1, 8);
        const control_char = cif.charAt(8);

        let sumaPar = 0;
        let sumaImpar = 0;

        for (let i = 0; i < 7; i++) {
            const n = parseInt(numeros.charAt(i), 10);
            if (i % 2 === 0) {
                const doble = n * 2;
                sumaImpar += Math.floor(doble / 10) + (doble % 10);
            } else {
                sumaPar += n;
            }
        }

        const total = sumaPar + sumaImpar;
        const digitoControl = (10 - (total % 10)) % 10;
        const letraControl = "JABCDEFGHI".charAt(digitoControl);

        let isValid = false;
        if ("ABEH".includes(letraInicial)) {
            isValid = control_char === String(digitoControl);
        } else if ("KPQS".includes(letraInicial)) {
            isValid = control_char === letraControl;
        } else {
            isValid = control_char === String(digitoControl) || control_char === letraControl;
        }

        return isValid ? null : { cif: true };
    };
}

/**
 * Auto-detects and validates DNI, NIE, or CIF
 */
export function nifNieCifValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const valor = control.value.toUpperCase().trim();

        let validator: ValidatorFn;
        if (/^[XYZ]/.test(valor)) {
            validator = nieValidator();
        } else if (/^[A-H,J,K-N,P-S,U-W]/.test(valor)) {
            validator = cifValidator();
        } else {
            validator = dniValidator();
        }

        const result = validator(control);
        return result ? { nifNieCif: true } : null;
    };
}

/**
 * Validates invoice number: 1-5 digits
 */
export function invoiceNumberValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const regex = /^\d{1,5}$/;
        return regex.test(control.value.trim()) ? null : { invoiceNumber: true };
    };
}

/**
 * Validates date in dd/mm/yyyy format, current year, not future
 */
export function dateCurrentYearValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const fechaStr = control.value.trim();
        const regex = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;

        if (!regex.test(fechaStr)) return { dateFormat: true };

        const parts = fechaStr.split('/');
        const dia = parseInt(parts[0], 10);
        const mes = parseInt(parts[1], 10) - 1;
        const ano = parseInt(parts[2], 10);

        const fechaInput = new Date(ano, mes, dia);

        // Check for invalid dates (e.g., 31/02/2024)
        if (
            fechaInput.getFullYear() !== ano ||
            fechaInput.getMonth() !== mes ||
            fechaInput.getDate() !== dia
        ) {
            return { dateInvalid: true };
        }

        const hoy = new Date();
        const anoActual = hoy.getFullYear();

        // Must be current year
        if (ano !== anoActual) return { dateNotCurrentYear: true };

        // Must not be future
        hoy.setHours(23, 59, 59, 999);
        if (fechaInput > hoy) return { dateFuture: true };

        return null;
    };
}

/**
 * Validates Spanish postal code: 5 digits, range 01000-52999
 */
export function postalCodeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const regex = /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/;
        return regex.test(control.value.trim()) ? null : { postalCode: true };
    };
}

/**
 * Validates Spanish phone: 9 digits starting with 6, 7, 8, or 9
 */
export function phoneValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const regex = /^[6789]\d{8}$/;
        return regex.test(control.value.trim()) ? null : { phone: true };
    };
}

/**
 * Validates string length
 */
export function stringLengthValidator(min: number, max: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const length = control.value.trim().length;
        if (length < min || length > max) {
            return { stringLength: { min, max, actual: length } };
        }
        return null;
    };
}

/**
 * Validates decimal format (max 2 decimals)
 */
function validarFormatoDecimal(cadena: string): boolean {
    const normalizado = cadena.trim().replace(',', '.');

    if (isNaN(parseFloat(normalizado))) return false;

    const parts = normalizado.split('.');
    if (parts.length === 2 && parts[1].length > 2) {
        return false;
    }
    return true;
}

/**
 * Validates quantity: 0 < value <= 1000, max 2 decimals
 */
export function quantityValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const cadena = String(control.value).trim().replace(',', '.');

        if (!validarFormatoDecimal(cadena)) return { quantityFormat: true };

        const val = parseFloat(cadena);
        if (isNaN(val)) return { quantityFormat: true };

        if (val <= 0 || val > 1000) return { quantityRange: true };

        return null;
    };
}

/**
 * Validates price: 0 < value < 10000, max 2 decimals
 */
export function priceValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) return null;

        const cadena = String(control.value).trim().replace(',', '.');

        if (!validarFormatoDecimal(cadena)) return { priceFormat: true };

        const val = parseFloat(cadena);
        if (isNaN(val)) return { priceFormat: true };

        if (val <= 0 || val >= 10000) return { priceRange: true };

        return null;
    };
}
