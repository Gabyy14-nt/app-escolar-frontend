import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { DatosMaestro, MaestroApi } from '../interfaces/usuarios.interfaces';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MaestrosService {
  //Inyectar los servicios para validaciones y errores
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Método para los headers de autenticación que sirven para enviar el token de sesión en las solicitudes HTTP
  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getSessionToken();
    return token
      ? new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` })
      : new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  //Método para definir el esquema de validación para los datos del maestro
  public esquemaMaestro(): DatosMaestro {
    return {
      rol: '',
      id_trabajador: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: '',
      edad: 0,
      telefono: '',
      rfc: '',
      cubiculo: '',
      area_investigacion: 0,
      materias_array: []
    };
  }

  public validarMaestro(data: DatosMaestro, editar: boolean){

    // Lógica de validación para los datos del maestro
    const error: any = {};

    //Validaciones
    if(!this.validatorService.required(data["id_trabajador"])){
      error["id_trabajador"] = this.errorService.required;
    }else if(!this.validatorService.numeric(data["id_trabajador"])){
      error["id_trabajador"] = this.errorService.numeric;
    }

    if(!this.validatorService.required(data["first_name"])){
      error["first_name"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["last_name"])){
      error["last_name"] = this.errorService.required;
    }

    if(!this.validatorService.required(data["email"])){
      error["email"] = this.errorService.required;
    }else if(!this.validatorService.max(data["email"], 40)){
      error["email"] = this.errorService.max(40);
    }else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if(!editar){
      if(!this.validatorService.required(data["password"])){
        error["password"] = this.errorService.required;
      }

      if(!this.validatorService.required(data["confirmar_password"])){
        error["confirmar_password"] = this.errorService.required;
      }
    }

    // La fecha viene del calendario como objeto Date (o null si el usuario escribió algo inválido)
    if(!this.validatorService.required(data["fecha_nacimiento"])){
      error["fecha_nacimiento"] = this.errorService.required;
    }else if(!this.validatorService.dateBetween(data["fecha_nacimiento"], '1900-01-01', new Date())){
      error["fecha_nacimiento"] = this.errorService.betweenDate;
    }else if(this.validatorService.edadDesdeFecha(data["fecha_nacimiento"]) < 18){
      // Con la fecha de nacimiento se revisa que sea mayor de edad
      error["fecha_nacimiento"] = "Debes ser mayor o igual a 18 años";
    }

    if(!this.validatorService.required(data["edad"])){
      error["edad"] = this.errorService.required;
    }else if(!this.validatorService.numeric(data["edad"])){
      error["edad"] = "El formato es solo números";
    }else if(data["edad"]<18){
      error["edad"] = "La edad debe ser mayor o igual a 18";
    }else if(!error["fecha_nacimiento"] && Number(data["edad"]) !== this.validatorService.edadDesdeFecha(data["fecha_nacimiento"])){
      error["edad"] = "La edad no coincide con la fecha de nacimiento";
    }

    if(!this.validatorService.required(data["telefono"])){
      error["telefono"] = this.errorService.required;
    }else if(!this.validatorService.min(data["telefono"], 10)){
      error["telefono"] = this.errorService.min(10);
    }

    if(!this.validatorService.required(data["rfc"])){
      error["rfc"] = this.errorService.required;
    }else if(!this.validatorService.min(data["rfc"], 12)){
      error["rfc"] = this.errorService.min(12);
    }else if(!this.validatorService.max(data["rfc"], 13)){
      error["rfc"] = this.errorService.max(13);
    }

    if(!this.validatorService.required(data["cubiculo"])){
      error["cubiculo"] = this.errorService.required;
    }

    // El área viene de la lista desplegable como número; 0 significa que no se ha elegido ninguna opción
    if(!this.validatorService.required(data["area_investigacion"]) || data["area_investigacion"] === 0){
      error["area_investigacion"] = this.errorService.required;
    }

    // Debe haber al menos una materia seleccionada
    if (!data["materias_array"] || data["materias_array"].length === 0) {
      error["materias_array"] = "Selecciona al menos una materia";
    }

    //Return JSON con los errores encontrados, si no hay errores el JSON estará vacío
    return error;
  }


  // Método para registrar un nuevo maestro en la base de datos
  // Creamos la función con la endpoint de la API y el método POST para enviar los datos del maestro al backend
  public registrarMaestro(data: DatosMaestro): Observable<any> {
    // Llamada al endpoint de la API directamente en el return para registrar un nuevo maestro
    return this.http.post<any>(`${environment.url_api}/maestros/`, data, { headers: this.getAuthHeaders() });
  }

  // Método para obtener la lista de maestros desde la base de datos
  public obtenerListaMaestros(): Observable<MaestroApi[]> {
    // Llamada al endpoint de la API directamente en el return para obtener la lista de maestros
    return this.http.get<MaestroApi[]>(`${environment.url_api}/lista-maestros/`);
  }

    // Obtiene un maestro por el id de su registro (GET /maestros/?id=)
  public obtenerMaestroPorID(id: number): Observable<MaestroApi> {
    return this.http.get<MaestroApi>(`${environment.url_api}/maestros/`, { params: { id } });
  }

  // Actualiza un maestro (PUT /maestros/); el id del registro viaja en el cuerpo
  public actualizarMaestro(data: any): Observable<any> {
    return this.http.put<any>(`${environment.url_api}/maestros/`, data);
  }

  // Elimina por completo al maestro (DELETE /maestros/?id=)
  public eliminarMaestro(id: number): Observable<any> {
    return this.http.delete<any>(`${environment.url_api}/maestros/`, { params: { id } });
  }

}
