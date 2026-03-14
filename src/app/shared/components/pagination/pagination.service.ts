


import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Injectable({providedIn: 'root'})
export class PaginationService {

  // ** Inyectamos nuestro objeto ActivatedRoute | Lo definimos private porque no queremos
  // ** que nadie desde afuera lo vaya a usar **
  private activateRoute = inject(ActivatedRoute);

  // ** toSignal() => Espera un Observable **
  currentPage = toSignal(
    this.activateRoute.queryParamMap.pipe(
      // + convierte a numero el string pero se debe usar el operador ! en conjunto
      map( params => (params.get('page') ? +params.get('page')!: 1)),
      // Si la pagina no es un numero tome 1 por defecto de lo contrario tome su valor de page
      map( page => isNaN(page) ? 1 : page)
    ),
    // ** Valor inicial por defecto **
    {
      initialValue: 1
    }
  )

}
