import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AlumnosService } from '../../services/alumnos-service';
//Importar la interfaz de datos del alumno
import { DatosAlumno } from '../../interfaces/usuarios.interfaces';
import { NotificationService } from '../../services/tools/notification-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-registro-alumnos',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosAlumno = {} as DatosAlumno;

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar el servicio de alumnos para poder registrar y actualizar los datos del alumno
  private alumnosService = inject(AlumnosService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);
  // Inyectar el servicio ActivatedRoute para obtener los parámetros de la URL
  private activatedRoute = inject(ActivatedRoute);

  //Declarar las variables para el formulario de registro
  public alumno: any = {};
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  //Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  //Fecha máxima que permite el calendario (hoy), para que no se pueda elegir una fecha futura
  public fechaMaxima: Date = new Date();

  constructor() { }

  ngOnInit(): void {
    if (this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.editar = true;
      this.idUser = Number(this.activatedRoute.snapshot.params['id']);
      this.alumno = { ...this.datos_user };
      // El calendario necesita un Date, pero el backend manda texto "AAAA-MM-DD"
      this.alumno.fecha_nacimiento = this.aFechaLocal(this.datos_user.fecha_nacimiento);
    } else {
      this.alumno = this.alumnosService.esquemaAlumno();
      this.alumno.rol = this.rol;
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

  public registrar(){
    // Lógica para validar si el usuario alumno trae datos o no en los campos del formulario
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

    console.log('Errores de validación:', this.errors);

    // Si hay errores de validación, no se procede con el registro o actualización
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // Validar que las contraseñas coincidan
    if (this.alumno.password !== this.alumno.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.alumno.password = '';
      this.alumno.confirmar_password = '';
      return;
    }

    //Lógica para registrar o actualizar los datos del alumno
    // La fecha se convierte a texto (AAAA-MM-DD) que es el formato que espera el backend
    const datos = { ...this.alumno, fecha_nacimiento: this.formatearFecha(this.alumno.fecha_nacimiento) };
    console.log('Datos listos para enviar:', datos);

    //Lógica para registrar o actualizar los datos del alumno
    this.alumnosService.registrarAlumno(datos).subscribe(
      (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Alumno registrado correctamente');
        this.regresar();
      }, (error) => {
        console.error('Error al registrar el alumno:', error);
        this.notificationService.error('Error al registrar el alumno');
      }
    )
  }

  public actualizar(): void {
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    if (Object.keys(this.errors).length > 0) {
      return;
    }
    const datos = { ...this.alumno, fecha_nacimiento: this.formatearFecha(this.alumno.fecha_nacimiento) };
    this.alumnosService.actualizarAlumno(datos).subscribe({
      next: () => {
        this.notificationService.success('Alumno actualizado correctamente');
        this.regresar();
      },
      error: () => this.notificationService.error('Error al actualizar el alumno'),
    });
  }

  // Convierte "2004-01-01" en un Date local. Con new Date("2004-01-01") se toma como UTC
  // y el calendario mostraría un día antes
  private aFechaLocal(valor: Date | string): Date {
    if (valor instanceof Date) {
      return valor;
    }
    const [anio, mes, dia] = String(valor).substring(0, 10).split('-').map(Number);
    return new Date(anio, mes - 1, dia);
  }

  // Convierte la fecha del calendario (Date) a texto con formato AAAA-MM-DD
  // Se usan los getters locales (no toISOString) para evitar que la zona horaria cambie el día
  private formatearFecha(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  public soloLetras(event: KeyboardEvent): void {
    // Permite letras (con acentos, ñ y ü) y espacios
    const regex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ ]$/;

    if (!regex.test(event.key)) {
      event.preventDefault();
    }
  }
}
