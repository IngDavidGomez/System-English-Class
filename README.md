# English Class LMS

Monorepo para administrar clases de inglés. Incluye una API NestJS con PostgreSQL/Prisma y una aplicación React responsive con paneles por rol.

## Inicio rápido

Requisitos: Node.js 24, npm 11 y Docker Desktop.

```bash
npm install
docker compose up -d postgres
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

- Web: `http://localhost:5173`
- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`
- Usuario inicial: `admin@example.com`
- Contraseña inicial: `ChangeMe123!` (cambiar inmediatamente; puede configurarse con `SEED_ADMIN_PASSWORD`)

Copie `.env.example`, `backend/.env.example` y `frontend/.env.example` cuando prepare otro entorno. Los archivos `.env` locales están ignorados por Git.

## Scripts

| Comando | Acción |
|---|---|
| `npm run dev` | Inicia API y frontend |
| `npm run build` | Compila ambos proyectos para producción |
| `npm test` | Ejecuta Jest en backend |
| `npm run db:generate` | Genera Prisma Client |
| `npm run db:migrate` | Aplica/crea migraciones de desarrollo |
| `npm run db:seed` | Crea roles y administrador inicial |

## Alcance implementado

- Registro, login, logout, recuperación, reset y refresh tokens rotativos.
- Roles `ADMIN`, `TEACHER`, `STUDENT` y `PARENT`; guards globales de autenticación/RBAC.
- Usuarios, grupos y matrículas.
- Materiales, tareas multigrupo, entregas tardías y calificación.
- Sesiones y registros de asistencia.
- Libro de notas con categorías ponderables.
- Reuniones grupales/individuales y salas Jitsi no predecibles.
- Calendario, notificaciones, dashboard por rol y progreso del estudiante.
- Carga local validada de documentos, imágenes, audio y video.
- Swagger, validación estricta, Helmet, CORS y rate limiting.
- UI responsive con sidebar, cards, tablas, filtros y estados vacíos.

Mensajería Socket.IO, correo transaccional, exportación PDF/XLSX, almacenamiento S3 y módulos futuros están diseñados, pero no se presentan como terminados. Consulte [Arquitectura](docs/ARCHITECTURE.md).

## Producción

No use los secretos de desarrollo. Genere secretos aleatorios de al menos 32 bytes, configure HTTPS, un proveedor de correo, almacenamiento privado compatible con S3 y backups con pruebas de restauración. El `docker-compose.yml` sirve para desarrollo o una instalación de una sola máquina; para Vercel/Render/Railway use sus respectivos secretos y servicios administrados.
