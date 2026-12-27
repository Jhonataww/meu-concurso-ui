import { Injectable, effect, inject } from '@angular/core';
import { EMPTY, Observable, expand, reduce, shareReplay, take } from 'rxjs';
import { QuestionApi } from '../../../core/api/question.api';
import { QuestaoResumo } from '../../../core/models/question.model';
import { AuthService } from '../../../core/services/auth.service';

const PAGE_SIZE = 200;
const MAX_PAGES = 10;

@Injectable({ providedIn: 'root' })
export class QuestionBank {
  private readonly api = inject(QuestionApi);
  private readonly auth = inject(AuthService);
  private cache?: Observable<QuestaoResumo[]>;

  constructor() {
    effect(() => {
      this.auth.user();
      this.invalidate();
    });
  }

  all(): Observable<QuestaoResumo[]> {
    this.cache ??= this.fetch().pipe(shareReplay({ bufferSize: 1, refCount: false }));
    return this.cache;
  }

  invalidate(): void {
    this.cache = undefined;
  }

  private fetch(): Observable<QuestaoResumo[]> {
    const page = (index: number) =>
      this.api.list(undefined, { page: index, size: PAGE_SIZE, sort: 'id' });

    return page(0).pipe(
      expand((current) =>
        current.pagina + 1 < current.totalPaginas ? page(current.pagina + 1) : EMPTY,
      ),
      take(MAX_PAGES),
      reduce((all, current) => [...all, ...current.conteudo], [] as QuestaoResumo[]),
    );
  }
}
