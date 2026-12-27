import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { startWith } from 'rxjs';
import { ConcursoApi } from '../../../../core/api/concurso.api';
import { QuestionApi } from '../../../../core/api/question.api';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import {
  CORRECAO_POR_TIPO,
  DIFICULDADE_LABEL,
  ORIGEM_LABEL,
  OrigemQuestao,
  QuestaoDetalhe,
  QuestaoRequest,
  TIPO_CORRECAO_LABEL,
  TIPO_QUESTAO_LABEL,
  TipoCorrecao,
  TipoQuestao,
  DificuldadeQuestao,
} from '../../../../core/models/question.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { fieldError } from '../../../../shared/forms/field-error';
import { optionsOf } from '../../../../shared/forms/options';
import { AlternativesEditor } from '../../components/alternatives-editor/alternatives-editor';
import { QuestionBank } from '../../services/question-bank.service';

const blank = (value: string | null | undefined): string | null =>
  value?.trim() ? value.trim() : null;

@Component({
  selector: 'app-question-form',
  imports: [Alert, AlternativesEditor, Field, Header, Page, ReactiveFormsModule],
  templateUrl: './question-form.html',
  styleUrl: './question-form.scss',
})
export class QuestionForm {
  readonly id = input<string>();
  readonly concurso = input<string>();
  readonly novo = input<string>();

  private readonly api = inject(QuestionApi);
  private readonly concursoApi = inject(ConcursoApi);
  private readonly bank = inject(QuestionBank);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly fieldError = fieldError;
  protected readonly origins = optionsOf(ORIGEM_LABEL);
  protected readonly types = optionsOf(TIPO_QUESTAO_LABEL);
  protected readonly difficulties = optionsOf(DIFICULDADE_LABEL);

  protected readonly form = this.fb.group({
    idConcurso: this.fb.control<number | null>(null),
    origem: this.fb.control<OrigemQuestao>('AUTORAL'),
    caderno: [''],
    numero: this.fb.control<number | null>(null, Validators.min(1)),
    codigoOrigem: [''],
    tipo: this.fb.control<TipoQuestao>('OBJETIVA'),
    tipoCorrecao: this.fb.control<TipoCorrecao>('UNICA'),
    enunciado: ['', Validators.required],
    textoBase: [''],
    disciplina: ['', [Validators.required, Validators.maxLength(120)]],
    assunto: ['', Validators.maxLength(150)],
    dificuldade: this.fb.control<DificuldadeQuestao>('NAO_CLASSIFICADA'),
    pontuacao: this.fb.control<number | null>(1, Validators.min(0)),
    resolucao: [''],
    analiseProfessor: [''],
    fonte: ['', Validators.maxLength(500)],
    urlFonte: ['', Validators.maxLength(1000)],
  });

  protected readonly loaded = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as QuestaoDetalhe | null,
  );
  protected readonly contests = remote(
    () => true,
    () => this.concursoApi.list(undefined, { size: 200, sort: 'nome' }),
    emptyPage(),
  );

  private readonly type = toSignal(
    this.form.controls.tipo.valueChanges.pipe(startWith(this.form.controls.tipo.value)),
    { initialValue: this.form.controls.tipo.value },
  );

  protected readonly correctionOptions = computed(() =>
    optionsOf(TIPO_CORRECAO_LABEL).filter((option) =>
      CORRECAO_POR_TIPO[this.type()].includes(option.value),
    ),
  );

  protected readonly questionId = computed(() => (this.id() ? Number(this.id()) : null));
  protected readonly saved = signal<QuestaoDetalhe | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly hasAlternatives = computed(() => this.type() !== 'DISCURSIVA');
  protected readonly maxAlternatives = computed(() => (this.type() === 'CERTO_ERRADO' ? 2 : null));

  constructor() {
    this.form.controls.tipo.valueChanges.pipe(takeUntilDestroyed()).subscribe((type) => {
      const allowed = CORRECAO_POR_TIPO[type];

      if (!allowed.includes(this.form.controls.tipoCorrecao.value)) {
        this.form.controls.tipoCorrecao.setValue(allowed[0]);
      }
    });

    this.form.controls.origem.valueChanges
      .pipe(startWith(this.form.controls.origem.value), takeUntilDestroyed())
      .subscribe((origin) => this.applyOriginRules(origin));

    effect(() => {
      const question = this.loaded.data();

      if (question) {
        untracked(() => this.patch(question));
      }
    });

    effect(() => {
      const contest = this.concurso();

      if (contest && !this.id()) {
        untracked(() => {
          this.form.patchValue({ idConcurso: Number(contest), origem: 'PROVA_OFICIAL' });
        });
      }
    });

    effect(() => {
      if (this.novo()) {
        untracked(() =>
          this.notice.set('Rascunho criado. Cadastre as alternativas e publique a questão.'),
        );
      }
    });
  }

  private applyOriginRules(origin: OrigemQuestao): void {
    const { idConcurso, numero } = this.form.controls;
    const official = origin === 'PROVA_OFICIAL';

    idConcurso.setValidators(official ? Validators.required : null);
    numero.setValidators(official ? [Validators.required, Validators.min(1)] : Validators.min(1));
    idConcurso.updateValueAndValidity();
    numero.updateValueAndValidity();
  }

  private patch(question: QuestaoDetalhe): void {
    this.form.patchValue({
      idConcurso: question.idConcurso,
      origem: question.origem,
      caderno: question.caderno,
      numero: question.numero,
      codigoOrigem: question.codigoOrigem ?? '',
      tipo: question.tipo,
      tipoCorrecao: question.tipoCorrecao,
      enunciado: question.enunciado,
      textoBase: question.textoBase ?? '',
      disciplina: question.disciplina ?? '',
      assunto: question.assunto ?? '',
      dificuldade: question.dificuldade,
      pontuacao: question.pontuacao,
      resolucao: question.resolucao ?? '',
      analiseProfessor: question.analiseProfessor ?? '',
      fonte: question.fonte ?? '',
      urlFonte: question.urlFonte ?? '',
    });
  }

  private payload(): QuestaoRequest {
    const value = this.form.getRawValue();

    return {
      idConcurso: value.origem === 'PROVA_OFICIAL' || value.idConcurso ? value.idConcurso : null,
      origem: value.origem,
      caderno: blank(value.caderno),
      numero: value.numero,
      codigoOrigem: blank(value.codigoOrigem),
      tipo: value.tipo,
      tipoCorrecao: value.tipoCorrecao,
      enunciado: value.enunciado,
      textoBase: blank(value.textoBase),
      disciplina: blank(value.disciplina),
      assunto: blank(value.assunto),
      dificuldade: value.dificuldade,
      pontuacao: value.pontuacao,
      resolucao: blank(value.resolucao),
      analiseProfessor: blank(value.analiseProfessor),
      fonte: blank(value.fonte),
      urlFonte: blank(value.urlFonte),
    };
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const id = this.questionId();
    const request = id ? this.api.update(id, this.payload()) : this.api.create(this.payload());

    this.saving.set(true);
    this.error.set('');
    this.notice.set('');

    request.subscribe({
      next: (question) => {
        this.saving.set(false);
        this.bank.invalidate();

        if (id) {
          this.saved.set(question);
          this.notice.set('Questão salva.');
        } else {
          this.router.navigate(['/questoes', question.id, 'editar'], {
            queryParams: { novo: 1 },
          });
        }
      },
      error: (error) => {
        this.saving.set(false);

        if (!applyServerErrors(this.form, error)) {
          this.error.set(messageOf(error));
        }
      },
    });
  }

  protected cancel(): void {
    const id = this.questionId();
    this.router.navigate(id ? ['/questoes', id] : ['/questoes']);
  }
}
