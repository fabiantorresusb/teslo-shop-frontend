import { Routes } from "@angular/router";
import { StoreFrontLayoutComponent } from './layouts/store-front-layout/store-front-layout.component';
import { HomePageComponent } from "./pages/home-page/home-page.component";
import { GenderPageComponent } from "./pages/gender-page/gender-page.component";
import { ProductPageComponent } from "./pages/product-page/product-page.component";
import { NotFoundPageComponent } from "./pages/not-found-page/not-found-page.component";

export const storeFrontRoutes: Routes = [

  {
    path: '',
    component: StoreFrontLayoutComponent,
    // ** Aca definimos las rutas hijas que acabamos de crear => /pages **
    children: [
      {
        path: '',
        component: HomePageComponent
      },
      {
        path: 'gender/:gender', // Creamos un argumento dinámico :gender | Segmento de ruta dinámico
        component: GenderPageComponent
      },
      {
        path: 'product/:idSlug', // Creamos un argumento dinámico :idSlug | Segmento de ruta dinámico
        component: ProductPageComponent
      },
      {
        // ** Cualquier path o ruta no reconocida | Podría ser cargado de manera perezosa si lo quisieramos **
        path: '**',
        component: NotFoundPageComponent
      }

    ]
  },
  {
    path: '**',
    redirectTo: ''
  }

];

// ** Exportar por defecto nuestras rutas del Store **
export default storeFrontRoutes;
