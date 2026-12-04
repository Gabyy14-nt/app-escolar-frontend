import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnoApi } from '../../interfaces/usuarios.interfaces';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { MatSort, Sort } from '@angular/material/sort';import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';


@Component({
  selector: 'app-alumnos-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit {
  private authService = inject(AuthService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'editar',
    'eliminar',
  ];

  public dataSource = new MatTableDataSource<AlumnoApi>([]);

  // La tabla está dentro de un @if, por eso el paginador se asigna cuando aparece en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }
  private _liveAnnouncer = inject(LiveAnnouncer);

  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.configurarTabla();
    this.obtenerAlumnos();
  }

  private configurarTabla(): void {
    // Los nombres están dentro de element.user, por eso se indica cómo ordenar cada columna
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'matricula': {
          const numero = Number(item.matricula);
          return isNaN(numero) ? item.matricula : numero;
        }
        case 'nombre':
          return item.user.first_name.toLowerCase();
        case 'apellidos':
          return item.user.last_name.toLowerCase();
        case 'email':
          return item.user.email.toLowerCase();
        default:
          return (item as any)[property];
      }
    };

    // El filtro por defecto no busca dentro de objetos anidados, se define qué campos recorre
    this.dataSource.filterPredicate = (item, filtro) => {
      const texto = [item.matricula, item.user.first_name, item.user.last_name, item.user.email]
        .join(' ')
        .toLowerCase();
      return texto.includes(filtro);
    };
  }

  // Código del ejemplo oficial de filtrado
  public applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Código del ejemplo oficial de ordenamiento
  public announceSortChange(sortState: Sort): void {
    if (sortState.direction) {
      this._liveAnnouncer.announce(`Ordenado ${sortState.direction}`);
    } else {
      this._liveAnnouncer.announce('Ordenamiento eliminado');
    }
  }

  public obtenerAlumnos(): void {
    this.cargando = true;
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      },
    });
  }

  // idAlumno identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idAlumno: number, idUsuario: number): void {
    if (this.rol !== 'administrador') {
      this.notificationService.error('Solo el administrador puede editar alumnos');
      return;
    }
    this.router.navigate(['registro-usuarios', 'alumno', idAlumno]);
  }

  public delete(idAlumno: number, idUsuario: number): void {
    if (this.rol !== 'administrador') {
      this.notificationService.error('Solo el administrador puede eliminar alumnos');
      return;
    }
    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { id: idAlumno, rol: 'alumno' },
      height: '288px',
      width: '328px',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result?.isDelete) {
        this.obtenerAlumnos();
      }
    });
  }
}
