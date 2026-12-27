import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { PERFIL_LABEL } from '../../../../core/models/auth.model';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { fieldError } from '../../../../shared/forms/field-error';

const match = (group: AbstractControl): ValidationErrors | null => {
  const confirmation = group.get('confirmacao');
  const same = group.get('novaSenha')?.value === confirmation?.value;

  if (confirmation && !same) {
    confirmation.setErrors({ ...confirmation.errors, mismatch: true });
  } else if (confirmation?.errors?.['mismatch']) {
    const { mismatch, ...rest } = confirmation.errors;
    confirmation.setErrors(Object.keys(rest).length ? rest : null);
  }

  return null;
};

@Component({
  selector: 'app-profile',
  imports: [Alert, Field, Header, Page, ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly fieldError = fieldError;
  protected readonly user = this.auth.user;
  protected readonly profileLabel = PERFIL_LABEL;
  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      senhaAtual: ['', Validators.required],
      novaSenha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
      confirmacao: ['', Validators.required],
    },
    { validators: match },
  );
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { senhaAtual, novaSenha } = this.form.getRawValue();

    this.loading.set(true);
    this.error.set('');

    this.auth
      .changePassword(senhaAtual, novaSenha)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/login'], { queryParams: { trocada: '' } }),
        error: (error) => {
          if (
            !applyServerErrors(this.form, error, {
              senhaAtual: 'senhaAtual',
              novaSenha: 'novaSenha',
            })
          ) {
            this.error.set(messageOf(error));
          }
        },
      });
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
