import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataTable } from '../../../../shared/components/data-table/data-table';
import { TableColumn } from '../../../../shared/components/data-table/data-table.model';
import { TableCell } from '../../../../shared/directives/table-cell.directive';
import { Header } from '../../../../shared/components/header/header';
import { Question } from '../../models/question.model';
import { CatalogService } from '../../services/catalog.service';
import { QuestionService } from '../../services/question.service';

const split = (value?: string) => value?.split(',').filter(Boolean) ?? [];
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-question-results',
  imports: [Page, RouterLink, DataTable, TableCell, Header],
  templateUrl: './question-results.html',
  styleUrl: './question-results.scss',
})
export class QuestionResults {
  readonly q = input<string>();
  readonly disciplinas = input<string>();
  readonly conteudos = input<string>();
  readonly topicos = input<string>();
  readonly tags = input<string>();

  private readonly questionService = inject(QuestionService);
  private readonly disciplines = inject(CatalogService).disciplines;

  protected readonly questions = computed(() =>
    this.questionService.search({
      query: this.q() ?? '',
      disciplines: split(this.disciplinas()),
      contents: split(this.conteudos()),
      topics: split(this.topicos()),
      tags: split(this.tags()),
    }),
  );

  protected readonly columns: TableColumn<Question>[] = [
    { key: 'statement', header: 'Questão' },
    { key: 'action', header: 'Ação', align: 'right', width: '1%' },
  ];

  protected readonly questionId = (question: Question) => question.id;

  protected disciplineName(id: string): string {
    return this.disciplines.find((discipline) => discipline.id === id)?.label ?? '';
  }
}
