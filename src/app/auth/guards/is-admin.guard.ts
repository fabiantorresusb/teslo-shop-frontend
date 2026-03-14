

import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

export const IsAdminGuard: CanMatchFn = async (
  route: Route,
  segments: UrlSegment[]
) => {

  // ** Inyectamos nuestro servicio AuthService **
  const authService = inject(AuthService);

  // ** Para saber si el usuario esta 'authenticated' o 'not-authenticated' **
  // No se queda en el estado 'checking'
  await firstValueFrom( authService.checkStatus() );

  return authService.isAdmin();

}
