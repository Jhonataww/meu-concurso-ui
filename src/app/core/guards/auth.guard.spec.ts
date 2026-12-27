import { HttpBackend, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom, of } from 'rxjs';
import { appConfig } from '../../app.config';
import { AuthApi } from '../services/auth-api';
import { AuthService } from '../services/auth.service';
import { MockAuthApi } from '../services/mock-auth-api';

const PROTECTED = [
  '/',
  '/questoes',
  '/questoes/resultados',
  '/questoes/1',
  '/estatisticas',
  '/material-extra',
  '/turmas',
  '/provas',
  '/provas/novo',
  '/simulados',
  '/simulados/1',
  '/tentativas/1',
  '/correcoes',
  '/usuarios',
  '/perfil',
  '/questoes/nova',
  '/plano',
  '/notificacoes',
  '/rota-inexistente',
];

describe('proteção de rotas', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthApi, useClass: MockAuthApi },
        {
          provide: HttpBackend,
          useValue: {
            handle: () =>
              of(
                new HttpResponse({
                  body: { conteudo: [], pagina: 0, tamanho: 0, totalElementos: 0, totalPaginas: 0 },
                }),
              ),
          },
        },
      ],
    });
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

  it.each(['/esqueci-senha', '/redefinir-senha'])(
    'permite %s sem sessão e redireciona com sessão',
    async (url) => {
      const harness = await RouterTestingHarness.create(url);
      expect(TestBed.inject(Router).url.startsWith(url)).toBe(true);

      await firstValueFrom(
        TestBed.inject(AuthService).login({ username: 'admin', password: 'admin' }),
      );
      await harness.navigateByUrl('/perfil');
      await harness.navigateByUrl(url);
      expect(TestBed.inject(Router).url).toBe('/');
    },
  );

  it('expõe os perfis do usuário autenticado', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login({ username: 'admin', password: 'admin' }));

    expect(auth.isAdmin()).toBe(true);
    expect(auth.isStaff()).toBe(true);
    expect(auth.hasAnyRole(['ALUNO'])).toBe(false);
    expect(auth.hasAnyRole(['ADMIN'])).toBe(true);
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
