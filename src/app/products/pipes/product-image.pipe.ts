



import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'environments/environment';

const baseUrl = environment.baseUrl;

@Pipe({
  name: 'productImage' // selector name
})

export class ProductImagePipe implements PipeTransform {
  transform( value: null | string | string[]): string {

     console.log({ value });

    if( value === null ) {
      return './assets/images/no-image.jpg';
    }

    if( typeof value === 'string' && value.startsWith('blob:') ) {
      return value;
    }

    if( typeof value === 'string' ) {
      return `${ baseUrl}/files/product/${ value }`;
    }
    // ** Tomar la primera posición del arreglo **
    const image = value.at(0); // Funcional
    // const image = value[0]; // Funcional
    if ( !image ) {
      return './assets/images/no-image.jpg';
    }
    return `${ baseUrl}/files/product/${ image }`;
  }
}
