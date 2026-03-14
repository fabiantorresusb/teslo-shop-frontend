
import { Component, inject } from '@angular/core';
import { ProductCardComponent } from '@products/components/product-card/product-card.component';
import { rxResource } from '@angular/core/rxjs-interop';

import { ProductService } from '@products/services/products.service';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './home-page.component.html',
})
export class HomePageComponent {

  // ** Inyectamos nuestro servicio de Productos **
  productsService = inject(ProductService);
  // ** Inyectamos nuestro servicio de Paginación
  paginationService = inject(PaginationService);


  // ** Inyectamos nuestro objeto ActivatedRoute **
  // activateRoute = inject(ActivatedRoute);

  // // ** toSignal() => Espera un Observable **
  // currentPage = toSignal(
  //   this.activateRoute.queryParamMap.pipe(
  //     // + convierte a numero el string pero se debe usar el operador ! en conjunto
  //     map( params => (params.get('page') ? +params.get('page')!: 1)),
  //     // Si la pagina no es un numero tome 1 por defecto de lo contrario tome su valor de page
  //     map( page => isNaN(page) ? 1 : page)
  //   ),
  //   // ** Valor inicial por defecto **
  //   {
  //     initialValue: 1
  //   }
  // )

  // ** Para realizar la PETICION HTTP | tan pronto ingrese o se cargue el componente **
  productsResource = rxResource({
    // ** Las paginas empiezan desde cero (0) | Por lo tanto restamos 1 a la pagina actual **
    params: () => ({ page: this.paginationService.currentPage() - 1 }),
    stream: ( {params} ) => {
      return this.productsService.getProducts({
        // limit: 1,
        // gender: 'men'
        // ** Lo multiplicamos * 9 por que queremos de 9 en 9 **
        offset: params.page * 9
      });
    }
  })

}
