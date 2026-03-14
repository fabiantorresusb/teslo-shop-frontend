import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

import { ProductService } from '@products/services/products.service';
import { ProductCardComponent } from "@products/components/product-card/product-card.component";
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
  selector: 'app-gender-page',
  imports: [ProductCardComponent, PaginationComponent],
  templateUrl: './gender-page.component.html',
})
export class GenderPageComponent {

  // ** Inyectamos nuestro ActivatedRoute **
  route = inject(ActivatedRoute);
  // ** Inyectamos nuestro Servicio de Productos **
  productsService = inject(ProductService);
  // ** Inyectamos nuestro Servicio de Paginación
  paginationService = inject(PaginationService);

  gender = toSignal(
    this.route.params.pipe(
      // mapa para transformar información
      map( ({ gender }) => gender)
    )
  );

  // ** Para realizar la PETICION HTTP | tan pronto ingrese o se cargue el componente **
  productsResource = rxResource({
    params: () => ({
      gender: this.gender(),
      page: this.paginationService.currentPage() - 1
    }),
    stream: ( {params} ) => {
      return this.productsService.getProducts({
        // limit: 1,
        // gender: 'men'
        gender: params.gender,
        // ** Lo multiplicamos * 9 por que queremos de 9 en 9 **
        offset: params.page * 9
      });
    }
  })
}
