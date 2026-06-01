# Blog Personal - Next.js + Prisma + PostgreSQL

Proyecto adaptado al siguiente enunciado:

> El alumno deberá implementar un servicio de Blog Personal, el cual deberá incluir datos personales, imagen personal del alumno y actualización de la página principal agregando un nuevo dato al blog.

## Funcionalidades implementadas

- Página principal de Blog Personal.
- Sección de datos personales del alumno.
- Imagen personal del alumno en `public/profile.svg`.
- Formulario para agregar un nuevo dato al blog.
- Los datos agregados aparecen inmediatamente en la página principal.
- API REST para perfil personal: `/api/profile`.
- API REST para publicaciones/datos del blog: `/api/posts`.
- Persistencia con PostgreSQL y Prisma.
- Autenticación social existente con Google y GitHub conservada.

## Modelos principales

- `PersonalProfile`: almacena los datos personales e imagen del alumno.
- `BlogPost`: almacena los nuevos datos/publicaciones del blog.
- `User`, `Session`, `Account`, `Verification`: modelos usados por Better Auth.

## Instalación

```bash
npm install
```

## Configurar base de datos

Revisar `.env`:

```env
DATABASE_URL="postgresql://postgres:admin@localhost:5433/instituto_db_master?schema=public"
BETTER_AUTH_URL=http://localhost:3000
```

## Ejecutar migraciones Prisma

```bash
npx prisma generate
npx prisma migrate dev --name blog_personal
```

## Ejecutar el proyecto

```bash
npm run dev
```

Abrir:

```bash
http://localhost:3000
```

## Endpoints principales

### Obtener datos personales

```http
GET /api/profile
```

### Actualizar datos personales

```http
PUT /api/profile
```

Body ejemplo:

```json
{
  "nombreCompleto": "Franco Herrera",
  "carrera": "Ingeniería en Sistemas de Información",
  "institucion": "Universidad Tecnológica Nacional - Facultad Regional Tucumán",
  "email": "franco.herrera.1729@gmail.com",
  "telefono": "",
  "descripcion": "Soy estudiante avanzado y desarrollador orientado a ingeniería de datos, aplicaciones web y soluciones cloud.",
  "imagenUrl": "/profile.svg"
}
```

### Listar datos del blog

```http
GET /api/posts
```

### Agregar nuevo dato al blog

```http
POST /api/posts
```

Body ejemplo:

```json
{
  "titulo": "Nuevo avance académico",
  "contenido": "Hoy agregué una nueva funcionalidad a mi blog personal.",
  "categoria": "Dato personal"
}
```
