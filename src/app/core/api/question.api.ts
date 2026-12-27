import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { toParams } from '../http/api-params';
import { CrudApi } from '../http/crud-api';
import { PageQuery, Pagina } from '../models/api.model';
import {
  Alternativa,
  AlternativaRequest,
  QuestaoDetalhe,
  QuestaoEstatistica,
  QuestaoFiltro,
  QuestaoRequest,
  QuestaoResumo,
} from '../models/question.model';

@Injectable({ providedIn: 'root' })
export class QuestionApi extends CrudApi<
  QuestaoRequest,
  QuestaoDetalhe,
  QuestaoFiltro,
  QuestaoResumo
> {
  protected readonly path = 'questoes';

  publicar(id: number): Observable<QuestaoDetalhe> {
    return this.action(id, 'publicar');
  }

  inativar(id: number): Observable<QuestaoDetalhe> {
    return this.action(id, 'inativar');
  }

  anular(id: number): Observable<QuestaoDetalhe> {
    return this.action(id, 'anular');
  }

  novaVersao(id: number): Observable<QuestaoDetalhe> {
    return this.action(id, 'nova-versao');
  }

  analisarComIa(id: number): Observable<QuestaoDetalhe> {
    return this.http.post<QuestaoDetalhe>(`${this.url}/${id}/analise-ia`, {});
  }

  alternativas(id: number): Observable<Alternativa[]> {
    return this.http.get<Alternativa[]>(`${this.url}/${id}/alternativas`);
  }

  adicionarAlternativa(id: number, body: AlternativaRequest): Observable<Alternativa> {
    return this.http.post<Alternativa>(`${this.url}/${id}/alternativas`, body);
  }

  atualizarAlternativa(
    id: number,
    idAlternativa: number,
    body: AlternativaRequest,
  ): Observable<Alternativa> {
    return this.http.put<Alternativa>(`${this.url}/${id}/alternativas/${idAlternativa}`, body);
  }

  removerAlternativa(id: number, idAlternativa: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/alternativas/${idAlternativa}`);
  }

  reordenarAlternativas(id: number, idsNaOrdem: number[]): Observable<Alternativa[]> {
    return this.http.put<Alternativa[]>(`${this.url}/${id}/alternativas/ordem`, { idsNaOrdem });
  }

  estatistica(id: number): Observable<QuestaoEstatistica> {
    return this.http.get<QuestaoEstatistica>(`${this.url}/${id}/estatisticas`);
  }

  estatisticas(idConcurso?: number | '', page?: PageQuery): Observable<Pagina<QuestaoEstatistica>> {
    return this.http.get<Pagina<QuestaoEstatistica>>(`${this.url}/estatisticas`, {
      params: toParams({ idConcurso, ...page }),
    });
  }
}
