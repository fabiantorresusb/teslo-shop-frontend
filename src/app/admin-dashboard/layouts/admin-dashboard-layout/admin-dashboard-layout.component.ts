import { Component, computed, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';

@Component({
  selector: 'app-admin-dashboard-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard-layout.component.html',
})
export class AdminDashboardLayoutComponent {

  // ** Inyectando nuestro servicio AuthService **
  authService = inject(AuthService);

  // ** Señal computada | Obteniendo la información del usuario **
  user = computed( () => this.authService.user());

}
