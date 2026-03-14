import { Routes } from '@angular/router';
import { NotAuthenticatedGuard } from '@auth/guards/not-authenticated.guard';

export const routes: Routes = [

  {
    // ** Authentication
    path: 'auth',
    // ** LazyLoad | Carga Perezosa **
    loadChildren: () => import('./auth/auth.routes'),
    // ** canLoad => Evitar que la persona cargue el modulo | aunque canLoad esta marcado como obsoleto **
    // ** Se recomienda en cambio de canLoad[] usar canMatch[] **
    // canLoad: [],
    canMatch: [
      NotAuthenticatedGuard,
      // () => {
      //   // ** Tambien podríamos hace uso de inject() en este punto **
      //   console.log('Hola Mundo');
      //   // ** Si cualquier "GUARD" regresa o retorna "false" entonces "la ruta no se va a mostrar" **
      //   return true;
      // }
    ]
  },
  // ** Rutas para el Panel Administrativo **
  {
    path: 'admin',
    loadChildren: () => import('./admin-dashboard/admin-dashboard.routes')
  },
  {
    // ** Home **
    path:'',
    // ** LazyLoad | Carga Perezosa **
    loadChildren: () => import('./store-front/store-front.routes')
  }
];
