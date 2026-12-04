import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { AdministradoresService } from '../../services/administradores-service';
import { AlumnosService } from '../../services/alumnos-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-eliminar-user-modal',
  imports: [],
  templateUrl: './eliminar-user-modal.html',
  styleUrl: './eliminar-user-modal.scss',
})
export class EliminarUserModal implements OnInit {
  private administradoresService = inject(AdministradoresService);
  private maestrosService = inject(MaestrosService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private dialogRef = inject<MatDialogRef<EliminarUserModal>>(MatDialogRef);
  public data = inject(MAT_DIALOG_DATA);

  public rol: string = '';

  ngOnInit(): void {
    this.rol = this.data.rol;
  }

  public cerrar_modal(): void {
    this.dialogRef.close({ isDelete: false });
  }

  public eliminarUser(): void {
    let peticion: Observable<any>;

    if (this.rol === 'administrador') {
      // El administrador no se borra, solo se desactiva
      peticion = this.administradoresService.desactivarAdmin(this.data.id);
    } else if (this.rol === 'maestro') {
      peticion = this.maestrosService.eliminarMaestro(this.data.id);
    } else if (this.rol === 'alumno') {
      peticion = this.alumnosService.eliminarAlumno(this.data.id);
    } else {
      return;
    }

    peticion.subscribe({
      next: () => {
        this.notificationService.success(`Se eliminó el ${this.rol} exitosamente`);
        this.dialogRef.close({ isDelete: true });
      },
      error: () => {
        this.notificationService.error(`Error al eliminar el ${this.rol}`);
      }
    });
  }
}
