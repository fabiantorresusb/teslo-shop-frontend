import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { loggingInterceptor } from '@shared/interceptors/logging.interceptor';
import { authInterceptor } from '@auth/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // provideRouter(routes),
    // ** withHashLocation() => Añade el hash # en el URL y me va permitir
    // ** recargarlo y desplegar todo en un solo lugar
    provideRouter(routes, withHashLocation()),
    provideHttpClient(
      withFetch(),
      // ** Manejando Interceptores **
      withInterceptors(
        [
          // loggingInterceptor, // interceptor de pruebas
          // ** Interceptor para el manejo de Autenticación de Usuario **
          authInterceptor
        ]
      )
    ),
  ]
};
