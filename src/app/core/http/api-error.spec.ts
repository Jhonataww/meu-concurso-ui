import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { applyServerErrors, fieldErrorsOf, messageOf, statusOf } from './api-error';

const problem = (status: number, body: unknown) =>
  new HttpErrorResponse({ status, error: body, statusText: 'x' });

describe('api-error', () => {
  it('usa o detalhe do ProblemDetail', () => {
    expect(messageOf(problem(409, { title: 'Conflito', detail: 'Login já existe' }))).toBe(
      'Login já existe',
    );
  });

  it('usa a mensagem padrão para erros desconhecidos', () => {
    expect(messageOf(new Error('boom'), 'padrão')).toBe('padrão');
  });

  it('expõe o status e os erros de campo', () => {
    const error = problem(400, { erros: [{ campo: 'email', mensagem: 'inválido' }] });

    expect(statusOf(error)).toBe(400);
    expect(fieldErrorsOf(error)).toEqual([{ campo: 'email', mensagem: 'inválido' }]);
  });

  it('aplica erros do servidor nos campos, com apelidos', () => {
    const form = new FormGroup({ senha: new FormControl(''), email: new FormControl('') });
    const error = problem(400, {
      erros: [
        { campo: 'novaSenha', mensagem: 'fraca' },
        { campo: 'email', mensagem: 'inválido' },
      ],
    });

    expect(applyServerErrors(form, error, { novaSenha: 'senha' })).toBe(true);
    expect(form.controls.senha.errors).toEqual({ server: 'fraca' });
    expect(form.controls.email.errors).toEqual({ server: 'inválido' });
  });
});
