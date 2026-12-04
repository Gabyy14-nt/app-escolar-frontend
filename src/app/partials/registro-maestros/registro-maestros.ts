import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { MaestrosService } from '../../services/maestros-service';
//Importar la interfaz de datos del maestro
import { DatosMaestro } from '../../interfaces/usuarios.interfaces';
import { NotificationService } from '../../services/tools/notification-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-registro-maestros',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {
  @Input() rol: string = '';
  @Input() datos_user: DatosMaestro = {} as DatosMaestro;

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar el servicio de maestros para poder registrar y actualizar los datos del maestro
  private maestrosService = inject(MaestrosService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);
  // Inyectar el servicio ActivatedRoute para obtener los parámetros de la URL
  private activatedRoute = inject(ActivatedRoute);

  //Declarar las variables para el formulario de registro
  public maestro: any = {};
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

  //Lista de materias que se muestran como checkbox
  public materias: any[] = [
    { value: '1', nombre: 'Aplicaciones Web' },
    { value: '2', nombre: 'Programación 1' },
    { value: '3', nombre: 'Bases de datos' },
    { value: '4', nombre: 'Tecnologías Web' },
    { value: '5', nombre: 'Minería de datos' },
    { value: '6', nombre: 'Desarrollo móvil' },
    { value: '7', nombre: 'Estructuras de datos' },
    { value: '8', nombre: 'Administración de redes' },
    { value: '9', nombre: 'Ingeniería de software' },
    { value: '10', nombre: 'Administración de S.O.' },
  ];

  //Lista de áreas de investigación para la lista desplegable
  //El value es el número que se guarda en el JSON, el nombre es el que se muestra
  public areasInvestigacion: any[] = [
    { value: 1, nombre: 'Inteligencia artificial' },
    { value: 2, nombre: 'Desarrollo web' },
    { value: 3, nombre: 'Ciencia de datos' },
    { value: 4, nombre: 'Bases de datos' },
    { value: 5, nombre: 'Ciberseguridad' },
    { value: 6, nombre: 'Redes y comunicaciones' },
    { value: 7, nombre: 'Ingeniería de software' },
    { value: 8, nombre: 'Computación en la nube' },
  ];

  constructor() { }

  ngOnInit(): void {
    if (this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.editar = true;
      this.idUser = Number(this.activatedRoute.snapshot.params['id']);
      this.maestro = { ...this.datos_user };
      this.maestro.fecha_nacimiento = this.aFechaLocal(this.datos_user.fecha_nacimiento);
      // Copia del arreglo para marcar los checkbox de las materias que ya tenía
      this.maestro.materias_array = [...(this.datos_user.materias_array ?? [])];
    } else {
      this.maestro = this.maestrosService.esquemaMaestro();
      this.maestro.rol = this.rol;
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
    // Lógica para validar si el usuario maestro trae datos o no en los campos del formulario
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);

    console.log('Errores de validación:', this.errors);

    // Si hay errores de validación, no se procede con el registro o actualización
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    // Validar que las contraseñas coincidan
    if (this.maestro.password !== this.maestro.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      this.maestro.password = '';
      this.maestro.confirmar_password = '';
      return;
    }

    // La fecha se convierte a texto (AAAA-MM-DD) que es el formato que espera el backend
    const datos = { ...this.maestro, fecha_nacimiento: this.formatearFecha(this.maestro.fecha_nacimiento) };
    console.log('Datos listos para enviar:', datos);
    
    //Lógica para registrar o actualizar los datos del maestro
    this.maestrosService.registrarMaestro(datos).subscribe(
      (response) => {
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Maestro registrado correctamente');
        this.regresar();
      }, (error) => {
        console.error('Error al registrar el maestro:', error);
        this.notificationService.error('Error al registrar el maestro');
      }
    )
  }

  public actualizar(): void {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);
    if (Object.keys(this.errors).length > 0) {
      return;
    }
    const datos = { ...this.maestro, fecha_nacimiento: this.formatearFecha(this.maestro.fecha_nacimiento) };
    this.maestrosService.actualizarMaestro(datos).subscribe({
      next: () => {
        this.notificationService.success('Maestro actualizado correctamente');
        this.regresar();
      },
      error: () => this.notificationService.error('Error al actualizar el maestro'),
    });
  }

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

  // Se ejecuta cada vez que se marca o desmarca un checkbox de materias
  public checkboxChange(event: any) {
    if (event.checked) {
      // Si se marcó, se agrega la materia al arreglo
      this.maestro.materias_array.push(event.source.value);
    } else {
      // Si se desmarcó, se busca en el arreglo y se elimina
      this.maestro.materias_array.forEach((materia: string, i: number) => {
        if (materia == event.source.value) {
          this.maestro.materias_array.splice(i, 1);
        }
      });
    }
    console.log('Array materias:', this.maestro.materias_array);
  }

  // Revisa si una materia ya está seleccionada para mostrar el checkbox marcado
  public revisarSeleccion(nombre: string) {
    if (this.maestro.materias_array) {
      const busqueda = this.maestro.materias_array.find((element: string) => element == nombre);
      return busqueda != undefined;
    } else {
      return false;
    }
  }

  public soloLetras(event: KeyboardEvent): void {
    // Permite letras (con acentos, ñ y ü) y espacios
    const regex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ ]$/;

    if (!regex.test(event.key)) {
      event.preventDefault();
    }
  }

}
