import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {

  // ** El currentPage (Página actual) va estar dado por el mundo exterior **
  currentPage = input<number>(1); // Opcional por defecto la página actual va ser 1

  // ** Página activa **
  // activePage = signal(this.currentPage());
  // ** Angular recomienda que cuando tenemos una señal que se inicializa con algo que
  // ** puede cambiar desde el input (mundo exterior)
  // ** se recomienda usar el linkedSignal | Nos permite inicializar una señal pero ya la podemos
  // ** trabajar con una señal comun y corriente una vez inicializado su valor.
  // Para este caso es conveniente
  activePage = linkedSignal(this.currentPage);

  // ** Total | Número de páginas **
  pages = input(0); // El número de páginas por defecto es 0. Si no tengo páginas no voy a mostrar ningún botón

  // ** Señal computada | **
  getPagesList = computed( () => {
    // Array es propio de JavaScript | Creamos un arreglo basado en el número de paginas
    // Podemos enviar el callback para inicializar los valores | El valor no me interesa (_) enviamos el indice + 1
    return Array.from( {length: this.pages()}, (_, i) => i + 1);
  });

}
