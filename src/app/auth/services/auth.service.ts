import { HttpClient, HttpHeaders } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from 'environments/environment';
import { catchError, map, Observable, of, tap } from 'rxjs';

import { AuthResponse } from '@auth/interfaces/auth-response.interface';
import { User } from '@auth/interfaces/user.interface';
import { rxResource } from '@angular/core/rxjs-interop';


// ** Posibles estados de autenticación **
type AuthStatus = 'checking' | 'authenticated' | 'not-authenticated';

// ** Ruta base del Url **
const baseUrl = environment.baseUrl;

@Injectable({providedIn: 'root'})
export class AuthService {

  // ** Las señales me interesa que sean [private] porque nadie las va poder manipular desde
  // ** el mundo exterior. Solo se puede manipular dentro del AuthService **

  // ** Cuando la persona recargue el Navegador Web | Yo no se si esta autenticado o no ? **
  // ** Esto es un proceso ASÍNCRONO que no es instantaneo **
  private _authStatus = signal<AuthStatus>('checking'); // Valor por defecto 'checking'

  // ** Cuando este servicio se inicialice el User va ser nulo porque no tengo ese usuario **
  // Es algo temporal o que esta en memoria
  private _user = signal<User | null>(null);

  // ** Token de Autenticación | Puede ser una cadena o nulo **
  private _token = signal<string | null>( localStorage.getItem('token') );


  // ** Inyectando mi objeto HttpClient para hacer peticiones HTTP **
  private http = inject(HttpClient);

  // ** Tan pronto este servicio (AuthService) se monte dispara este recurso | Verifica si el usuario esta autenticado **
  checkStatusResource = rxResource({
    stream: () => this.checkStatus()
  });

  // ** Manejando una señal computada | Al ser un computed signal es de solo lectura [Only Read] **
  // ** Esto me ayuda a que la gente pueda usar el authStatus desde el mundo exterior sin que lo
  // ** pueda manipular **
  authStatus = computed<AuthStatus>( () => {
    if( this._authStatus() === 'checking') {
      return 'checking';
    }
    if( this._user()) {
      return 'authenticated';
    }
    return 'not-authenticated';
  });

  // Estos son basicamente GETTERS (computed) | Técnicas que se usan para proteger la información **

  // ** Señal computada para traer el usuario **
  user = computed<User | null>( () => this._user() );

  // ** Señal computada para traer el token del usuario **
  token = computed( () => this._token());

  // ** Si incluye el rol 'admin' (Administrativo) retorna true caso contrario retorna false **
  isAdmin = computed( () => this._user()?.roles.includes('admin') ?? false );


  // ** En el login también podriamos recibir un objeto | como nosotros lo deseemos **
  // 1. Si todo sale bien quiero retorna un Observable que emite un valor boolean
  // 1.1 [true] indicaria que esta autenticado.
  // 1.1 [false] indicaria que no se pudo autenticar correctamente.

  login( email:string, password:string ): Observable<boolean> {
    return this.http.post<AuthResponse>(`${ baseUrl}/auth/login`, {
      // email: email,
      // password: password
      email,
      password
    }).pipe(
      // Método de rxjs para disparar efectos secundarios
      map( resp => this.handleAuthSuccess( resp ) ),
      // ** Si existe un error o exception | Quiero emitir un valor [false] **
      catchError( (error: any) => this.handleAuthError(error) )
    )
  }

  // ** Verifica si un usuario esta autenticado **
  checkStatus(): Observable<boolean> {

    const token = localStorage.getItem('token');
    // ** Si no tenemos un token en el localStorage retornamos false | El usuario no esta autenticado **
    if( !token ) {
      // ** Cerramos la sesión del usuario **
      this.logout();
      return of(false);
    }

    // *** 1 Forma valida de hacerlo **
    // return this.http.get<AuthResponse>(`${ baseUrl }/auth/check-status`, {
    //   headers: {
    //     Authorization: `Bearer ${ token }`
    //   }
    // })


    // *** 2 Forma valida de hacerlo **
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });



    // ** 1. En varios lugares estamos disparando esta petición del checkStatus() **
    // ** 2. Esta petición la vamos a disparar cuando estamos verificando el status de nuestro usuario **
    // ** 3. También cuando estamos verificando el rol del usuario **
    // ** Nota: Esto podría ser un poco ruidoso | Vamos a estar haciendo varias peticiones duplicadas **
    // ** En este punto podríamos implementar un cache similar al de productos **
    // private productsCache = new Map<string, ProductsResponse>() | products.service.ts
    // ** Aquí podriamos implementar ese mismo cache | Solo que aca preguntamos cuando fue la
    // ** última vez que eso se respondio, cuando ya tuvimos una respuesta y el usuario sigue
    // ** estando activo entonces podemos devolver este objeto AuthResponse para saber si
    // ** estamos autenticados **

    // Los headers se colocan con un Interceptor por eso esta en comentario

    return this.http.get<AuthResponse>(`${ baseUrl }/auth/check-status`, /* { headers } */)
    .pipe(
      // Método de rxjs para disparar efectos secundarios
      map( resp => this.handleAuthSuccess( resp ) ),
      // ** Si existe un error o exception | Quiero emitir un valor [false] **
      catchError( (error: any) => this.handleAuthError(error) )
    );

  }

  // ** Método para cerrar la sesión del usuario **
  logout() {
    this._user.set( null );
    this._token.set( null );
    this._authStatus.set('not-authenticated');
    // ** clear() => limpia todo el localStorage **
    // localStorage.clear()
    localStorage.removeItem('token');
  }

  // ** Método privado para la autenticación exitosa | aplicando desestructuracion de objetos **
  private handleAuthSuccess( {user, token}: AuthResponse ) {
    // Si todo sale bien en la respues | Status 200 ok
    this._user.set( user );
    this._authStatus.set('authenticated');
    this._token.set( token );
    // Guardamos el token en el localStorage
    localStorage.setItem('token', token);
    // ** Indicamos que todo salio bien **
    return true;
  }

  // ** Método privado para el manejo del error en la Autenticación **
  private handleAuthError( error: any ) {
    this.logout();
    return of(false);
  }

}
