import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('exibe e remove o aviso depois do tempo', () => {
    const toast = TestBed.inject(ToastService);

    toast.success('Salvo');
    expect(toast.toasts().map((item) => item.message)).toEqual(['Salvo']);

    vi.advanceTimersByTime(4100);
    expect(toast.toasts()).toEqual([]);
  });

  it('mantém o erro por mais tempo que o sucesso', () => {
    const toast = TestBed.inject(ToastService);

    toast.error('Falhou');
    vi.advanceTimersByTime(4100);
    expect(toast.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(3000);
    expect(toast.toasts()).toEqual([]);
  });

  it('não repete mensagens iguais e limita a pilha', () => {
    const toast = TestBed.inject(ToastService);

    toast.warning('Igual');
    toast.warning('Igual');
    expect(toast.toasts()).toHaveLength(1);

    ['a', 'b', 'c', 'd', 'e'].forEach((message) => toast.success(message));
    expect(toast.toasts()).toHaveLength(4);
  });

  it('fecha manualmente', () => {
    const toast = TestBed.inject(ToastService);

    toast.success('Fechar');
    toast.dismiss(toast.toasts()[0].id);
    expect(toast.toasts()).toEqual([]);
  });
});
