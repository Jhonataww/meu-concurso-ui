import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { toParams } from '../http/api-params';
import { PageQuery, Pagina } from '../models/api.model';
import {
  CorrecaoManualRequest,
  RespostaRequest,
  Tentativa,
  TentativaResumo,
} from '../models/simulado.model';

export interface RespostaRegistrada {
  idResposta: number;
  idQuestao: number;
  respondida: boolean;
  alternativasSelecionadas: number[];
  respostaTexto: string | null;
  tempoGastoSegundos: number | null;
  dataResposta: string | null;
}

@Injectable({ providedIn: 'root' })
export class AttemptApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/tentativas`;

  list(idSimulado?: number | '', page?: PageQuery): Observable<Pagina<TentativaResumo>> {
    return this.http.get<Pagina<TentativaResumo>>(this.url, {
      params: toParams({ idSimulado, ...page }),
    });
  }

  pending(page?: PageQuery): Observable<Pagina<TentativaResumo>> {
    return this.http.get<Pagina<TentativaResumo>>(`${this.url}/pendentes-correcao`, {
      params: toParams({ ...page }),
    });
  }

  get(id: number | string): Observable<Tentativa> {
    return this.http.get<Tentativa>(`${this.url}/${id}`);
  }

  answer(id: number, body: RespostaRequest): Observable<RespostaRegistrada> {
    return this.http.post<RespostaRegistrada>(`${this.url}/${id}/respostas`, body);
  }

  finish(id: number): Observable<Tentativa> {
    return this.http.post<Tentativa>(`${this.url}/${id}/finalizar`, null);
  }

  correct(id: number, idResposta: number, body: CorrecaoManualRequest): Observable<unknown> {
    return this.http.put(`${this.url}/${id}/respostas/${idResposta}/correcao`, body);
  }
}
