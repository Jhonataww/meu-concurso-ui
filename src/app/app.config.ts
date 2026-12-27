import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { feedbackInterceptor } from './core/interceptors/feedback.interceptor';
import { AuthApi } from './core/services/auth-api';
import { HttpAuthApi } from './core/services/http-auth-api';
import { MockAuthApi } from './core/services/mock-auth-api';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    provideRouter(routes, withComponentInputBinding()),
    provideClientHydration(),
    provideHttpClient(withInterceptors([feedbackInterceptor, authInterceptor])),
    { provide: AuthApi, useClass: environment.useMockAuth ? MockAuthApi : HttpAuthApi },
  ],
};
