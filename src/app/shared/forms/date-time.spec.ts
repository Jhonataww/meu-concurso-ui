import { fromLocalInput, toLocalInput } from './date-time';

describe('date-time', () => {
  it('converte ida e volta preservando o instante', () => {
    const iso = '2026-03-10T14:30:00.000Z';

    expect(fromLocalInput(toLocalInput(iso))).toBe(iso);
  });

  it('trata valores vazios', () => {
    expect(toLocalInput(null)).toBe('');
    expect(fromLocalInput('')).toBeNull();
  });
});
