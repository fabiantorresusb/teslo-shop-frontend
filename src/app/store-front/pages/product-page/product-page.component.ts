import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '@products/services/products.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductCarouselComponent } from "@products/components/product-carousel/product-carousel.component";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarouselComponent],
  templateUrl: './product-page.component.html',
})
export class ProductPageComponent {

  // ** Injectamos el objeto ActivatedRoute **
  activatedRoute = inject(ActivatedRoute);

  // ** Inyectamos nuestro Servicio | ProductService **
  productService = inject(ProductService);

  // ** No es una señal | tambien se podría manejar con una señal **
  productIdSlug: string = this.activatedRoute.snapshot.params['idSlug'];

  // rxResource

  productResource = rxResource({
    params: () => ({ idSlug: this.productIdSlug }),
    // Funcional
    // stream: ({ params }) => {
    //   return this.productService.getProductByIdSlug( params.idSlug );
    // }
    // Funcional
    stream: ({ params }) => this.productService.getProductByIdSlug( params.idSlug )

  });

}
