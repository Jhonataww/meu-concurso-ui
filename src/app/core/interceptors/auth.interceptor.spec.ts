import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApi } from '../services/auth-api';
import { AuthService } from '../services/auth.service';
import { MockAuthApi } from '../services/mock-auth-api';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthApi, useClass: MockAuthApi },
      ],
    });
    await firstValueFrom(
      TestBed.inject(AuthService).login({ username: 'admin', password: 'admin' }),
    );
  });

  it('envia o token e repete a requisição após renovar em um 401', () => {
    const http = TestBed.inject(HttpTestingController);
    const auth = TestBed.inject(AuthService);
    let response: unknown;

    TestBed.inject(HttpClient)
      .get('/api/questoes')
      .subscribe((value) => (response = value));

    const first = http.expectOne('/api/questoes');
    expect(first.request.headers.get('Authorization')).toBe(`Bearer ${auth.accessToken}`);
    first.flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/questoes').flush({ ok: true });

    expect(response).toEqual({ ok: true });
    http.verify();
  });

  it('não envia o token para outros endereços', () => {
    TestBed.inject(HttpClient).get('https://exemplo.com/dados').subscribe();

    const request = TestBed.inject(HttpTestingController).expectOne('https://exemplo.com/dados');

    expect(request.request.headers.has('Authorization')).toBe(false);
  });
});
