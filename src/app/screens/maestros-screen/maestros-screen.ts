import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { MatSort, Sort } from '@angular/material/sort';import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';


@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id_trabajador',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar',
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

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
    this.obtenerMaestros();
  }

  private configurarTabla(): void {
    // Los nombres están dentro de element.user, por eso se indica cómo ordenar cada columna
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'id_trabajador': {
          // Se ordena como número, pero el dato sigue siendo string
          const numero = Number(item.id_trabajador);
          return isNaN(numero) ? item.id_trabajador : numero;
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
      const texto = [item.id_trabajador, item.user.first_name, item.user.last_name, item.user.email]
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

  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de maestros');
      },
    });
  }

  // idMaestro identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idMaestro: number, idUsuario: number): void {
    if (this.rol !== 'administrador') {
      this.notificationService.error('Solo el administrador puede editar maestros');
      return;
    }
    this.router.navigate(['registro-usuarios', 'maestro', idMaestro]);
  }

  public delete(idMaestro: number, idUsuario: number): void {
    if (this.rol !== 'administrador') {
      this.notificationService.error('Solo el administrador puede eliminar maestros');
      return;
    }
    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { id: idMaestro, rol: 'maestro' },
      height: '288px',
      width: '328px',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result?.isDelete) {
        this.obtenerMaestros();
      }
    });
  }
}
