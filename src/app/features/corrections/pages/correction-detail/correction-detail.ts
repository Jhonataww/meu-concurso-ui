import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AttemptApi } from '../../../../core/api/attempt.api';
import { messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import { QuestaoTentativa, Tentativa } from '../../../../core/models/simulado.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-correction-detail',
  imports: [Alert, FormsModule, Header, Page, StatusBadge],
  templateUrl: './correction-detail.html',
  styleUrl: './correction-detail.scss',
})
export class CorrectionDetail {
  readonly id = input.required<string>();

  private readonly api = inject(AttemptApi);

  protected readonly attempt = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as Tentativa | null,
  );

  protected readonly manual = computed(() =>
    (this.attempt.data()?.questoes ?? []).filter((question) => question.tipoCorrecao === 'MANUAL'),
  );
  protected readonly feedback = signal<Record<number, string>>({});
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  protected setFeedback(question: QuestaoTentativa, value: string): void {
    this.feedback.update((current) => ({ ...current, [question.idResposta]: value }));
  }

  protected grade(question: QuestaoTentativa, correct: boolean): void {
    this.busy.set(true);
    this.error.set('');

    this.api
      .correct(Number(this.id()), question.idResposta, {
        correta: correct,
        feedback: this.feedback()[question.idResposta]?.trim() || null,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.attempt.reload();
        },
        error: (error) => {
          this.busy.set(false);
          this.error.set(messageOf(error));
        },
      });
  }
}
