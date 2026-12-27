import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CrudApi } from '../http/crud-api';
import { toParams } from '../http/api-params';
import { PageQuery, Pagina } from '../models/api.model';
import { Concurso, ConcursoFiltro, ConcursoRequest } from '../models/concurso.model';
import { QuestaoResumo, StatusQuestao } from '../models/question.model';

@Injectable({ providedIn: 'root' })
export class ConcursoApi extends CrudApi<ConcursoRequest, Concurso, ConcursoFiltro> {
  protected readonly path = 'concursos';

  publicar(id: number): Observable<Concurso> {
    return this.action(id, 'publicar');
  }

  encerrar(id: number): Observable<Concurso> {
    return this.action(id, 'encerrar');
  }

  arquivar(id: number): Observable<Concurso> {
    return this.action(id, 'arquivar');
  }

  questoes(
    id: number,
    status?: StatusQuestao | '',
    page?: PageQuery,
  ): Observable<Pagina<QuestaoResumo>> {
    return this.http.get<Pagina<QuestaoResumo>>(`${this.url}/${id}/questoes`, {
      params: toParams({ status, ...page }),
    });
  }
}
