import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '../services/toast.service';
import { feedbackInterceptor } from './feedback.interceptor';

describe('feedbackInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let toast: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([feedbackInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    toast = TestBed.inject(ToastService);
  });

  const messages = () => toast.toasts().map((item) => `${item.type}:${item.message}`);

  it('avisa o sucesso de uma gravação', () => {
    http.post('/api/questoes', {}).subscribe();
    backend.expectOne('/api/questoes').flush({});

    expect(messages()).toEqual(['success:Cadastro realizado com sucesso.']);
  });

  it('usa a mensagem da ação', () => {
    http.post('/api/questoes/1/publicar', null).subscribe();
    backend.expectOne('/api/questoes/1/publicar').flush({});

    expect(messages()).toEqual(['success:Publicado com sucesso.']);
  });

  it('não avisa leituras nem o salvamento de respostas', () => {
    http.get('/api/questoes').subscribe();
    backend.expectOne('/api/questoes').flush({});
    http.post('/api/tentativas/1/respostas', {}).subscribe();
    backend.expectOne('/api/tentativas/1/respostas').flush({});

    expect(messages()).toEqual([]);
  });

  it('mostra o detalhe do erro da API', () => {
    http.put('/api/questoes/1', {}).subscribe({ error: () => undefined });
    backend
      .expectOne('/api/questoes/1')
      .flush({ detail: 'Questão já publicada' }, { status: 409, statusText: 'Conflict' });

    expect(messages()).toEqual(['error:Questão já publicada']);
  });

  it('ignora o 401 e os endereços fora da API', () => {
    http.get('/api/questoes').subscribe({ error: () => undefined });
    backend.expectOne('/api/questoes').flush(null, { status: 401, statusText: 'Unauthorized' });
    http.post('https://exemplo.com/x', {}).subscribe();
    backend.expectOne('https://exemplo.com/x').flush({});

    expect(messages()).toEqual([]);
  });
});
