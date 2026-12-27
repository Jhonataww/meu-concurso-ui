import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { QuestionApi } from '../../../../core/api/question.api';
import { applyServerErrors, messageOf } from '../../../../core/http/api-error';
import { Alternativa, TipoCorrecao } from '../../../../core/models/question.model';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { Field } from '../../../../shared/components/field/field';
import { Icon } from '../../../../shared/components/icon/icon';
import { fieldError } from '../../../../shared/forms/field-error';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

@Component({
  selector: 'app-alternatives-editor',
  imports: [Alert, Field, Icon, ReactiveFormsModule],
  templateUrl: './alternatives-editor.html',
  styleUrl: './alternatives-editor.scss',
})
export class AlternativesEditor {
  readonly questionId = input.required<number>();
  readonly tipoCorrecao = input.required<TipoCorrecao>();
  readonly maxItems = input<number | null>(null);
  readonly changed = output<void>();

  private readonly api = inject(QuestionApi);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly rows = new FormArray([this.newRow()]);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly busy = signal(false);
  protected readonly canAdd = computed(() => {
    const max = this.maxItems();
    return this.ready() && (max === null || this.count() < max);
  });
  private readonly count = signal(0);
  private readonly ready = signal(false);
  protected readonly fieldError = fieldError;

  constructor() {
    this.rows.clear();

    effect(() => {
      const id = this.questionId();
      untracked(() => this.load(id));
    });
  }

  private newRow(source?: Alternativa) {
    return this.fb.group({
      id: [source?.id ?? 0],
      codigo: [source?.codigo ?? '', [Validators.required, Validators.maxLength(10)]],
      texto: [source?.texto ?? '', Validators.required],
      correta: [source?.correta ?? false],
      justificativa: [source?.justificativa ?? ''],
    });
  }

  private load(id: number): void {
    this.ready.set(false);
    this.api.alternativas(id).subscribe({
      next: (items) => {
        this.rows.clear();
        items.forEach((item) => this.rows.push(this.newRow(item)));
        this.count.set(items.length);
        this.ready.set(true);
      },
      error: (error) => this.error.set(messageOf(error)),
    });
  }

  protected add(): void {
    const code = LETTERS[this.rows.length] ?? String(this.rows.length + 1);
    const row = this.newRow();
    row.patchValue({ codigo: code });
    this.rows.push(row);
    this.count.set(this.rows.length);
  }

  protected save(index: number): void {
    const row = this.rows.at(index);

    if (row.invalid) {
      row.markAllAsTouched();
      return;
    }

    const { id, codigo, texto, correta, justificativa } = row.getRawValue();
    const body = {
      codigo: codigo.trim(),
      ordem: index + 1,
      texto,
      correta,
      justificativa: justificativa || null,
    };
    const request = id
      ? this.api.atualizarAlternativa(this.questionId(), id, body)
      : this.api.adicionarAlternativa(this.questionId(), body);

    this.busy.set(true);
    this.error.set('');
    this.notice.set('');

    request.subscribe({
      next: (saved) => {
        row.patchValue({ id: saved.id });
        this.busy.set(false);
        this.notice.set(`Alternativa ${saved.codigo} salva.`);
        this.changed.emit();
      },
      error: (error) => {
        this.busy.set(false);
        if (!applyServerErrors(row, error)) {
          this.error.set(messageOf(error));
        }
      },
    });
  }

  protected async remove(index: number): Promise<void> {
    const row = this.rows.at(index);
    const { id, codigo } = row.getRawValue();

    if (!id) {
      this.rows.removeAt(index);
      this.count.set(this.rows.length);
      return;
    }

    const confirmed = await this.confirm.ask({
      title: 'Remover alternativa',
      message: `Remover a alternativa ${codigo}?`,
      confirmLabel: 'Remover',
      danger: true,
    });

    if (!confirmed) {
      return;
    }

    this.api.removerAlternativa(this.questionId(), id).subscribe({
      next: () => {
        this.rows.removeAt(index);
        this.count.set(this.rows.length);
        this.changed.emit();
      },
      error: (error) => this.error.set(messageOf(error)),
    });
  }

  protected move(index: number, direction: -1 | 1): void {
    const target = index + direction;
    const ids = this.rows.controls.map((row) => row.getRawValue().id);

    if (target < 0 || target >= ids.length || ids.includes(0)) {
      return;
    }

    [ids[index], ids[target]] = [ids[target], ids[index]];

    this.api.reordenarAlternativas(this.questionId(), ids).subscribe({
      next: (items) => {
        this.rows.clear();
        items.forEach((item) => this.rows.push(this.newRow(item)));
        this.changed.emit();
      },
      error: (error) => this.error.set(messageOf(error)),
    });
  }

  protected single(): boolean {
    return this.tipoCorrecao() === 'UNICA';
  }

  protected markSingle(index: number): void {
    if (!this.single()) {
      return;
    }

    this.rows.controls.forEach((row, position) => {
      if (position !== index && row.getRawValue().correta) {
        row.patchValue({ correta: false });
      }
    });
  }
}
