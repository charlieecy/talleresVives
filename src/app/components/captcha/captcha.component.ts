import { Component, forwardRef, OnInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-captcha',
    imports: [CommonModule, ReactiveFormsModule, FormsModule],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => CaptchaComponent),
            multi: true
        }
    ],
    template: `
    <div class="bg-base-200 p-4 rounded-lg border border-base-300">
      <div class="flex items-center gap-3">
        <label class="text-lg font-bold" [attr.id]="'captchaLabel'">
          {{ num1 }} + {{ num2 }} =
        </label>
        <input
          type="number"
          [(ngModel)]="userAnswer"
          (ngModelChange)="onInputChange($event)"
          (blur)="onTouched()"
          class="input input-bordered w-20"
          [class.input-error]="showError"
        />
      </div>
      @if (showError) {
        <div class="text-error text-sm mt-2">Suma incorrecta.</div>
      }
    </div>
  `
})
export class CaptchaComponent implements ControlValueAccessor, OnInit {
    num1 = 0;
    num2 = 0;
    userAnswer: number | null = null;
    showError = false;

    private onChange: (value: boolean) => void = () => { };
    onTouched: () => void = () => { };

    ngOnInit() {
        this.generarCaptcha();
    }

    generarCaptcha() {
        this.num1 = Math.floor(Math.random() * 10) + 1;
        this.num2 = Math.floor(Math.random() * 10) + 1;
        this.showError = false;
    }

    onInputChange(value: number | null) {
        if (value === null || value === undefined) {
            this.onChange(false);
            this.showError = false;
            return;
        }

        const isValid = value === (this.num1 + this.num2);

        if (!isValid) {
            this.showError = true;
            this.generarCaptcha();
            this.onChange(false);
        } else {
            this.showError = false;
            this.onChange(true);
        }
    }

    writeValue(value: any): void {
        // Not used for this component
    }

    registerOnChange(fn: any): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    setDisabledState?(isDisabled: boolean): void {
        // Handle disabled state if needed
    }
}
