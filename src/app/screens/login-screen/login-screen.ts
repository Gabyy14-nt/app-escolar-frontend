import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService }  from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';
import { response } from 'express';
import { error } from 'console';

@Component({
  selector: 'app-login-screen',
  standalone: true,
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './login-screen.html',
  styleUrl: './login-screen.scss',
})
export class LoginScreen implements OnInit {
  // Definición de variable globales que se utilizaran en el componente
  public username: string = '';
  public password: string = '';
  public load: boolean = false;
  public errors: any = {};

  //Tipo de campo para la contraseña
  public typeInput: 'password' | 'text' = 'password';

  //Definir el router para la navegación entre pantallas
  private router: Router = inject(Router);

  //Inyectar componentes o servicios
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  constructor() {}

  ngOnInit(): void {}

  public login() {
    // Validar los campos de usuario y contraseña
    this.errors = {};

    this.errors = this.authService.validarLogin(this.username, this.password);

    // Verificamos si errors esta vacio si es asi enviamos la solicitud al servidor
    if(Object.keys(this.errors).length > 0){
      return;
    }

    // En caso de que no haya errores se procede a enviar la solicitud al servidor
    this.load = true;

    // Llamar al servicio de Login que debe estar en auth

    this.authService.login(this.username, this.password).subscribe(
      (response) => {
        // Si la respuesta es exitosa se guardan los datos del usari en cookies
        this.authService.saveUserData(response);
        this.router.navigate(['/home']);

        this.load = false
      }, (error) => {
        this.load = false;
        this.notificationService.error("Error en el login: " + error.message);
        this.errors.general = "Credenciales inválidas. Por favor, inténtalo de nuevo.";
      }
    );
  }

  showPassword(): void {
    this.typeInput = this.typeInput === 'password' ? 'text' : 'password';
  }
  public registrar() {
    this.router.navigate(['/registro-usuarios']);
  }
  public olvideContrasena() {}
}
