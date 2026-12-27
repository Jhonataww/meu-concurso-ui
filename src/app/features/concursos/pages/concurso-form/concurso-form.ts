import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ConcursoApi } from '../../../../core/api/concurso.api';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import {
  Concurso,
  ConcursoRequest,
  TIPO_AVALIACAO_LABEL,
  TipoAvaliacao,
} from '../../../../core/models/concurso.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { fieldError } from '../../../../shared/forms/field-error';
import { optionsOf } from '../../../../shared/forms/options';

const blank = (value: string | null | undefined): string | null =>
  value?.trim() ? value.trim() : null;

@Component({
  selector: 'app-concurso-form',
  imports: [Alert, Field, Header, Page, ReactiveFormsModule],
  templateUrl: './concurso-form.html',
  styleUrl: './concurso-form.scss',
})
export class ConcursoForm {
  readonly id = input<string>();

  private readonly api = inject(ConcursoApi);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly fieldError = fieldError;
  protected readonly types = optionsOf(TIPO_AVALIACAO_LABEL);

  protected readonly form = this.fb.group({
    tipo: this.fb.control<TipoAvaliacao>('CONCURSO_PUBLICO'),
    nome: ['', [Validators.required, Validators.maxLength(200)]],
    sigla: ['', Validators.maxLength(30)],
    referencia: ['', Validators.maxLength(60)],
    orgao: ['', Validators.maxLength(200)],
    banca: ['', Validators.maxLength(200)],
    edital: ['', Validators.maxLength(60)],
    anoProva: this.fb.control<number | null>(new Date().getFullYear(), [
      Validators.required,
      Validators.min(1900),
      Validators.max(9999),
    ]),
    anoExercicio: this.fb.control<number | null>(null, [
      Validators.min(1900),
      Validators.max(9999),
    ]),
    dataProva: [''],
    urlEdital: ['', Validators.maxLength(1000)],
    descricao: [''],
  });

  protected readonly loaded = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as Concurso | null,
  );
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  constructor() {
    effect(() => {
      const contest = this.loaded.data();

      if (contest) {
        untracked(() =>
          this.form.patchValue({
            tipo: contest.tipo,
            nome: contest.nome,
            sigla: contest.sigla ?? '',
            referencia: contest.referencia ?? '',
            orgao: contest.orgao ?? '',
            banca: contest.banca ?? '',
            edital: contest.edital ?? '',
            anoProva: contest.anoProva,
            anoExercicio: contest.anoExercicio,
            dataProva: contest.dataProva ?? '',
            urlEdital: contest.urlEdital ?? '',
            descricao: contest.descricao ?? '',
          }),
        );
      }
    });
  }

  private payload(): ConcursoRequest {
    const value = this.form.getRawValue();

    return {
      tipo: value.tipo,
      nome: value.nome.trim(),
      sigla: blank(value.sigla),
      referencia: blank(value.referencia),
      orgao: blank(value.orgao),
      banca: blank(value.banca),
      edital: blank(value.edital),
      anoProva: value.anoProva as number,
      anoExercicio: value.anoExercicio,
      dataProva: blank(value.dataProva),
      urlEdital: blank(value.urlEdital),
      descricao: blank(value.descricao),
    };
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const id = this.id();
    const request = id ? this.api.update(id, this.payload()) : this.api.create(this.payload());

    this.saving.set(true);
    this.error.set('');

    request.subscribe({
      next: (contest) => this.router.navigate(['/provas', contest.id]),
      error: (error) => {
        this.saving.set(false);

        if (!applyServerErrors(this.form, error)) {
          this.error.set(messageOf(error));
        }
      },
    });
  }

  protected cancel(): void {
    const id = this.id();
    this.router.navigate(id ? ['/provas', id] : ['/provas']);
  }
}
