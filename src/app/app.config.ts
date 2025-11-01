import { ApplicationConfig, ErrorHandler } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideRouterStore } from '@ngrx/router-store';

import { routes } from './app.routes';
import { GlobalErrorHandler } from './core/errors/global-error.handler';
import { loadingInterceptor } from './core/interceptors/loading.interceptor';
import { eventsReducer } from './store/events.reducer';
import { EventsEffects } from './store/events.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([loadingInterceptor])),

    provideStore({ events: eventsReducer }),
    provideEffects([EventsEffects]),
    provideRouterStore(),
    provideStoreDevtools({ maxAge: 25, logOnly: false }),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
  ],
};
