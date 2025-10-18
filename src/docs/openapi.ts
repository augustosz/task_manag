// src/docs/openapi.ts
// Minimal OpenAPI 3.0 spec describing this API

export const openapiSpec: any = {
  openapi: '3.0.3',
  info: {
    title: 'Auth Proyect API',
    version: '1.0.0',
    description: 'Documentación de endpoints (Auth, Users, Tasks) con OpenAPI 3.0.3',
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Local' },
  ],
  tags: [
    { name: 'Auth', description: 'Registro y login' },
    { name: 'Users', description: 'Perfil de usuario y contraseña' },
    { name: 'Tasks', description: 'Gestión de tareas' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nombre: { type: 'string' },
          email: { type: 'string', format: 'email' },
          created_at: { type: 'string', format: 'date-time' },
        },
      },
      UserRegisterRequest: {
        type: 'object',
        required: ['nombre','email','password'],
        properties: {
          nombre: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', format: 'password' },
        },
      },
      UserLoginRequest: {
        type: 'object',
        required: ['email','password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', format: 'password' },
        },
      },
      UserLoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      UpdateProfileRequest: {
        type: 'object',
        required: ['nombre'],
        properties: {
          nombre: { type: 'string' },
        },
      },
      ChangePasswordRequest: {
        type: 'object',
        required: ['currentPassword','newPassword'],
        properties: {
          currentPassword: { type: 'string', format: 'password' },
          newPassword: { type: 'string', format: 'password' },
        },
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          owner_id: { type: 'integer' },
          title: { type: 'string' },
          description: { type: 'string', nullable: true },
          status: { type: 'string', enum: ['todo','in_progress','done'] },
          priority: { type: 'string', enum: ['low','medium','high'] },
          due_date: { type: 'string', format: 'date-time', nullable: true },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      CreateTaskRequest: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          status: { type: 'string', enum: ['todo','in_progress','done'] },
          priority: { type: 'string', enum: ['low','medium','high'] },
          due_date: { type: 'string', format: 'date-time' },
        },
      },
      UpdateTaskRequest: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          status: { type: 'string', enum: ['todo','in_progress','done'] },
          priority: { type: 'string', enum: ['low','medium','high'] },
          due_date: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrar nuevo usuario',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserRegisterRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Usuario creado',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/User' } },
            },
          },
          '400': { description: 'Error de validación', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Iniciar sesión',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UserLoginRequest' } } },
        },
        responses: {
          '200': { description: 'Login correcto', content: { 'application/json': { schema: { $ref: '#/components/schemas/UserLoginResponse' } } } },
          '401': { description: 'Credenciales inválidas', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },

    '/api/users/profile': {
      get: {
        tags: ['Users'],
        summary: 'Obtener perfil',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Perfil', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          '401': { description: 'No autorizado' },
        },
      },
      patch: {
        tags: ['Users'],
        summary: 'Actualizar perfil',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateProfileRequest' } } },
        },
        responses: {
          '200': { description: 'Perfil actualizado' },
          '401': { description: 'No autorizado' },
        },
      },
    },
    '/api/users/change-password': {
      post: {
        tags: ['Users'],
        summary: 'Cambiar contraseña',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangePasswordRequest' } } },
        },
        responses: {
          '200': { description: 'Contraseña actualizada' },
          '401': { description: 'No autorizado' },
        },
      },
    },

    '/api/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'Listar tareas del usuario',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 50 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
        ],
        responses: {
          '200': { description: 'Lista de tareas', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Task' } } } } },
          '401': { description: 'No autorizado' },
        },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Crear tarea',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateTaskRequest' } } },
        },
        responses: {
          '201': { description: 'Tarea creada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Task' } } } },
          '400': { description: 'Error de validación' },
          '401': { description: 'No autorizado' },
        },
      },
    },
    '/api/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Obtener tarea por ID (si es del usuario)',
        security: [{ bearerAuth: [] }],
        parameters: [ { name: 'id', in: 'path', required: true, schema: { type: 'integer' } } ],
        responses: {
          '200': { description: 'Tarea', content: { 'application/json': { schema: { $ref: '#/components/schemas/Task' } } } },
          '404': { description: 'No encontrada' },
          '401': { description: 'No autorizado' },
        },
      },
      patch: {
        tags: ['Tasks'],
        summary: 'Actualizar tarea',
        security: [{ bearerAuth: [] }],
        parameters: [ { name: 'id', in: 'path', required: true, schema: { type: 'integer' } } ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateTaskRequest' } } },
        },
        responses: {
          '200': { description: 'Tarea actualizada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Task' } } } },
          '404': { description: 'No encontrada' },
          '401': { description: 'No autorizado' },
        },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Eliminar tarea',
        security: [{ bearerAuth: [] }],
        parameters: [ { name: 'id', in: 'path', required: true, schema: { type: 'integer' } } ],
        responses: {
          '200': { description: 'Eliminada' },
          '404': { description: 'No encontrada' },
          '401': { description: 'No autorizado' },
        },
      },
    },
  },
};
