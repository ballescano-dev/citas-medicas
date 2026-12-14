# Citas médicas

Aplicación web para consultar centros, gestionar citas y consultar el perfil del paciente. El frontend está hecho con React y Vite; se comunica con una API Flask protegida con JWT.

## Arquitectura

- **Frontend:** React, Vite, Bootstrap y React Toastify. La vista se inicia en `http://localhost:5173`.
- **API:** Flask, publicada mediante Nginx en `http://localhost:5001`.
- **Base de datos:** MongoDB. Docker Compose crea un volumen persistente llamado `mongo-data`.
- **Documentación interactiva de la API:** `http://localhost:5001/apidocs/` (Swagger UI).

El backend no está incluido en este repositorio. Se espera tener su proyecto Docker, `api-citas-flask`, junto a esta carpeta:

```text
proyecto_1evaluacion/
├── api-citas-flask/
└── citas-medicas/
```

La URL base del frontend está definida en `src/services/api-service.js` como `http://localhost:5001/`. Si se cambia el puerto o se accede desde otro dispositivo, hay que actualizarla; `localhost` siempre se refiere al dispositivo que ejecuta el navegador.

## Requisitos

- Node.js `20.19+` o `22.12+` y npm.
- Docker Desktop con Docker Compose.
- El proyecto del backend `api-citas-flask`.

## Instalación y puesta en marcha

### Levantar API y MongoDB
1. Clonar el repositorio
    ``` bash
    git clone https://github.com/andriufit/api-citas-flask.git
    ```

2. Abrir el proyecto
    ``` bash
    cd api-citas-flask
    ```

3. Levantarlo
    ``` bash
    docker-compose up --build
    ```

La documentación de la API está en http://localhost:5001/apidocs/. Corre en Nginx en el puerto 5001

### Instalar y arrancar el frontend

Abre otra terminal de PowerShell en `citas-medicas`:

```powershell
npm i
npm run dev
```

Abre la URL que muestra Vite, normalmente `http://localhost:5173/`. Para detener el servidor de desarrollo, pulsa `Ctrl+C`.


### Comandos de desarrollo

Desde la carpeta `citas-medicas`:

```powershell
npm run dev
```


## Autenticación

Los endpoints protegidos usan JWT en la cabecera:

```http
Authorization: Bearer <access_token>
```

Para probarlos desde Swagger UI:

1. Ejecuta `POST /register` para crear un usuario.
2. Ejecuta `POST /login` con ese usuario y contraseña; la respuesta contiene `access_token`.
3. Pulsa **Authorize** en Swagger UI e introduce `Bearer <access_token>`.
4. Ya puedes ejecutar los endpoints que requieren autenticación. Para cerrar la autorización, pulsa **Logout** en el cuadro de Swagger.

El frontend guarda el token de sesión en `localStorage` y lo envía en las peticiones protegidas. La API no documenta roles distintos para paciente y médico; el selector de vistas de la interfaz no añade autorización en el servidor.

## Endpoints de la API

La URL base local es `http://localhost:5001`. Swagger UI muestra los esquemas completos y permite ejecutar cada operación desde **Try it out**. En las rutas protegidas, autoriza primero la sesión mediante **Authorize** y el encabezado `Bearer`.

| Método | Ruta | Auth | Datos requeridos | Respuestas documentadas |
| --- | --- | --- | --- | --- |
| `POST` | `/register` | No | `username`, `password`. Acepta además `date` (`DD/MM/YYYY`), `email`, `name`, `lastname` y `phone`. | `201`, `400`, `409`, `422` |
| `POST` | `/login` | No | `username`, `password` | `200`, `401` |
| `GET` | `/profile` | Bearer | — | `200`, `404` |
| `GET` | `/centers` | Bearer | — | `200` |
| `POST` | `/centers` | Bearer | `name`, `address`; `phone` es opcional | `201`, `400`, `409`, `422` |
| `GET` | `/dates` | Bearer | — | `200` |
| `GET` | `/date/getByUser` | Bearer | — | `200` |
| `POST` | `/date/getByDay` | Bearer | `day` en formato `DD/MM/YYYY` | `200`, `400` |
| `POST` | `/date/create` | Bearer | `center`, `date` en formato `DD/MM/YYYY HH:00:00` | `201`, `400`, `409`, `422` |
| `POST` | `/date/delete` | Bearer | `center`, `date` en formato `DD/MM/YYYY HH:00:00` | `200`, `400`, `401`, `422` |

### Ejemplos de peticiones

Registro (`POST /register`):

```json
{
  "username": "usuario-demo",
  "password": "contraseña-de-ejemplo",
  "date": "25/12/1990",
  "email": "usuario@example.com",
  "name": "Nombre",
  "lastname": "Apellido",
  "phone": "600000000"
}
```

Iniciar sesión (`POST /login`):

```json
{
  "username": "usuario-demo",
  "password": "contraseña-de-ejemplo"
}
```

Crear centro (`POST /centers`):

```json
{
  "name": "Centro de Salud de Ejemplo",
  "address": "Calle de Ejemplo, 1",
  "phone": "910000000"
}
```

Crear o cancelar una cita (`POST /date/create` o `POST /date/delete`):

```json
{
  "center": "Centro de Salud de Ejemplo",
  "date": "25/12/2026 14:00:00"
}
```

Consultar citas de un día (`POST /date/getByDay`):

```json
{
  "day": "25/12/2026"
}
```

El endpoint `GET /dates` devuelve todas las citas no canceladas; `GET /date/getByUser` devuelve las del usuario autenticado. La fecha de nacimiento del registro y el día de consulta usan `DD/MM/YYYY`; crear o cancelar una cita requiere fecha y hora con segundos.
