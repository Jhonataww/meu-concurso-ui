import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserApi } from '../../../../core/api/user.api';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { PERFIL_LABEL, PERFIS_ORDER, Perfil } from '../../../../core/models/auth.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { fieldError } from '../../../../shared/forms/field-error';

@Component({
  selector: 'app-user-form',
  imports: [Alert, Field, Header, Page, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm {
  private readonly api = inject(UserApi);
  protected readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly fieldError = fieldError;
  protected readonly profiles = PERFIS_ORDER.map((value) => ({
    value,
    label: PERFIL_LABEL[value],
  }));

  protected readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    login: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(60),
        Validators.pattern(/^[A-Za-z0-9._-]+$/),
      ],
    ],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    senha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    perfis: this.fb.control<Perfil[]>(['ALUNO'], Validators.required),
  });

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected hasProfile(profile: Perfil): boolean {
    return this.form.controls.perfis.value.includes(profile);
  }

  protected toggleProfile(profile: Perfil): void {
    const control = this.form.controls.perfis;
    const current = control.value;

    control.setValue(
      current.includes(profile)
        ? current.filter((item) => item !== profile)
        : [...current, profile],
    );
    control.markAsTouched();
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');

    this.api.create(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/usuarios']),
      error: (error) => {
        this.saving.set(false);

        if (!applyServerErrors(this.form, error)) {
          this.error.set(messageOf(error));
        }
      },
    });
  }
}
