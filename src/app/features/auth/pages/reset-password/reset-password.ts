import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { fieldError } from '../../../../shared/forms/field-error';

const match = (group: AbstractControl): ValidationErrors | null => {
  const confirmation = group.get('confirmacao');
  const same = group.get('senha')?.value === confirmation?.value;

  if (confirmation && !same) {
    confirmation.setErrors({ ...confirmation.errors, mismatch: true });
  } else if (confirmation?.errors?.['mismatch']) {
    const { mismatch, ...rest } = confirmation.errors;
    confirmation.setErrors(Object.keys(rest).length ? rest : null);
  }

  return null;
};

@Component({
  selector: 'app-reset-password',
  imports: [Alert, Field, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword {
  readonly token = input<string>();

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly fieldError = fieldError;
  protected readonly typed = signal('');
  protected readonly checked = signal<'pending' | 'valid' | 'invalid'>('pending');
  protected readonly activeToken = computed(() => this.token() || this.typed());
  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      senha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      confirmacao: ['', Validators.required],
    },
    { validators: match },
  );
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  constructor() {
    effect(() => {
      const token = this.token();

      untracked(() => {
        if (!token) {
          this.checked.set('invalid');
          return;
        }

        this.checked.set('pending');
        this.auth.validateResetToken(token).subscribe({
          next: (valid) => this.checked.set(valid ? 'valid' : 'invalid'),
          error: () => this.checked.set('invalid'),
        });
      });
    });
  }

  protected useTyped(): void {
    const token = this.typed().trim();

    if (!token) {
      return;
    }

    this.checked.set('pending');
    this.auth.validateResetToken(token).subscribe({
      next: (valid) => this.checked.set(valid ? 'valid' : 'invalid'),
      error: () => this.checked.set('invalid'),
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth
      .resetPassword(this.activeToken().trim(), this.form.getRawValue().senha)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/login'], { queryParams: { redefinida: '' } }),
        error: (error) => {
          if (!applyServerErrors(this.form, error, { novaSenha: 'senha' })) {
            this.error.set(messageOf(error));
          }
        },
      });
  }
}
