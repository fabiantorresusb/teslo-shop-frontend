


import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user.interface';
import { Gender, Product, ProductsResponse } from '@products/interfaces/product.interface';
import { environment } from 'environments/environment';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';

// ** Importamos el environment de PRODUCCION porque Angular en modo desarrollo lo asume
// ** del environment de DESARROLLO (angular.json)
const baseUrl = environment.baseUrl;

interface Options {
  limit?: number; // campo opcional ?
  offset?: number; // campo opcional ?
  gender?: string; // campo opcional ? | también podría ser una enumeración
}

// ** Creando un objeto vacio del Tipo Product **
const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User
}

@Injectable({ providedIn: 'root' })
export class ProductService {

  // ** Inyectamos el objeto HttpClient | Para hacer peticiones HTTP **
  private http = inject(HttpClient);

  // ** ======================================================== **
  // ** Esto lo trabajamos en la [sección de la app de los Gifs] **
  private productsCache = new Map<string, ProductsResponse>();
  private productCache = new Map<string, Product>(); // Para un solo producto
  // ** ======================================================== **

  getProducts( options: Options ): Observable<ProductsResponse> {

    // ** Aplicando DESESTRUCTURACIÓN **
    // Si el limit no llega como parametro va ser 9 | si el offset no viene va ser 0
    // El gender si no viene por defecto va ser un string vacio
    const { limit = 9, offset = 0, gender = '' } = options;

    // console.log( this.productsCache.entries());

    // ** ========================================== **
    // ** La idea es crearnos un identificador único **
    // ** ========================================== **
    const key = `${ limit }-${ offset}-${ gender}`; // 9-0-''

    // ** ========================================== **
    if ( this.productsCache.has(key) ) {
      // ** ! => En este punto siempre lo vamos a tener **
      return of(this.productsCache.get(key)!);
    }
    // ** ========================================== **


    // ** ProductsResponse => Este es el tipo de respuesta que yo estoy esperando **
    // Podemos usar un Mapper para asegurar el tipo de dato
    return this.http.get<ProductsResponse>(`${baseUrl}/products`, {
      // params: {
      //   limit: limit,
      //   offset: offset,
      //   gender: gender
      // }
      // ** En JavaScript a partir de ECMA Script 6 **
      params: {
        limit,
        offset,
        gender
      }
    })
      .pipe(
        tap( resp => console.log(resp)),
        // tap( console.log ), // Enviando la referencia | funciona igual
        // ** ========================================== **
        tap( (resp) => this.productsCache.set(key, resp))
        // ** ========================================== **
      )
  }

  // ** Método para consultar un producto por IdSlug **
  getProductByIdSlug( idSlug: string ): Observable<Product> {

    if( this.productCache.has(idSlug) ) {
      // ** ! => Indicamos que aquí siempre lo vamos a tener **
      return of(this.productCache.get(idSlug)!);
    }

    return this.http.get<Product>(`${baseUrl}/products/${ idSlug }`)
      .pipe(
        // delay(2000),
        tap( (product) => this.productCache.set(idSlug, product))
      );
    // ** Todavía no estamos manejando las excepciones | Puede que el producto no se encuentre **
  }

  // ** Método para consultar un producto por Id **
  getProductById( id: string ): Observable<Product> {

    // ** Si el identificador o id es 'new' **
    if( id === 'new') {
      // ** Aca retornarmos nuestro producto vacio **
      return of(emptyProduct);
    }

    if( this.productCache.has(id) ) {
      // ** ! => Indicamos que aquí siempre lo vamos a tener **
      return of(this.productCache.get(id)!);
    }

    return this.http.get<Product>(`${baseUrl}/products/${ id }`)
      .pipe(
        // delay(2000),
        tap( (product) => this.productCache.set(id, product))
      );
  }

  // ** Método para actualizar un Producto **
  // ** El id viene en el producto puede ser que si, puede ser que no **
  updateProduct( id:string, productLike: Partial<Product>, imageFileList?: FileList ): Observable<Product> {

    // console.log({id, productLike});
    // console.log('Actualizando producto');
    // ** La respuesta luce como un Product **
    // ** productLike sería el {body} de la petición **

    // ** Podemos manejar el ENCADENAMIENTO DE OBSERVABLES de rxjs **
    // ** Podemos ejecutar el Observable y cuando ese termine ejecutar el siguiente y así sucesivamente **

    const currentImages = productLike.images ?? [];

    return this.uploadImages( imageFileList ).pipe(
      // ** Aca vamos a transformar estas imageNames en un nuevo Objeto **
      // ** 1. Ese nuevo objeto va tener todas las propiedades del productLike **
      // ** 2. Agregamos a nuestro arreglo de imagenes (currentImages) => imageNames **
      map( imageNames => ({
        ...productLike,
        // Usamos el operador SPREAD ...
        images: [...currentImages, ...imageNames]
      })),
      // ** switchMap() => Me sirve para crear otro Observable X basado en el Observable anterior **
      // ** Es como un encadenamiento de Observables **
      switchMap( (updatedProduct) =>
        this.http.patch<Product>(`${ baseUrl }/products/${ id }`, updatedProduct)
      ),
      tap( (product) => this.updateProductCache( product) )
    );

    /*
    return this.http.patch<Product>(`${ baseUrl }/products/${ id }`, productLike)
    .pipe(
      // *** ACTUALIZANDO MI CACHE DE PRODUCTO ***
      // tap( resp => console.log(resp)),
      tap( (product) => this.updateProductCache( product) )
    );
    */
  }

  // ** Método para crear un Producto **
  // ** productLike => Luce como un producto pero no es un producto **
  createProduct( productLike: Partial<Product>, imageFileList?: FileList ): Observable<Product> {
    // ** Nuestro INTERCEPTOR es quien coloca el "token" en nuestras peticiones o transacciones **

    const currentImages = productLike.images ?? [];

     return this.uploadImages( imageFileList ).pipe(
      // ** Aca vamos a transformar estas imageNames en un nuevo Objeto **
      // ** 1. Ese nuevo objeto va tener todas las propiedades del productLike **
      // ** 2. Agregamos a nuestro arreglo de imagenes (currentImages) => imageNames **
      map( imageNames => ({
        ...productLike,
        // Usamos el operador SPREAD ...
        images: [...currentImages, ...imageNames]
      })),
      // ** switchMap() => Me sirve para crear otro Observable X basado en el Observable anterior **
      // ** Es como un encadenamiento de Observables **
      switchMap( (updatedProduct) =>
        this.http.post<Product>(`${ baseUrl }/products`, updatedProduct)
      ),
      tap( (product) => this.updateProductCache( product) )
    );

    /*
    return this.http.post<Product>(`${ baseUrl}/products`, productLike)
    .pipe(
      // *** ACTUALIZANDO MI CACHE DE PRODUCTO ***
      // tap( resp => console.log(resp)),
      tap( (product) => this.updateProductCache( product) )
    );*/
  }

  // ** Método para actualizar el cache de un Producto cuando cambia su información **
  // Si tenemos un producto por lo general ya tendríamos su ID
  // ** ACA PODRIAMOS ENVIAR UN SEGUNDO PARAMETRO PARA CREACION O ACTUALIZACION **
  // ** O CREAMOS DOS FUNCIONES DE CACHE UNO PARA CREACION Y OTRO PARA ACTUALIZACION **
  // ** updateProductCache | createProductCache | Por ahora lo dejamos así
  updateProductCache( product: Product) {
    const productId = product.id;

    // ** Actualizando nuestro cache de Producto **
    this.productCache.set(productId, product);

    // ** Aca tenemos un arreglo de productos en cache **
    // ** Si alguno de estos productos [products] en su ID es igual al productId que tenemos arriba **
    // ** Significaria que es ese producto el que tengo que actualizar | No me importa la llave [key]
    // const key = `${ limit }-${ offset}-${ gender}`; // 9-0-''

    // ** PODRIAMOS OPTIMIZAR ESTA PARTE YA QUE ESTO SOLO APLICA PARA LA ACTUALIZACION DE PRODUCTO
    // ** CUANDO ES UN NUEVO PRODUCTO NO APLICA
    // ** Actualizando nuestro cache general de productos paginados **
    this.productsCache.forEach( productResponse => {
      productResponse.products = productResponse.products.map( (currentProduct) => {
        return currentProduct.id === productId ? product: currentProduct;
      });
    });

    console.log('El Cache de producto ha sido actualizado...');
  }

  // ** Implementar algo que tome un FileList y lo suba **
  uploadImages( images?: FileList ): Observable<string[]> {
    if( !images ) return of([]); // Retornamos un Obsevable con un arreglo vacio
    // ** Obtenemos un arreglo de Observables **
    const uploadObservables = Array.from( images )
      .map( imageFile => this.uploadImage(imageFile) );

    // await Promise.all([]) // Si fueran promesas podriamos usar algo así
    // ** Como podemos esperar a que todos nuestros Observables terminen | Ya que existen unas imagenes mas pesadas que otras
    // ** Esto hace lo mismo que las Promesas pero para Observables **

    // ** forkJoin => Espera a que todos los Observables emitan de manera exitosa un valor
    // ** Si uno falla lanza toda la excepción **
    return forkJoin(uploadObservables).pipe(
      // ** Aplicando un efecto secundario **
      // Para poderlo ver en consola
      tap( (imageNames) => console.log({imageNames}))
    );
  }

  // ** Método para subir una única imagen en particular **
  // ** Es tradicional que se suba una imagen a la vez en muchos backend | endpoints **
  // Esto depende de como este creado nuestro Backend
  uploadImage( imageFile: File ): Observable<string>  {
    const formData = new FormData(); // Esto es propio de JavaScript
    formData.append('file', imageFile);

    return this.http.post<{fileName:string}>(`${ baseUrl}/files/product`, formData)
      .pipe(
        map( resp => resp.fileName)
      );
  }
}
