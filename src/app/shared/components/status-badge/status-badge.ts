import { Component, computed, input } from '@angular/core';

const LABELS: Record<string, string> = {
  RASCUNHO: 'Rascunho',
  PUBLICADO: 'Publicado',
  PUBLICADA: 'Publicada',
  ENCERRADO: 'Encerrado',
  ARQUIVADO: 'Arquivado',
  INATIVO: 'Inativo',
  INATIVA: 'Inativa',
  ANULADA: 'Anulada',
  ATIVO: 'Ativo',
  EM_ANDAMENTO: 'Em andamento',
  AGUARDANDO_CORRECAO: 'Aguardando correção',
  CONCLUIDA: 'Concluída',
  CANCELADA: 'Cancelada',
  EXPIRADA: 'Expirada',
};

const TONES: Record<string, 'success' | 'warning' | 'neutral' | 'error'> = {
  PUBLICADO: 'success',
  PUBLICADA: 'success',
  ATIVO: 'success',
  CONCLUIDA: 'success',
  RASCUNHO: 'warning',
  EM_ANDAMENTO: 'warning',
  AGUARDANDO_CORRECAO: 'warning',
  ANULADA: 'error',
};

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
  host: { '[class]': 'tone()' },
})
export class StatusBadge {
  readonly value = input.required<string>();
  protected readonly label = computed(() => LABELS[this.value()] ?? this.value());
  protected readonly tone = computed(() => TONES[this.value()] ?? 'neutral');
}
