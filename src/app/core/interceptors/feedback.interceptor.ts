import { HttpErrorResponse, HttpEventType, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { messageOf } from '../http/api-error';
import { PUBLIC_AUTH_PATHS } from '../services/http-auth-api';
import { ToastService } from '../services/toast.service';

const ACTIONS: Record<string, string> = {
  publicar: 'Publicado com sucesso.',
  encerrar: 'Encerrado com sucesso.',
  inativar: 'Inativado com sucesso.',
  anular: 'Questão anulada.',
  'nova-versao': 'Nova versão criada.',
  'analise-ia': 'Análise concluída.',
  iniciar: '',
  finalizar: 'Simulado finalizado.',
  correcao: 'Correção registrada.',
  status: 'Situação atualizada.',
  ordem: 'Ordem atualizada.',
};

const SILENT = ['/respostas', '/auth/', '/iniciar'];

const successMessage = (method: string, url: string): string => {
  const path = url.split('?')[0];

  if (SILENT.some((part) => path.includes(part) && !path.endsWith('/correcao'))) {
    return '';
  }

  const last = path.split('/').pop() ?? '';

  if (last in ACTIONS) {
    return ACTIONS[last];
  }

  if (method === 'POST') {
    return 'Cadastro realizado com sucesso.';
  }

  if (method === 'DELETE') {
    return 'Excluído com sucesso.';
  }

  return 'Alterações salvas com sucesso.';
};

export const feedbackInterceptor: HttpInterceptorFn = (request, next) => {
  const isApi = request.url.startsWith(`${environment.apiUrl}/`);
  const isPublic = PUBLIC_AUTH_PATHS.some((path) => request.url.startsWith(path));

  if (!isApi || isPublic) {
    return next(request);
  }

  const toast = inject(ToastService);

  return next(request).pipe(
    tap({
      next: (event) => {
        if (event.type === HttpEventType.Response && request.method !== 'GET') {
          const message = successMessage(request.method, request.url);

          if (message) {
            toast.success(message);
          }
        }
      },
      error: (error: HttpErrorResponse) => {
        if (error.status !== 401) {
          toast.error(messageOf(error));
        }
      },
    }),
  );
};
