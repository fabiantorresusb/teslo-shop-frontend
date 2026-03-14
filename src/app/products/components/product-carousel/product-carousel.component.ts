import { AfterViewInit, Component, ElementRef, input, OnChanges, SimpleChanges, viewChild } from '@angular/core';

// Swiper
import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { ProductImagePipe } from '@products/pipes/product-image.pipe';

@Component({
  selector: 'product-carousel',
  imports: [ProductImagePipe],
  templateUrl: './product-carousel.component.html',
  styles: `
    .swiper {
      width: 100%;
      height: 500px;
      /* background-color: red; */
    }
  `
})

// ** OnChanges => Evento cuando un componente cambia **
export class ProductCarouselComponent implements AfterViewInit, OnChanges {

  // ** images es un valor que se alimenta de otro componente padre **
  images = input.required<string[]>();

  // const swiper = new Swiper(...);

  swiperDiv = viewChild.required<ElementRef>('swiperDiv');

  swiper: Swiper | undefined = undefined;

  ngOnChanges(changes: SimpleChanges): void {
    // ** Si es el primer cambio no hacemos nada **
    if( changes['images'].firstChange ) {
      return;
    }

    // ** No es necesario reinicializarlo porque ya ha sido inicializado **
    // this.swiperInit();

    if( !this.swiper ) return;

    // ** Destruimos la instancia creada [true] | Limpiamos los estilos [true] **
    this.swiper.destroy( true, true );

    // ** Quiero usar el querySelector por la clase: .swiper-pagination **
    const paginationElement: HTMLDivElement = this.swiperDiv().nativeElement?.querySelector('.swiper-pagination');

    console.log( paginationElement );

    // ** Lo limpiamos de esta manera **
    paginationElement.innerHTML = '';

    // ** Esperar unas milesimas de segundos para renderizar el componente **
    setTimeout(() => {
      // ** Ahora si lo podemos reiniciar **
      this.swiperInit();
    }, 100);

  }

  ngAfterViewInit(): void {
    this.swiperInit();
  }

  swiperInit() {
    // ** swiperDiv es una señal **
    const element = this.swiperDiv().nativeElement;
    // ** En este punto podríamos lanzar una excepción también | Aunque generaría ruido **
    if (!element) return;
    // console.log({ element });

    // const swiper = new Swiper('.swiper', {
    // ** Mucho mejor tomarlo así | como una referencia local **
    // const swiper = new Swiper(element, {
    this.swiper = new Swiper(element, {
      // Optional parameters
      // direction: 'vertical',
      direction: 'horizontal',
      loop: true,

      // ** Vamos añadir los modulos **
      modules: [
        Navigation,
        Pagination
      ],

      // If we need pagination
      pagination: {
        el: '.swiper-pagination',
      },

      // Navigation arrows
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },

      // And if we need scrollbar
      scrollbar: {
        el: '.swiper-scrollbar',
      },
    });
  }

}
