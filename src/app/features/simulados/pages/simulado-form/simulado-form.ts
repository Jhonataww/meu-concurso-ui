import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { startWith } from 'rxjs';
import { SimuladoApi } from '../../../../core/api/simulado.api';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import {
  Simulado,
  SimuladoRequest,
  TIPO_SELECAO_LABEL,
  TIPO_SIMULADO_LABEL,
  TipoSelecao,
  TipoSimulado,
} from '../../../../core/models/simulado.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { fromLocalInput, toLocalInput } from '../../../../shared/forms/date-time';
import { fieldError } from '../../../../shared/forms/field-error';
import { optionsOf } from '../../../../shared/forms/options';

const blank = (value: string | null | undefined): string | null =>
  value?.trim() ? value.trim() : null;

@Component({
  selector: 'app-simulado-form',
  imports: [Alert, Field, Header, Page, ReactiveFormsModule],
  templateUrl: './simulado-form.html',
  styleUrl: './simulado-form.scss',
})
export class SimuladoForm {
  readonly id = input<string>();

  private readonly api = inject(SimuladoApi);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly fieldError = fieldError;
  protected readonly types = optionsOf(TIPO_SIMULADO_LABEL);
  protected readonly selections = optionsOf(TIPO_SELECAO_LABEL);

  protected readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(200)]],
    descricao: [''],
    tipo: this.fb.control<TipoSimulado>('TREINO'),
    selecao: this.fb.control<TipoSelecao>('MANUAL'),
    questoesSortear: this.fb.control<number | null>(null, Validators.min(1)),
    tempoLimiteMinutos: this.fb.control<number | null>(null, Validators.min(1)),
    tentativasPermitidas: this.fb.control<number | null>(null, Validators.min(1)),
    exibirGabarito: [true],
    disponivelInicio: [''],
    disponivelFim: [''],
  });

  private readonly selection = toSignal(
    this.form.controls.selecao.valueChanges.pipe(startWith(this.form.controls.selecao.value)),
    { initialValue: this.form.controls.selecao.value },
  );

  protected readonly random = computed(() => this.selection() === 'ALEATORIA');
  protected readonly loaded = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as Simulado | null,
  );
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  constructor() {
    effect(() => {
      const quantity = this.form.controls.questoesSortear;
      const required = this.random();

      untracked(() => {
        quantity.setValidators(
          required ? [Validators.required, Validators.min(1)] : Validators.min(1),
        );
        quantity.updateValueAndValidity();
      });
    });

    effect(() => {
      const simulado = this.loaded.data();

      if (simulado) {
        untracked(() =>
          this.form.patchValue({
            nome: simulado.nome,
            descricao: simulado.descricao ?? '',
            tipo: simulado.tipo,
            selecao: simulado.selecao,
            questoesSortear: simulado.questoesSortear,
            tempoLimiteMinutos: simulado.tempoLimiteMinutos,
            tentativasPermitidas: simulado.tentativasPermitidas,
            exibirGabarito: simulado.exibirGabarito,
            disponivelInicio: toLocalInput(simulado.disponivelInicio),
            disponivelFim: toLocalInput(simulado.disponivelFim),
          }),
        );
      }
    });
  }

  private payload(): SimuladoRequest {
    const value = this.form.getRawValue();

    return {
      nome: value.nome.trim(),
      descricao: blank(value.descricao),
      tipo: value.tipo,
      selecao: value.selecao,
      questoesSortear: value.selecao === 'ALEATORIA' ? value.questoesSortear : null,
      tempoLimiteMinutos: value.tempoLimiteMinutos,
      tentativasPermitidas: value.tentativasPermitidas,
      exibirGabarito: value.exibirGabarito,
      disponivelInicio: fromLocalInput(value.disponivelInicio),
      disponivelFim: fromLocalInput(value.disponivelFim),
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
      next: (simulado) => this.router.navigate(['/simulados', simulado.id]),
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
    this.router.navigate(id ? ['/simulados', id] : ['/simulados']);
  }
}
