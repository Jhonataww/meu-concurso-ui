import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { toParams } from '../http/api-params';
import { CrudApi } from '../http/crud-api';
import { PageQuery, Pagina } from '../models/api.model';
import {
  Simulado,
  SimuladoQuestao,
  SimuladoQuestaoRequest,
  SimuladoRequest,
  StatusSimulado,
  Tentativa,
} from '../models/simulado.model';

export interface SimuladoFiltro {
  status?: StatusSimulado | '';
}

@Injectable({ providedIn: 'root' })
export class SimuladoApi extends CrudApi<SimuladoRequest, Simulado, SimuladoFiltro> {
  protected readonly path = 'simulados';

  override list(filter?: SimuladoFiltro, page?: PageQuery): Observable<Pagina<Simulado>> {
    return this.http.get<Pagina<Simulado>>(this.url, { params: toParams({ ...filter, ...page }) });
  }

  publicar(id: number): Observable<Simulado> {
    return this.action(id, 'publicar');
  }

  encerrar(id: number): Observable<Simulado> {
    return this.action(id, 'encerrar');
  }

  inativar(id: number): Observable<Simulado> {
    return this.action(id, 'inativar');
  }

  questoes(id: number): Observable<SimuladoQuestao[]> {
    return this.http.get<SimuladoQuestao[]>(`${this.url}/${id}/questoes`);
  }

  adicionarQuestao(id: number, body: SimuladoQuestaoRequest): Observable<SimuladoQuestao> {
    return this.http.post<SimuladoQuestao>(`${this.url}/${id}/questoes`, body);
  }

  removerQuestao(id: number, idQuestao: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/questoes/${idQuestao}`);
  }

  iniciar(id: number): Observable<Tentativa> {
    return this.http.post<Tentativa>(`${this.url}/${id}/iniciar`, null);
  }
}
