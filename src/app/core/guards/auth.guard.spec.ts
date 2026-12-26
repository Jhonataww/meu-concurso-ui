import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { appConfig } from '../../app.config';
import { AuthService } from '../services/auth.service';

const PROTECTED = [
  '/',
  '/questoes',
  '/questoes/resultados',
  '/questoes/1',
  '/estatisticas',
  '/material-extra',
  '/turmas',
  '/provas',
  '/plano',
  '/notificacoes',
  '/rota-inexistente',
];

describe('proteção de rotas', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  it.each(PROTECTED)('redireciona %s para o login sem sessão', async (url) => {
    await RouterTestingHarness.create(url);

    expect(TestBed.inject(Router).url.startsWith('/login')).toBe(true);
  });

  it('libera a rota após o login e bloqueia após o logout', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login({ username: 'admin', password: 'admin' }));
    const harness = await RouterTestingHarness.create('/estatisticas');

    expect(TestBed.inject(Router).url).toBe('/estatisticas');

    await harness.navigateByUrl('/login');
    expect(TestBed.inject(Router).url).toBe('/');

    auth.logout();
    await harness.navigateByUrl('/turmas');
    expect(TestBed.inject(Router).url.startsWith('/login')).toBe(true);
  });

  it('recusa credenciais inválidas', async () => {
    const auth = TestBed.inject(AuthService);

    await expect(
      firstValueFrom(auth.login({ username: 'admin', password: 'errada' })),
    ).rejects.toEqual({ status: 401 });
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('renova o token expirado', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login({ username: 'admin', password: 'admin' }));
    const session = JSON.parse(localStorage.getItem('meu-concurso.session')!);
    localStorage.setItem('meu-concurso.session', JSON.stringify({ ...session, expiresAt: 0 }));

    await expect(firstValueFrom(auth.ensureSession())).resolves.toBe(true);
    expect(JSON.parse(localStorage.getItem('meu-concurso.session')!).expiresAt).toBeGreaterThan(
      Date.now(),
    );
  });
});
