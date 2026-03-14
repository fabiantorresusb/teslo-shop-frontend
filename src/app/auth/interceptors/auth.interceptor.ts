import { HttpHandlerFn, HttpRequest } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "@auth/services/auth.service";



export function authInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) {
  // ** Inyectamos nuestro servicio AuthService y lo usamos para traer el token actual **
  const token = inject(AuthService).token(); // token es una señal

  // console.log({ token });

  // ** Clonar el request para agregar información de cabecera **
  const newReq = req.clone({
    // headers: req.headers.append('X-Authentication-Token', authToken),
    headers: req.headers.append('Authorization', `Bearer ${ token }`),
  });
  return next(newReq);
}
