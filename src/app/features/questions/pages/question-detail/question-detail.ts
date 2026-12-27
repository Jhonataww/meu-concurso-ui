import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { QuestionApi } from '../../../../core/api/question.api';
import { messageOf } from '../../../../core/http/api-error';
import { remote } from '../../../../core/http/remote';
import {
  DIFICULDADE_LABEL,
  ORIGEM_LABEL,
  QuestaoDetalhe,
  QuestaoEstatistica,
} from '../../../../core/models/question.model';
import { AuthService } from '../../../../core/services/auth.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { Header } from '../../../../shared/components/header/header';
import { Page } from '../../../../shared/components/page/page';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { QuestionBank } from '../../services/question-bank.service';

@Component({
  selector: 'app-question-detail',
  imports: [Alert, Header, Page, RouterLink, StatusBadge],
  templateUrl: './question-detail.html',
  styleUrl: './question-detail.scss',
})
export class QuestionDetail {
  readonly id = input.required<string>();

  private readonly api = inject(QuestionApi);
  private readonly bank = inject(QuestionBank);
  private readonly confirm = inject(ConfirmService);
  private readonly router = inject(Router);

  protected readonly staff = inject(AuthService).isStaff;
  protected readonly difficultyLabel = DIFICULDADE_LABEL;
  protected readonly originLabel = ORIGEM_LABEL;

  protected readonly loaded = remote(
    () => this.id(),
    (id) => this.api.get(id),
    null as QuestaoDetalhe | null,
  );
  protected readonly stats = remote(
    () => (this.staff() ? this.id() : undefined),
    (id) => this.api.estatistica(Number(id)),
    null as QuestaoEstatistica | null,
  );

  protected readonly changed = signal<QuestaoDetalhe | null>(null);
  protected readonly question = computed(() => this.changed() ?? this.loaded.data());
  protected readonly feedback = signal('');
  protected readonly error = signal('');
  protected readonly busy = signal(false);

  protected run(label: string, call: () => ReturnType<QuestionApi['publicar']>): void {
    this.busy.set(true);
    this.error.set('');
    this.feedback.set('');

    call().subscribe({
      next: (question) => {
        this.changed.set(question);
        this.bank.invalidate();
        this.busy.set(false);
        this.feedback.set(label);
      },
      error: (error) => {
        this.busy.set(false);
        this.error.set(messageOf(error));
      },
    });
  }

  protected publish(): void {
    this.run('Questão publicada.', () => this.api.publicar(Number(this.id())));
  }

  protected async deactivate(): Promise<void> {
    if (
      await this.confirm.ask({
        title: 'Inativar questão',
        message: 'A questão deixará de aparecer para os alunos. Deseja continuar?',
        confirmLabel: 'Inativar',
      })
    ) {
      this.run('Questão inativada.', () => this.api.inativar(Number(this.id())));
    }
  }

  protected async annul(): Promise<void> {
    if (
      await this.confirm.ask({
        title: 'Anular questão',
        message: 'A anulação preserva o histórico dos alunos. Deseja continuar?',
        confirmLabel: 'Anular',
        danger: true,
      })
    ) {
      this.run('Questão anulada.', () => this.api.anular(Number(this.id())));
    }
  }

  protected analyze(): void {
    this.run('Análise gerada.', () => this.api.analisarComIa(Number(this.id())));
  }

  protected newVersion(): void {
    this.busy.set(true);
    this.error.set('');

    this.api.novaVersao(Number(this.id())).subscribe({
      next: (question) => {
        this.bank.invalidate();
        this.router.navigate(['/questoes', question.id, 'editar']);
      },
      error: (error) => {
        this.busy.set(false);
        this.error.set(messageOf(error));
      },
    });
  }

  protected async remove(): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: 'Excluir questão',
      message: 'A exclusão só é permitida para questões sem histórico. Deseja continuar?',
      confirmLabel: 'Excluir',
      danger: true,
    });

    if (!confirmed) {
      return;
    }

    this.api.remove(Number(this.id())).subscribe({
      next: () => {
        this.bank.invalidate();
        this.router.navigate(['/questoes']);
      },
      error: (error) => this.error.set(messageOf(error)),
    });
  }
}
