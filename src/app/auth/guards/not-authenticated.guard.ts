


import { inject } from '@angular/core';
import { CanMatchFn, Route, Router, UrlSegment } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { firstValueFrom } from 'rxjs';

// ** Esto implementa la función CanMatchFn **
export const NotAuthenticatedGuard: CanMatchFn = async (
  route: Route,
  segments: UrlSegment[]
) => {
  // console.log('NotAuthenticatedGuard');

  // ** Inyectamos nuestro servicio AuthService **
  const authService = inject(AuthService);

  // ** Manejo o redireccion de rutas **
  const router = inject(Router);

  // ** Para saber si estamos autenticados | checking, authenticated, not-authenticated **
  // ** "firstValueFrom" => Nos permite "enviar un Observable" y esperar la respuesta como **
  // ** si esto fuera una "promesa" **
  const isAuthenticated = await firstValueFrom ( authService.checkStatus() );

  if( isAuthenticated ) {
    // ** Si el usuario esta autenticado lo redireccionamos al / HOME **
    router.navigateByUrl('/');
    // ** retornamos false para que la persona no vea la ruta **
    return false;
  }

  // Significaria que el usuario no esta autenticado
  return true;

}
