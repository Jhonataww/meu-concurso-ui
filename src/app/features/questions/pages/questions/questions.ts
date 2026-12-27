import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { ConcursoApi } from '../../../../core/api/concurso.api';
import { remote } from '../../../../core/http/remote';
import { emptyPage } from '../../../../core/models/api.model';
import { DIFICULDADE_LABEL, STATUS_QUESTAO_LABEL } from '../../../../core/models/question.model';
import { AuthService } from '../../../../core/services/auth.service';
import { Alert } from '../../../../shared/components/alert/alert';
import { Grid } from '../../../../shared/components/grid/grid';
import { Header } from '../../../../shared/components/header/header';
import { Icon } from '../../../../shared/components/icon/icon';
import { Page } from '../../../../shared/components/page/page';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { optionsOf } from '../../../../shared/forms/options';
import { DisciplineFilter } from '../../components/discipline-filter/discipline-filter';
import { FilterSection } from '../../components/filter-section/filter-section';
import { FilterOption, filtersToQuery } from '../../models/question-filters.model';
import { QuestionBank } from '../../services/question-bank.service';
import { QuestionFilterState } from '../../services/question-filter-state.service';
import { RouterLink } from '@angular/router';

const unique = (values: (string | null)[]): string[] =>
  [...new Set(values.filter((value): value is string => !!value))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );

const asOption = (value: string): FilterOption => ({ id: value, label: value });

@Component({
  selector: 'app-questions',
  imports: [
    Alert,
    DisciplineFilter,
    FilterSection,
    Grid,
    Header,
    Icon,
    Page,
    RouterLink,
    SearchBar,
  ],
  templateUrl: './questions.html',
  styleUrl: './questions.scss',
})
export class Questions {
  readonly q = input<string>();

  private readonly router = inject(Router);
  private readonly bank = inject(QuestionBank);
  private readonly concursoApi = inject(ConcursoApi);

  protected readonly state = inject(QuestionFilterState);
  protected readonly staff = inject(AuthService).isStaff;
  protected readonly filters = this.state.filters;

  protected readonly questions = remote(
    () => true,
    () => this.bank.all(),
    [],
  );
  private readonly contests = remote(
    () => true,
    () => this.concursoApi.list(undefined, { size: 200, sort: 'nome' }),
    emptyPage(),
  );

  protected readonly disciplines = computed(() =>
    unique(this.questions.data().map((question) => question.disciplina)).map(asOption),
  );

  protected readonly subjects = computed(() => {
    const selected = this.filters().disciplines;

    return unique(
      this.questions
        .data()
        .filter((question) => question.disciplina && selected.includes(question.disciplina))
        .map((question) => question.assunto),
    ).map(asOption);
  });

  protected readonly difficulties = optionsOf(DIFICULDADE_LABEL).map(
    ({ value, label }): FilterOption => ({ id: value, label }),
  );

  protected readonly statuses = optionsOf(STATUS_QUESTAO_LABEL).map(
    ({ value, label }): FilterOption => ({ id: value, label }),
  );

  protected readonly contestOptions = computed(() => {
    const used = new Set(this.questions.data().map((question) => question.idConcurso));

    return this.contests
      .data()
      .conteudo.filter((contest) => used.has(contest.id))
      .map((contest): FilterOption => ({ id: String(contest.id), label: contest.nome }));
  });

  constructor() {
    effect(() => {
      const query = this.q();

      if (query) {
        untracked(() => this.state.update({ query }));
      }
    });
  }

  protected selectDisciplines(disciplines: string[]): void {
    const available = new Set(
      this.questions
        .data()
        .filter((question) => question.disciplina && disciplines.includes(question.disciplina))
        .map((question) => question.assunto),
    );

    this.state.update({
      disciplines,
      subjects: this.filters().subjects.filter((subject) => available.has(subject)),
    });
  }

  protected search(): void {
    this.router.navigate(['/questoes/resultados'], {
      queryParams: filtersToQuery(this.filters()),
    });
  }
}
