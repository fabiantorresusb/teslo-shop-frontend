import {
  HttpEvent,
  HttpEventType,
  HttpHandlerFn,
  HttpRequest
} from "@angular/common/http";
import { Observable, tap } from "rxjs";



export function loggingInterceptor(
  // ** <unknown> => Es algo generico lo que queremos crear **
  req: HttpRequest<unknown>,
  // ** next => para que siga ejecutando el procedimiento que nosotros queremos **
  // ** Si no mandamos a llamar el next seria como un Middleware que evitaria que la petición **
  // ** siga o fluya y la cortamos ahí **
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
  return next(req).pipe(
    tap( event => {
      // if (event.type === HttpEventType.Response) {
        // console.log(req.url, 'returned a response with status', event.status);
        console.log(req.url, 'returned a response with status', event);
      // }
    })
  );
}
