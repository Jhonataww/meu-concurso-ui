import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';
import { FieldError, ProblemDetail } from '../models/api.model';

const DEFAULT_MESSAGE = 'Não foi possível concluir a operação. Tente novamente.';

const unwrap = (error: unknown): unknown => {
  let current = error;

  while (current instanceof Error && !(current instanceof HttpErrorResponse) && current.cause) {
    current = current.cause;
  }

  return current;
};

const problemOf = (error: unknown): ProblemDetail | null => {
  const raw = unwrap(error);
  return raw instanceof HttpErrorResponse && raw.error && typeof raw.error === 'object'
    ? (raw.error as ProblemDetail)
    : null;
};

export const statusOf = (error: unknown): number | undefined => {
  const raw = unwrap(error);
  return raw instanceof HttpErrorResponse ? raw.status : undefined;
};

export const messageOf = (error: unknown, fallback = DEFAULT_MESSAGE): string => {
  const raw = unwrap(error);

  if (!(raw instanceof HttpErrorResponse)) {
    return fallback;
  }

  const problem = problemOf(raw);

  if (raw.status === 0) {
    return 'Não foi possível conectar ao servidor.';
  }

  if (problem?.erros?.length) {
    return problem.erros.map((item) => item.mensagem).join(' ');
  }

  if (problem?.detail) {
    return problem.detail;
  }

  if (raw.status === 403) {
    return 'Você não tem permissão para esta ação.';
  }

  if (raw.status === 404) {
    return 'Registro não encontrado.';
  }

  return fallback;
};

export const fieldErrorsOf = (error: unknown): FieldError[] => problemOf(error)?.erros ?? [];

export const applyServerErrors = (
  form: FormGroup,
  error: unknown,
  aliases: Record<string, string> = {},
): boolean => {
  let applied = false;

  for (const { campo, mensagem } of fieldErrorsOf(error)) {
    const control: AbstractControl | null = form.get(aliases[campo] ?? campo);

    if (control) {
      control.setErrors({ server: mensagem });
      control.markAsTouched();
      applied = true;
    }
  }

  return applied;
};
