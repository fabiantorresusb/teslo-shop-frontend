import { Component, effect, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '@products/services/products.service';
import { map } from 'rxjs';
import { ProductDetailsComponent } from './product-details/product-details.component';

@Component({
  selector: 'app-product-admin-page',
  imports: [ProductDetailsComponent],
  templateUrl: './product-admin-page.component.html',
})
export class ProductAdminPageComponent {

  // ** Inyectamos nuestro objeto ActivatedRoute **
  activatedRoute = inject(ActivatedRoute);

  // ** Inyectamos nuestro objeto Router **
  router = inject(Router);

  // ** Inyectamos nuestro servicio ProductService **
  productService = inject(ProductService);

  productId = toSignal(
    this.activatedRoute.params.pipe( map(params => params['id']) )
  )

  // ** Para realizar la petición http | tan pronto ingrese o se cargue el componente **
  productResource = rxResource({
    // ** Las paginas empiezan desde cero (0) | Por lo tanto restamos 1 a la pagina actual **
    params: () => ({
      id: this.productId()
    }),
    /* stream: ({ params }) => {
      return this.productService.getProductById( params.id );
    }*/
    stream: ({ params }) => this.productService.getProductById( params.id )
  });

  // ** Manejando un efecto | Cuando tenemos errores | El id del producto no existe **
  redirectEffect = effect( () => {
    if( this.productResource.error() ) {
      this.router.navigate(['/admin/products']);
    }
  });

}
