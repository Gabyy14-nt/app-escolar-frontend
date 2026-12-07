# AppEscolarFrontend

Frontend del **Sistema Escolar** desarrollado con **Angular 20** como parte del proyecto final de *Desarrollo de Aplicaciones Web* (Facultad de Ciencias de la Computación, BUAP).

* **Equipo:**
  * Gabriela Nicolas Torres
  * Danna Patricia Riveroll Martínez
  * Lidia Gizem Sanchez Montiel
* **Docente:** Dr. Luis Yael Méndez Sánchez
* **Periodo:** Otoño 2026
* **Repositorio Backend:** <https://github.com/Gabyy14-nt/app_escolar_backend>

## Descripción y uso del sistema

Aplicación web para la gestión escolar conectada a una API REST desarrollada en Django REST Framework. Incluye las siguientes funcionalidades:

1. **Autenticación y rutas protegidas:**
   * Inicio de sesión contra la API mediante tokens.
   * Protección de rutas privadas utilizando *guards* de Angular (redirección automática al inicio de sesión si no existe una sesión válida).
   * Cierre de sesión seguro.

2. **Gestión de usuarios (CRUD completo):**
   * Registro, consulta en tabla, edición y eliminación con validaciones de formulario para los tres roles del sistema:
     * **Administradores**
     * **Maestros**
     * **Alumnos**

3. **Sección de gráficas:**
   * Visualización estadística de los datos registrados en la aplicación mediante la biblioteca `ng2-charts`.

4. **Layouts y navegación:**
   * Interfaz estructurada con *navbar* y *sidebar* independientes, rutas organizadas en `app.routes.ts` y navegación adaptada según el rol del usuario autenticado.

## Despliegue y credenciales de prueba

* **Enlace de producción:** `https://app-escolar-frontend-sooty.vercel.app/login`

Para probar la aplicación en producción se encuentran disponibles las siguientes cuentas de prueba:

| Rol | Correo / Usuario | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `mario.lopez@mail.com` | `mario123` |
| **Maestro** | `mauricio.martinez@mail.com	` | `mauricio123` |
| **Alumno** | `sofia.gonzales@mail.com` | `sofia123` |

> **Nota:** Debido a que el alojamiento utiliza planes gratuitos, los servicios pueden suspenderse tras un periodo de inactividad; por ello, la primera petición puede tardar aproximadamente un minuto en responder.

## Ejecución en entorno local

### Requisitos previos

* **Node.js:** v24.12.0 (o compatible)
* **Angular CLI:** v20.3.14
* Tener en ejecución el **Backend** del Sistema Escolar (en local o apuntando a la URL de producción).

### Instalación y ejecución

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/Gabyy14-nt/app-escolar-frontend
   cd AppEscolarFrontend
   ```

2. Instalar las dependencias del proyecto:
   ```bash
   npm install
   ```

3. Configurar la URL de la API en los archivos de entorno (`src/environments/`) según corresponda (no se incluyen credenciales, claves secretas ni archivos `.env` en el repositorio).

4. Iniciar el servidor de desarrollo:
   ```bash
   ng serve
   ```

5. Abrir el navegador en `http://localhost:4200/`.

### Compilación para producción

Para generar los archivos estáticos optimizados en la carpeta `dist/`:

```bash
ng build
```

## Declaración de uso de inteligencia artificial

Las integrantes del equipo (**Gabriela Nicolas Torres**, **Danna Patricia Riveroll Martínez** y **Lidia Gizem Sanchez Montiel**) declaramos que durante el desarrollo de este proyecto utilizamos herramientas de inteligencia artificial (**[Nombre de la herramienta, ej. ChatGPT / Gemini]**) únicamente como apoyo para **[indicar el uso real, ej. aclarar dudas conceptuales, revisar errores de configuración durante el despliegue y redactar la estructura de este README]**. Todo el código fuente fue integrado, verificado y comprendido por el equipo en coherencia con los lineamientos de integridad académica del curso, sin compartir claves secretas, contraseñas, cadenas de conexión ni archivos `.env`.
