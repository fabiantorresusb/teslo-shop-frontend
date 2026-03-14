import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductTableComponent } from "@products/components/product-table/product-table.component";
import { ProductService } from '@products/services/products.service';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { PaginationComponent } from "@shared/components/pagination/pagination.component";
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-products-admin-page',
  imports: [ProductTableComponent, PaginationComponent, RouterLink],
  templateUrl: './products-admin-page.component.html',
})
export class ProductsAdminPageComponent {

  // ** Inyectamos nuestro servicio de Productos **
  productsService = inject(ProductService);

  // ** Inyectamos nuestro servicio de Paginación
  paginationService = inject(PaginationService);

  // ** Número de productos por página **
  productsPerPage = signal(10);

  // ** Para realizar la PETICION HTTP | tan pronto ingrese o se cargue el componente **
  productsResource = rxResource({
    // ** Las paginas empiezan desde cero (0) | Por lo tanto restamos 1 a la pagina actual **
    params: () => ({
      page: this.paginationService.currentPage() - 1,
      limit: this.productsPerPage()
    }),
    stream: ({ params }) => {
      return this.productsService.getProducts({
        // limit: 30,
        // gender: 'men'
        // ** Lo multiplicamos * 9 por que queremos de 9 en 9 **
        offset: params.page * 9,
        limit: params.limit
      });
    }
  });

}
