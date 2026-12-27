import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuestaoTentativa, Tentativa } from '../../../../core/models/simulado.model';
import { Alert } from '../../../../shared/components/alert/alert';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-attempt-result',
  imports: [Alert, DatePipe, RouterLink, StatusBadge],
  templateUrl: './attempt-result.html',
  styleUrl: './attempt-result.scss',
})
export class AttemptResult {
  readonly attempt = input.required<Tentativa>();

  protected readonly questions = computed(() => this.attempt().questoes ?? []);
  protected readonly time = computed(() => {
    const seconds = this.attempt().tempoGastoSegundos;

    if (seconds === undefined) {
      return '—';
    }

    return seconds >= 60 ? `${Math.floor(seconds / 60)} min ${seconds % 60} s` : `${seconds} s`;
  });

  protected isSelected(question: QuestaoTentativa, id: number): boolean {
    return question.alternativasSelecionadas?.includes(id) ?? false;
  }

  protected verdict(question: QuestaoTentativa): string {
    if (!question.respondida) {
      return 'Em branco';
    }

    if (question.correta === undefined || question.correta === null) {
      return question.tipoCorrecao === 'MANUAL' ? 'Aguardando correção' : '';
    }

    return question.correta ? 'Certa' : 'Errada';
  }
}
