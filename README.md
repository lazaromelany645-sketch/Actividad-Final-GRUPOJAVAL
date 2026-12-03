# GRUPOJAVAL — Sistema de elecciones internas

Aplicación académica con Node.js, Express, MySQL y HTML/CSS/JavaScript.

## Funcionalidades

- Panel de inicio con indicadores y procesos electorales.
- CRUD de trabajadores (eliminar realiza una desactivación lógica).
- Registro y administración de procesos electorales.
- Registro de equipos candidatos y propuestas.
- Máximo de cinco candidatos por proceso.
- Validación para activar un proceso: cada candidato debe tener al menos tres propuestas.
- Validación de DNI, fecha, horario y voto único por proceso.
- Confirmación antes de registrar el voto.
- Consulta de resultados y porcentajes.

## Requisitos

- Node.js y npm.
- MySQL/MariaDB (por ejemplo, XAMPP).
- Visual Studio Code (recomendado).

## Instalación en Windows

1. Extrae el ZIP.
2. Abre la carpeta `GRUPOJAVAL` en VS Code.
3. Inicia MySQL desde XAMPP o el servicio MySQL que utilices.
4. Abre phpMyAdmin, selecciona la pestaña **Importar** e importa `database/grupojaval.sql`.
   - Alternativamente, abre el archivo SQL y ejecútalo desde tu cliente MySQL.
5. En la raíz del proyecto, copia `.env.example` y nombra la copia `.env`.
6. Si tu MySQL usa otro puerto o contraseña, modifica `.env`.
7. Abre una terminal en la carpeta del proyecto y ejecuta:

```powershell
npm install
npm run dev
```

8. Abre `http://localhost:3000`.
9. Comprueba la conexión en `http://localhost:3000/api/conexion`.

## Datos de prueba

El SQL crea 30 trabajadores ficticios, 3 procesos, 9 equipos y 27 propuestas.
Los DNI de prueba son `70000001` hasta `70000030`. Son datos inventados para el proyecto, no documentos reales.

Las fechas de los procesos de demostración son 10, 11 y 12 de diciembre de 2026, de 08:00 a 17:00. El proceso debe estar activado para aceptar votos. Para probarlo antes de la fecha de demostración, modifica `fecha_eleccion` desde la sección Procesos o directamente en MySQL.

## Rutas principales de la API

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/conexion` | Verificar MySQL |
| GET/POST | `/api/personas` | Listar/crear trabajadores |
| GET/PUT/DELETE | `/api/personas/:id` | Consultar/editar/desactivar |
| GET/POST | `/api/procesos` | Listar/crear procesos |
| PATCH | `/api/procesos/:id/activar` | Validar y activar proceso |
| PATCH | `/api/procesos/:id/finalizar` | Finalizar proceso |
| GET/POST | `/api/candidatos` | Listar/crear equipos |
| GET | `/api/candidatos/proceso/:procesoId` | Equipos de un proceso |
| GET/POST | `/api/propuestas` | Listar/crear propuestas |
| GET | `/api/propuestas/candidato/:candidatoId` | Propuestas de un equipo |
| POST | `/api/votos/validar` | Validar DNI |
| POST | `/api/votos` | Registrar voto confirmado |
| GET | `/api/resultados` | Resultados de todos los procesos |
| GET | `/api/resultados/:procesoId` | Resultados de un proceso |

## Consideraciones académicas y de seguridad

Este proyecto es una demostración académica, no un sistema certificado para elecciones reales. El registro de participación y el voto se realizan en una misma transacción, pero una implementación de alta seguridad requiere auditoría independiente, protección de datos, autenticación administrativa, controles contra CSRF/abuso, y un diseño formal de secreto y verificabilidad del sufragio. No expongas el sistema directamente a Internet sin esas mejoras.

La aplicación no incluye login administrativo porque no se especificó un mecanismo de usuarios/roles ni credenciales. Agregar autenticación es recomendable antes de un despliegue real.
