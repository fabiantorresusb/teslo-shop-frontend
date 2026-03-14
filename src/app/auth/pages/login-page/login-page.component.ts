import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from "@angular/router";
import { AuthService } from '@auth/services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
})
export class LoginPageComponent {

  // ** Manejando Formularios Reactivos **
  fb = inject(FormBuilder);

  // ** Señal para indicar si existen errores **
  hasError = signal<boolean>(false);

  // ** Para indicar que estoy posteando | enviando info de mi formulario **
  isPosting = signal<boolean>(false);

  // ** Ocupamos usar Router | Para poder sacar al usuario de esta página **
  router = inject(Router);

  // ** Inyectando nuestro servicio AuthService **
  authService = inject(AuthService);

  // ** Manejo de mi Formulario de Login **
  loginForm = this.fb.group({
    // Validators.email => Esta validación no es muy buena | Podemos usar la de REGEX de secciones anteriores **
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    // ** Si el formulario es inválido | Tiene errores de validación **
    if( this.loginForm.invalid) {
      this.hasError.set(true); // actualizamos la señal de errores
      setTimeout(() => {
        this.hasError.set(false); // despues de 2 segundos dejamos la señal en su valor original
      }, 2000);
      return;
    }
    // ** Podemos aplicar desestructuración de objetos **
    // Podemos tomar el email y el password | Si no vienen serian campos en blanco o vacios
    const { email = '', password = ''} = this.loginForm.value;

    // ** Si la información del formulario es correcta | La mostramos **
    // console.log( this.loginForm.value);
    // console.log({ email, password });

    // ** email!, password! => Indicamos que siempre vamos a tener un valor ahí **
    this.authService.login( email!, password!)
      .subscribe( (isAuthenticated) => {
        if( isAuthenticated ) {
          // ** Si el usuario esta autenticado | Nosotros tenemos que redireccionar esta persona **
          // ** y sacarla de esta pantalla de /auth/login **
          // this.router.navigate(); // Se podría usar tambien
          // ** Redireccionamos el usuario al /home de nuestra aplicación **
          this.router.navigateByUrl('/');
          return;
        }

        // Si el usuario tiene errores y no esta autenticado
        this.hasError.set( true );
        setTimeout(() => {
          this.hasError.set(false); // despues de 2 segundos dejamos la señal en su valor original
        }, 2000);

    });

  }

}

