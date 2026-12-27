import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, Pagina } from '../models/api.model';
import { toParams } from './api-params';

export abstract class CrudApi<
  Request,
  Response,
  Filter extends object = object,
  Summary = Response,
> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly path: string;

  protected get url(): string {
    return `${environment.apiUrl}/${this.path}`;
  }

  list(filter?: Filter, page?: PageQuery): Observable<Pagina<Summary>> {
    return this.http.get<Pagina<Summary>>(this.url, {
      params: toParams({ ...filter, ...page }),
    });
  }

  get(id: number | string): Observable<Response> {
    return this.http.get<Response>(`${this.url}/${id}`);
  }

  create(body: Request): Observable<Response> {
    return this.http.post<Response>(this.url, body);
  }

  update(id: number | string, body: Request): Observable<Response> {
    return this.http.put<Response>(`${this.url}/${id}`, body);
  }

  remove(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  protected action(id: number | string, name: string): Observable<Response> {
    return this.http.post<Response>(`${this.url}/${id}/${name}`, null);
  }
}
