# Auth Proyect

Aplicación web con autenticación, gestión de tareas y vistas SSR (EJS). Incluye documentación de API con OpenAPI/Swagger.

## Características
- Autenticación (registro y login con JWT).
- Gestión de perfil y cambio de contraseña.
- CRUD de tareas con dashboard y tarjetas responsive.
- Vistas server-side con EJS y estilos Bootstrap 5.
- Documentación de API en Swagger UI (`/docs`) y JSON (`/docs.json`).

## Tecnologías
- Runtime: Node.js + TypeScript
- Servidor: Express
- Vistas: EJS + Bootstrap 5
- Base de datos: 
  - MongoDB (conexión opcional; si defines `MONGODB_URI` se conectará al arrancar)
  - PostgreSQL (usada por algunos modelos/eventos si está configurado)
- Auth: JSON Web Tokens (JWT)

## Requisitos
- Node.js 18+ y npm
- Opcional:
  - MongoDB en ejecución si usas `MONGODB_URI`
  - PostgreSQL en ejecución si activas integración correspondiente

## Configuración
1) Instala dependencias
```bash
npm install
```

2) Crea un archivo `.env` en la raíz con tus variables (ejemplo mínimo):
```env
PORT=3000
JWT_SECRET=your_jwt_secret_here
# Mongo opcional
MONGODB_URI=mongodb://localhost:27017/your_db
# Postgres opcional
PGHOST=localhost
PGPORT=5432
PGDATABASE=your_db
PGUSER=your_user
PGPASSWORD=your_password
```

## Ejecución
- Desarrollo (con Nodemon):
```bash
npm run dev
```

- Abre en el navegador:
  - App: http://localhost:3000
  - Docs Swagger UI: http://localhost:3000/docs
  - Docs JSON: http://localhost:3000/docs.json

## Vistas y UI
- Vistas principales (EJS) en `views/`:
  - `views/auth/login.ejs`
  - `views/dashboard/index.ejs`
  - `views/users/profile.ejs`
  - `views/users/change-password.ejs`
  - `views/tasks/form.ejs`
- Estilos globales: `public/css/styles.css`
  - Utilidades: `.container-narrow`, `.page-center` (centrado opcional), `.stack` (layout vertical), `.text-ellipsis`, `.text-clamp-3` (truncado de texto)
- Scripts de UI: `public/js/app.js` (render dinámico de tarjetas de tareas)

## API
- Base URL por defecto: `http://localhost:3000`
- Endpoints principales (ver detalles en `/docs`):
  - Auth: `POST /api/auth/register`, `POST /api/auth/login`
  - Users: `GET /api/users/profile`, `PATCH /api/users/profile`, `POST /api/users/change-password`
  - Tasks: `GET /api/tasks`, `POST /api/tasks`, `GET|PATCH|DELETE /api/tasks/{id}`
- Seguridad: Bearer JWT (`Authorization: Bearer <token>`)

## Estructura del proyecto (resumen)
```
public/
  css/styles.css
  js/app.js
src/
  controllers/
  routes/
  docs/openapi.ts
  index.ts
views/
  auth/
  dashboard/
  users/
  tasks/
```

## Documentación (OpenAPI/Swagger)
- Implementada con `swagger-ui-express` y un spec mínimo en `src/docs/openapi.ts`.
- Rutas expuestas:
  - `GET /docs` → UI interactiva
  - `GET /docs.json` → Spec JSON

## Troubleshooting
- TS7016: "Could not find a declaration file for module 'swagger-ui-express'"
  - Solución aplicada: declaración local `src/types/swagger-ui-express.d.ts` y/o usar `require('swagger-ui-express')` en `src/index.ts`.
- Asegúrate de reiniciar nodemon tras instalar dependencias o modificar `.env`.
- Verifica que `PORT` esté libre y que Mongo/Postgres estén corriendo si los usas.

## Seguridad
- No compartas el contenido de `.env`.
- Usa un `JWT_SECRET` robusto.
- Considera habilitar HTTPS y CORS con listas blancas en producción.

## Licencia
MIT
