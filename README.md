# SGRH-Employees

Sistema de gestión de Recursos Humanos (empleados, departamentos, dashboard e incidencias RRHH) con backend en Node.js/Express, base de datos `employees` y frontend web.

## Tecnologías

- Node.js y Express
- `dotenv` y `mysql2/promise`
- MySQL / MariaDB
- HTML, CSS y JavaScript (SPA en `public/`)

## Requisitos

- Node.js 18 o superior
- MySQL / MariaDB local (con la base de datos `employees` y la tabla `incidencias_rrhh`)
- Git

## Instalación y ejecución

1. Clonar el repositorio y entrar a la carpeta del proyecto.
2. Cargar la base de datos `employees` (script en `database/` o dataset de prueba).
3. Ejecutar `database/incidencias_rrhh.sql`.
4. Copiar `.env.example` a `.env` y poner tus credenciales.
5. `npm install`
6. `npm start`
7. Abrir `http://localhost:3000`

## Estructura del proyecto

```text
sgrh-employees/
├── database/
├── docs/
│   ├── Creando incidencia-RRHH.png
│   ├── Dashboard-RRHH.png
│   ├── Delete-Postman.png
│   ├── Departamentos-RRHH.png
│   ├── Eliminando incidencia-RRHH.png
│   ├── Empleados-RRHH.png
│   ├── Error empleado inexistente.png
│   ├── Error estatus invalido.png
│   ├── Error fecha incorrecta.png
│   ├── Get-Postman.png
│   ├── Incidencias-RRHH.png
│   ├── Post-Postman.png
│   ├── Put-Postman.png
│   ├── Terminal mysql 1.png
│   ├── Terminal mysql 2.png
│   ├── Terminal mysql 3.png
│   └── Terminal-inicial.png
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── index.html
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── dashboard.controller.js
│   │   ├── departments.controller.js
│   │   ├── employees.controller.js
│   │   └── incidencias.controller.js
│   ├── routes/
│   │   ├── dashboard.routes.js
│   │   ├── departments.routes.js
│   │   ├── employees.routes.js
│   │   └── incidencias.routes.js
│   └── app.js
├── .env
├── .env.example
├── .gitignore
├── package-lockjson
├── package.json
└── README.md
```

## Arquitectura

Frontend (`public/`) -> Rutas (`routes/`) -> Controladores (`controllers/`) -> Pool `mysql2` (`config/db.js`) -> MySQL.

## Endpoints

| Método | Ruta | Propósito |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica el estado del servidor y la conexión a la base de datos. |
| `GET` | `/api/employees` | Consulta y filtra empleados (`q`, `limit`, detalle e historial). |
| `GET` | `/api/departments` | Consulta departamentos y empleados por departamento. |
| `GET` | `/api/dashboard/resumen` | Obtiene métricas y resumen para el dashboard. |
| `GET` | `/api/incidencias` | Lista incidencias de RRHH (con soporte de filtro por estatus). |
| `POST` | `/api/incidencias` | Registra una nueva incidencia vinculada a un empleado. |
| `PUT` | `/api/incidencias/:id` | Actualiza datos o estatus de una incidencia existente. |
| `DELETE` | `/api/incidencias/:id` | Elimina una incidencia por su identificador. |

## Modelo de datos

- Tablas base de `employees` utilizadas para consulta (por ejemplo `employees`, `departments`, `dept_emp`, `titles`, `salaries`).
- Tabla `incidencias_rrhh`: almacena las incidencias de RRHH (`id_incidencia`, `emp_no`, `tipo`, `fecha`, `descripcion`, `estatus`, `created_at`, `updated_at`) relacionada mediante `emp_no` con `employees`.


## Capturas o video

- Pruebas CRUD en Postman:
  - GET: ![GET en Postman](docs/Get-Postman.png)
  - POST: ![POST en Postman](docs/Post-Postman.png)
  - PUT: ![PUT en Postman](docs/Put-Postman.png)
  - DELETE: ![DELETE en Postman](docs/Delete-Postman.png)
  - Error estatus invalido: ![Error estatus invalido](docs/Error%20estatus%20invalido.png)
  - Error fecha incorrecta: ![Error fecha incorrecta](docs/Error%20fecha%20incorrecta.png)
  - Error empleado inexistente: ![Error empleado inexistente](docs/Error%20empleado%20inexistente.png)

- Registros en MariaDB:
  - Terminal MySQL 1: ![Terminal MySQL 1](docs/Terminal%20mysql%201.png)
  - Terminal MySQL 2: ![Terminal MySQL 2](docs/Terminal%20mysql%202.png)
  - Terminal MySQL 3: ![Terminal MySQL 3](docs/Terminal%20mysql%203.png)
  - Terminal inicial: ![Terminal inicial](docs/Terminal-inicial.png)

- Interfaz web de incidencias:
  - Dashboard: ![Dashboard RRHH](docs/Dashboard-RRHH.png)
  - Empleados: ![Empleados RRHH](docs/Empleados-RRHH.png)
  - Departamentos: ![Departamentos RRHH](docs/Departamentos-RRHH.png)
  - Incidencias: ![Incidencias RRHH](docs/Incidencias-RRHH.png)
  - Creando incidencia: ![Creando incidencia RRHH](docs/Creando%20incidencia-RRHH.png)
  - Eliminando incidencia: ![Eliminando incidencia RRHH](docs/Eliminando%20incidencia-RRHH.png)

## Autor

- Nombre: Araceli Méndez Torres