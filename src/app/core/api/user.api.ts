import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CrudApi } from '../http/crud-api';
import { Usuario, UsuarioRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserApi extends CrudApi<UsuarioRequest, Usuario> {
  protected readonly path = 'usuarios';

  setActive(id: number, ativo: boolean): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.url}/${id}/status`, { ativo });
  }
}
