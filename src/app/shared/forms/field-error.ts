import { AbstractControl } from '@angular/forms';

export const fieldError = (control: AbstractControl | null): string => {
  if (!control || !control.invalid || !(control.touched || control.dirty)) {
    return '';
  }

  const errors = control.errors ?? {};

  if (typeof errors['server'] === 'string') {
    return errors['server'];
  }

  if (errors['required']) {
    return 'Campo obrigatório.';
  }

  if (errors['email']) {
    return 'Informe um e-mail válido.';
  }

  if (errors['minlength']) {
    return `Mínimo de ${errors['minlength'].requiredLength} caracteres.`;
  }

  if (errors['maxlength']) {
    return `Máximo de ${errors['maxlength'].requiredLength} caracteres.`;
  }

  if (errors['min']) {
    return `O valor mínimo é ${errors['min'].min}.`;
  }

  if (errors['max']) {
    return `O valor máximo é ${errors['max'].max}.`;
  }

  if (errors['pattern']) {
    return 'Formato inválido.';
  }

  if (errors['mismatch']) {
    return 'Os valores não conferem.';
  }

  return 'Valor inválido.';
};
