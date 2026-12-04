import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { Location } from '@angular/common';
import { RegistroAdmin } from '../../partials/registro-admin/registro-admin';
import { RegistroAlumnos } from '../../partials/registro-alumnos/registro-alumnos';
import { RegistroMaestros } from '../../partials/registro-maestros/registro-maestros';
import { AdministradoresService } from '../../services/administradores-service';
import { AlumnosService } from '../../services/alumnos-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-usuarios-screen',
  imports: [
    ...SHARED_IMPORTS,
    RegistroAdmin,
    RegistroMaestros,
    RegistroAlumnos
  ],
  templateUrl: './registro-usuarios-screen.html',
  styleUrl: './registro-usuarios-screen.scss',
})
export class RegistroUsuariosScreen implements OnInit {

  public authService: AuthService = inject(AuthService);
  private location = inject(Location);
  private activatedRoute = inject(ActivatedRoute);
  private administradoresService = inject(AdministradoresService);
  private alumnosService = inject(AlumnosService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);

  public editar: boolean = false;
  public user: any = {};
  public idUser: number = 0;

  public isAdmin: boolean = false;
  public isAlumno: boolean = false;
  public isMaestro: boolean = false;

  public tipo_user: string = "";
  public tipo: string = "registro-usuarios";
  public rol: string = "";

  constructor() {}

  ngOnInit(): void {
    this.user.tipo_usuario = '';
    // Si la URL trae rol e id (registro-usuarios/:rol/:id) entramos en modo edición
    const rol = this.activatedRoute.snapshot.params['rol'];
    const id = this.activatedRoute.snapshot.params['id'];
    if (rol !== undefined && id !== undefined) {
      this.rol = rol;
      this.idUser = Number(id);
      this.editar = true;
      this.obtenerUsuarioPorId();
    }
  }

  // Trae los datos del usuario a editar según su rol
  public obtenerUsuarioPorId(): void {
    if (this.rol === 'administrador') {
      this.administradoresService.obtenerAdminPorId(this.idUser).subscribe({
        next: (response) => {
          this.user = this.aplanarUsuario(response);
          this.activarFormulario();
        },
        error: () => this.notificationService.error('No se pudieron cargar los datos del administrador'),
      });
    } else if (this.rol === 'alumno') {
      this.alumnosService.obtenerAlumnoPorId(this.idUser).subscribe({
        next: (response) => {
          this.user = this.aplanarUsuario(response);
          this.activarFormulario();
        },
        error: () => this.notificationService.error('No se pudieron cargar los datos del alumno'),
      });
    } else if (this.rol === 'maestro') {
      this.maestrosService.obtenerMaestroPorID(this.idUser).subscribe({
        next: (response) => {
          this.user = this.aplanarUsuario(response);
          // El select de área trabaja con números, pero el backend lo regresa como texto
          this.user.area_investigacion = Number(response.area_investigacion);
          this.activarFormulario();
        },
        error: () => this.notificationService.error('No se pudieron cargar los datos del maestro'),
      });
    }
  }

  // El backend regresa nombre, apellidos y correo dentro de "user"; el formulario los usa al nivel principal
  private aplanarUsuario(response: any): any {
    return {
      ...response,
      first_name: response.user?.first_name ?? response.first_name,
      last_name: response.user?.last_name ?? response.last_name,
      email: response.user?.email ?? response.email,
    };
  }

  // Marca el radio del rol y muestra el formulario que corresponde
  private activarFormulario(): void {
    this.user.tipo_usuario = this.rol;
    this.tipo_user = this.rol;
    this.isAdmin = this.rol === 'administrador';
    this.isAlumno = this.rol === 'alumno';
    this.isMaestro = this.rol === 'maestro';
  }

  public goBack() {
    this.location.back();
  }

  public radioChange(event: any) {
    if (event.value === "administrador") {
      this.isAdmin = true;
      this.isAlumno = false;
      this.isMaestro = false;
      this.tipo_user = "administrador";
    } else if (event.value === "alumno") {
      this.isAdmin = false;
      this.isAlumno = true;
      this.isMaestro = false;
      this.tipo_user = "alumno";
    } else if (event.value === "maestro") {
      this.isAdmin = false;
      this.isAlumno = false;
      this.isMaestro = true;
      this.tipo_user = "maestro";
    }
  }
}