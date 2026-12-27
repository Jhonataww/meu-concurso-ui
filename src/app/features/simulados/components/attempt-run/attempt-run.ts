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
import { FormsModule } from '@angular/forms';
import { AttemptApi } from '../../../../core/api/attempt.api';
import { messageOf, statusOf } from '../../../../core/http/api-error';
import { QuestaoTentativa, Tentativa } from '../../../../core/models/simulado.model';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Alert } from '../../../../shared/components/alert/alert';

interface Draft {
  selected: number[];
  text: string;
  saved: boolean;
}

@Component({
  selector: 'app-attempt-run',
  imports: [Alert, FormsModule],
  templateUrl: './attempt-run.html',
  styleUrl: './attempt-run.scss',
})
export class AttemptRun {
  readonly attempt = input.required<Tentativa>();
  readonly changed = output<void>();

  private readonly api = inject(AttemptApi);
  private readonly confirm = inject(ConfirmService);

  protected readonly index = signal(0);
  protected readonly drafts = signal<Record<number, Draft>>({});
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected readonly remaining = signal<number | null>(null);

  protected readonly questions = computed(() => this.attempt().questoes ?? []);
  protected readonly current = computed<QuestaoTentativa | undefined>(
    () => this.questions()[this.index()],
  );
  protected readonly currentDraft = computed(() => {
    const question = this.current();
    return question ? this.drafts()[question.idQuestao] : undefined;
  });
  protected readonly answered = computed(
    () => this.questions().filter((question) => this.isAnswered(question)).length,
  );
  protected readonly clock = computed(() => {
    const seconds = this.remaining();

    if (seconds === null) {
      return '';
    }

    const minutes = Math.floor(seconds / 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  });

  private openedAt = Date.now();
  private expiring = false;

  constructor() {
    effect(() => {
      const drafts: Record<number, Draft> = {};

      for (const question of this.attempt().questoes ?? []) {
        drafts[question.idQuestao] = {
          selected: question.alternativasSelecionadas ?? [],
          text: question.respostaTexto ?? '',
          saved: true,
        };
      }

      untracked(() => this.drafts.set(drafts));
    });

    effect((onCleanup) => {
      const limit = this.attempt().limite;

      if (!limit) {
        untracked(() => this.remaining.set(null));
        return;
      }

      const tick = () => {
        const seconds = Math.max(0, Math.round((new Date(limit).getTime() - Date.now()) / 1000));
        this.remaining.set(seconds);

        if (seconds === 0) {
          clearInterval(timer);
          this.expire();
        }
      };
      const timer = setInterval(tick, 1000);

      tick();
      onCleanup(() => clearInterval(timer));
    });
  }

  private expire(): void {
    if (this.expiring) {
      return;
    }

    this.expiring = true;
    this.api.finish(this.attempt().id).subscribe({
      next: () => this.changed.emit(),
      error: () => this.changed.emit(),
    });
  }

  protected isAnswered(question: QuestaoTentativa): boolean {
    const draft = this.drafts()[question.idQuestao];
    return !!draft && (draft.selected.length > 0 || draft.text.trim().length > 0);
  }

  protected isSelected(question: QuestaoTentativa, id: number): boolean {
    return this.drafts()[question.idQuestao]?.selected.includes(id) ?? false;
  }

  protected multiple(question: QuestaoTentativa): boolean {
    return question.tipoCorrecao === 'MULTIPLA';
  }

  private patch(question: QuestaoTentativa, changes: Partial<Draft>): void {
    this.drafts.update((drafts) => ({
      ...drafts,
      [question.idQuestao]: { ...drafts[question.idQuestao], ...changes },
    }));
  }

  protected choose(question: QuestaoTentativa, id: number): void {
    const current = this.drafts()[question.idQuestao]?.selected ?? [];
    const selected = this.multiple(question)
      ? current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
      : [id];

    this.patch(question, { selected, saved: false });
    this.save(question);
  }

  protected edit(question: QuestaoTentativa, text: string): void {
    this.patch(question, { text, saved: false });
  }

  protected clear(question: QuestaoTentativa): void {
    this.patch(question, { selected: [], text: '', saved: false });
    this.save(question);
  }

  protected save(question: QuestaoTentativa): Promise<boolean> {
    const draft = this.drafts()[question.idQuestao];

    if (!draft || draft.saved) {
      return Promise.resolve(true);
    }

    const spent = Math.max(0, Math.round((Date.now() - this.openedAt) / 1000));
    this.openedAt = Date.now();
    this.saving.set(true);
    this.error.set('');

    return new Promise((resolve) =>
      this.api
        .answer(this.attempt().id, {
          idQuestao: question.idQuestao,
          alternativas: draft.selected,
          respostaTexto: draft.text.trim() ? draft.text : null,
          tempoGastoSegundos: spent,
        })
        .subscribe({
          next: () => {
            this.saving.set(false);
            this.patch(question, { saved: true });
            resolve(true);
          },
          error: (error) => {
            this.saving.set(false);
            this.error.set(messageOf(error));

            if (statusOf(error) === 422) {
              this.changed.emit();
            }

            resolve(false);
          },
        }),
    );
  }

  protected async go(position: number): Promise<void> {
    const question = this.current();

    if (question && !(await this.save(question))) {
      return;
    }

    this.openedAt = Date.now();
    this.index.set(Math.min(Math.max(position, 0), this.questions().length - 1));
  }

  protected async finish(): Promise<void> {
    const question = this.current();

    if (question && !(await this.save(question))) {
      return;
    }

    const blank = this.questions().length - this.answered();
    const confirmed = await this.confirm.ask({
      title: 'Finalizar simulado',
      message: blank
        ? `Há ${blank} questão(ões) sem resposta. Depois de finalizar não será possível alterar. Deseja continuar?`
        : 'Depois de finalizar não será possível alterar as respostas. Deseja continuar?',
      confirmLabel: 'Finalizar',
    });

    if (!confirmed) {
      return;
    }

    this.saving.set(true);

    this.api.finish(this.attempt().id).subscribe({
      next: () => {
        this.saving.set(false);
        this.changed.emit();
      },
      error: (error) => {
        this.saving.set(false);
        this.error.set(messageOf(error));
      },
    });
  }
}
