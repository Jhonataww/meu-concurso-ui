import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DisciplineFilter } from '../../components/discipline-filter/discipline-filter';
import { FilterSection } from '../../components/filter-section/filter-section';
import { Header } from '../../../../shared/components/header/header';
import { Icon } from '../../../../shared/components/icon/icon';
import { SearchBar } from '../../../../shared/components/search-bar/search-bar';
import { CatalogService } from '../../services/catalog.service';
import { FilterStateService } from '../../../../core/services/filter-state.service';
import { Grid } from '../../../../shared/components/grid/grid';
import { Page } from '../../../../shared/components/page/page';

@Component({
  selector: 'app-questions',
  imports: [Page, Grid, DisciplineFilter, FilterSection, Header, Icon, SearchBar],
  templateUrl: './questions.html',
  styleUrl: './questions.scss',
})
export class Questions {
  private readonly router = inject(Router);

  protected readonly catalog = inject(CatalogService);
  protected readonly state = inject(FilterStateService);
  protected readonly filters = this.state.filters;

  protected readonly contents = computed(() =>
    this.catalog.disciplines
      .filter((discipline) => this.filters().disciplines.includes(discipline.id))
      .flatMap((discipline) => discipline.contents),
  );

  protected readonly topics = computed(() => {
    const selected = this.filters().contents;

    return this.contents()
      .filter((content) => selected.length === 0 || selected.includes(content.id))
      .flatMap((content) => content.topics);
  });

  protected selectDisciplines(disciplines: string[]): void {
    this.state.update({ disciplines });
    this.selectContents(
      this.filters().contents.filter((id) => this.contents().some((content) => content.id === id)),
    );
  }

  protected selectContents(contents: string[]): void {
    this.state.update({ contents });
    this.state.update({
      topics: this.filters().topics.filter((id) => this.topics().some((topic) => topic.id === id)),
    });
  }

  protected search(): void {
    const { query, disciplines, contents, topics, tags } = this.filters();
    const params = {
      q: query.trim(),
      disciplinas: disciplines.join(','),
      conteudos: contents.join(','),
      topicos: topics.join(','),
      tags: tags.join(','),
    };

    this.router.navigate(['/questoes/resultados'], {
      queryParams: Object.fromEntries(Object.entries(params).filter(([, value]) => value)),
    });
  }
}
