import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Product } from '@products/interfaces/product.interface';
import { ProductCarouselComponent } from "@products/components/product-carousel/product-carousel.component";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabelComponent } from "@shared/components/form-error-label/form-error-label.component";
import { ProductService } from '@products/services/products.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarouselComponent, ReactiveFormsModule, FormErrorLabelComponent],
  templateUrl: './product-details.component.html',
})

// ** Usando el ciclo de vida de los componentens | OnInit **
export class ProductDetailsComponent implements OnInit {

  // ** Tenemos un parametro de entrada | va ser un Producto | Es Obligatorio **
  product = input.required<Product>();

  // ** Inyectamos nuestro Objeto Router **
  router = inject(Router);
  // ** Inyectamos nuestro Objeto FormBuilder **
  fb = inject(FormBuilder);

  // ** Una propiedad de clase llamada sizes **
  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  // ** Inyectando nuestro servicio ProductService **
  productService = inject(ProductService);

  // ** Indica si el formulario fue Guardado **
  wasSaved = signal(false); // Una señal con el valor false por defecto

  // ** objeto de tipo FileList | puede ser undefined
  imageFileList: FileList | undefined = undefined;

  // ** Señal para el manejo de Imagenes temporales **
  tempImages = signal<string[]>([]); // Por defecto es un arreglo vacio

  // ** Creando una señal computada | Queremos retornar un arreglo con todas las imagenes **
  imagesToCarousel = computed( () => {
    // const currentProductImages = this.product().images;
    // ** Hacemos el SPREAD de las imagenes **
    const currentProductImages = [...this.product().images, ...this.tempImages()]
    return currentProductImages;
  });

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    // ** slug => requiere una expresion regular | no puede tener espacios, caracteres especiales, etc.. **
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]], // No puede tener un precio negativo
    stock: [0, [Validators.required, Validators.min(1)]], // No puede tener un stock negativo y debe ser mayor a cero
    sizes: [['']], // Lo inicializamos como un arreglo vacio de tipo string
    images: [[]], // Lo inicializamos como un arreglo vacio de tipo never
    tags: [''], // valor por defecto es vacio
    // ** Para genero el valor por defecto es men | solo permite los valores men|women|kid|unisex **
    gender: ['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]
  });

  ngOnInit(): void {
    this.setFormValue( this.product() );
  }

  // ** Partial<Product> => Indica que todos los valores pueden ser opcionales **
  setFormValue( formLike: Partial<Product>) {
    // ** as any => has lo que puedas o no me importa mucho ese tipo **
    this.productForm.reset( this.product() as any ); // Funcional
    // ** patchValue(..) funciona como el reset(...) **
    // this.productForm.patchValue(formLike as any); // funcional
    this.productForm.patchValue({
      tags: formLike.tags?.join(',') // Manejandolo como un arreglo
    }); // funcional
  }

  // ** Método para el manejo de las tallas **
  onSizeClicked( size: string ) {
    const currentSizes = this.productForm.value.sizes ?? [];
    if( currentSizes.includes(size)) {
      // vamos a removerla
      currentSizes.splice(currentSizes.indexOf(size), 1 ); // Que lo corte solo 1
    } else {
      // Si no existe debemos agregarlo
      currentSizes.push(size);
    }

    this.productForm.patchValue({ sizes: currentSizes });
  }

  // ** Declaramos nuestro método como asíncrono **
  async onSubmit() {
    const isValid = this.productForm.valid;

    // ** Marcar todos los campos de mi formulario como tocados **
    this.productForm.markAllAsTouched();

    // ** Si el formulario no es válido no lo podemos postear **
    if( !isValid ) return;

    const formValue = this.productForm.value;

    // ** Partial<Product> => Un producto que tienen todas sus properties opcionales **
    const productLike: Partial<Product> = {
      // Hacemos un SPREAD del contenido de nuestro formulario
      ...(formValue as any),
      // Sobreescribe el tags anterior con este contenido
      tags: formValue.tags
        ?.toLocaleLowerCase()
        .split(',')
        .map( tag => tag.trim() ) ?? [] // Para almacenarlo todo en minuscula
    }

    if( this.product().id === 'new' ) {
      // *** Creación de Producto ***
      const product = await firstValueFrom(
        // this.productService.createProduct( productLike )
        this.productService.createProduct( productLike, this.imageFileList )
      );
      this.router.navigate(['/admin/product', product.id ]);
    } else {
      // *** Actualización de Producto | Podríamos envolver el await en un try/catch para atrapar algun error **
      await firstValueFrom(
        this.productService.updateProduct( this.product().id, productLike, this.imageFileList )
      );
    }

    this.wasSaved.set(true);
    setTimeout(() => {
      this.wasSaved.set(false); // A los 3 segundos dejamos la señal de wasSaved en false.
    }, 3000);

  }

  // ** Manejo de Imagenes **
  onFilesChanges( event: Event ) {
    const fileList = ( event.target as HTMLInputElement ).files;
    // console.log( fileList );
    this.imageFileList = fileList ?? undefined;

    // ** Obtenemos un Arreglo de fileList | Si fileList no tiene nada devolvemos un arreglo vacio **
    // ** Transformamos nuestra información de salida con el .map(...) **
    // ** Esto nos va generar unos URLs que podemos usar inmediatamente en ni navegador web **
    const imageUrls = Array.from( fileList ?? [] )
      .map( file => URL.createObjectURL(file));

    // console.log({ imageUrls });
    this.tempImages.set( imageUrls );

  }

}
