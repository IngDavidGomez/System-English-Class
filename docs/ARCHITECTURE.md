# Arquitectura y ruta técnica

## 1. Arquitectura general

El sistema usa un monolito modular. Es la opción correcta para el tamaño inicial: mantiene transacciones académicas consistentes y despliegues simples, sin impedir separar correo, archivos o tiempo real cuando la carga lo justifique.

```text
React/Vite ── HTTPS/REST ── NestJS ── Prisma ── PostgreSQL
     │                         ├── Storage adapter ── Local / S3
     │                         ├── Notification jobs ── SMTP
     └── Jitsi IFrame          └── WebSocket gateway (fase 3)
```

Capas:

- Presentación: React 19, Router, TanStack Query y componentes responsive.
- Aplicación: controladores REST, DTOs y servicios NestJS por dominio.
- Dominio/datos: reglas en servicios, Prisma y restricciones de PostgreSQL.
- Infraestructura: archivos, Jitsi, correo, jobs, logs y exportadores mediante adaptadores.

## 2. Estructura

```text
frontend/src/
├── components/layout/     # Shell, sidebar y topbar
├── context/               # Sesión del usuario
├── pages/                 # Pantallas por dominio
├── services/              # Cliente HTTP y refresh automático
├── types/                 # Contratos TypeScript
├── App.tsx
└── styles.css

backend/
├── prisma/                # Esquema, seed y migraciones
├── src/
│   ├── auth/              # JWT, credenciales y recuperación
│   ├── common/            # Guards, decoradores y tipos compartidos
│   ├── database/          # Prisma lifecycle
│   ├── users/             # Usuarios
│   ├── groups/            # Grupos y matrículas
│   ├── learning/          # Materiales, tareas, entregas y notas
│   └── operations/        # Asistencia, reuniones, calendario y reportes
└── uploads/               # Solo desarrollo
```

## 3. Modelo de datos y relaciones

El modelo completo está en `backend/prisma/schema.prisma` y su SQL reproducible en `backend/prisma/migrations`.

- `Role 1—N User`.
- `User(teacher) 1—N Group`; `User(student) N—N Group` mediante `Enrollment`.
- `Group 1—N Material` y `User 1—N Material` como autor.
- `Assignment N—N Group` mediante `AssignmentGroup`.
- `Assignment 1—N Submission`; existe una sola entrega por estudiante y tarea.
- `Group 1—N AttendanceSession 1—N Attendance`; un registro por estudiante/sesión.
- `GradeCategory 1—N Grade`; cada nota se vincula con estudiante y grupo, y opcionalmente tarea/entrega.
- `Meeting` admite grupo o estudiante individual y siempre tiene profesor.
- `Notification`, `CalendarEvent` y `Message` soportan vistas personales o grupales.
- `AuditLog` preserva acciones sensibles sin acoplarse a entidades borradas.

Las restricciones únicas evitan matrículas, entregas y asistencias duplicadas. Los índices cubren búsquedas por rol/estado, grupo/categoría, vencimientos, estudiante y notificaciones no leídas.

## 4. API REST

Base: `/api`. Swagger mantiene el contrato ejecutable en `/api/docs`.

| Dominio | Endpoints principales |
|---|---|
| Auth | `POST register`, `login`, `logout`, `refresh-token`, `forgot-password`, `reset-password`; `GET profile` |
| Usuarios | `GET/POST /users`, `GET/PATCH/DELETE /users/:id`, `PATCH /users/:id/status` |
| Grupos | CRUD `/groups`; `POST/GET /groups/:id/students`; `DELETE /groups/:id/students/:studentId` |
| Materiales | CRUD `/materials`, filtro `?groupId=` |
| Tareas | CRUD `/assignments`, filtro `?groupId=`; entregas en `/assignments/:id/submissions` |
| Entregas | `GET/PATCH /submissions/:id`, `PATCH /submissions/:id/grade` |
| Asistencia | `POST/GET /attendance`, filtros `groupId` y `studentId` |
| Notas | CRUD `/grades`, filtros `groupId` y `studentId` |
| Reuniones | CRUD `/meetings` |
| Calendario | `GET/POST /calendar` |
| Alertas | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |
| Archivos | `POST /files/upload`, `GET /files/:filename` |
| Panel/reportes | `GET /dashboard`, `GET /reports/student-progress/:studentId` |

Antes de producción se deben añadir políticas de pertenencia reutilizables a cada lectura por ID. El listado de grupos y tareas ya aplica alcance por usuario; el resto debe usar el mismo patrón para impedir IDOR.

## 5. Roles y permisos

| Capacidad | Admin | Profesor | Estudiante | Padre |
|---|:---:|:---:|:---:|:---:|
| Usuarios/roles | CRUD | lectura limitada | perfil propio | perfil propio |
| Grupos | todos | propios | matriculados | vinculados |
| Material/tarea | CRUD | CRUD propios | lectura | lectura |
| Entrega | auditoría | revisar/calificar | propia | lectura |
| Asistencia/notas | CRUD | grupos propios | propias | hijo vinculado |
| Reuniones | todas | crear propias | unirse asignadas | lectura |
| Reportes | todos | grupos propios | propio | hijo vinculado |

El rol `PARENT` requiere una entidad `GuardianStudent` antes de habilitarse; no debe inferirse el vínculo por correo o apellido.

## 6. Pantallas y componentes

Pantallas: login/recuperación, dashboard por rol, usuarios, grupos/detalle, materiales, tareas/detalle/entrega, asistencia por sesión, libro de notas, reuniones/Jitsi, calendario, mensajes, notificaciones, progreso y reportes.

Componentes clave: `AppLayout`, navegación con permisos, tarjetas KPI, tablas paginadas, filtros sincronizados con URL, modal/drawer de formulario, dropzone, visor de documentos, rubric/grade form, attendance grid, Jitsi room, calendario y export menu. Formularios deben usar React Hook Form + Zod y errores RFC 9457 normalizados.

## 7. Servicios backend

- `AuthService`: credenciales, hash, tokens y recuperación.
- `GroupsService`: propiedad, matrícula y ciclo del curso.
- `LearningService`: contenido, tareas, entregas y calificación.
- `OperationsService`: asistencia, agenda, Jitsi, panel y progreso.
- Próximos adaptadores: `StorageService`, `MailService`, `NotificationService`, `ReportService`, `RealtimeGateway` y `AuditService`.

## 8. Variables de entorno

Obligatorias: `DATABASE_URL`, `FRONTEND_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL_DAYS`, `UPLOAD_DIR`, `UPLOAD_MAX_SIZE`, `JITSI_DOMAIN` y `PORT`.

Producción añade `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `REDIS_URL`, `SENTRY_DSN` y claves del proveedor futuro de videollamada. Valide todas al arrancar con un esquema; nunca use valores por defecto para secretos.

## 9. Seguridad

- bcrypt con factor 12; access token corto y refresh token hasheado/rotado.
- Estado del usuario verificado en cada JWT; logout revoca refresh.
- DTOs con whitelist y rechazo de campos desconocidos.
- Helmet, CORS explícito y limitación de peticiones.
- Autorización por rol y, antes de producción, por propiedad/pertenencia en cada recurso.
- Archivos con lista MIME, tamaño máximo, nombre aleatorio y path normalizado. En producción: antivirus, magic-byte validation, bucket privado y URL firmada corta.
- HTTPS/HSTS, cookies `HttpOnly Secure SameSite` para refresh en producción, CSP ajustada a Jitsi y protección CSRF si se adoptan cookies.
- Auditoría de login, cambios de rol, notas, asistencias y descargas; logs sin tokens ni datos educativos sensibles.
- Backups cifrados diarios, PITR y simulacro trimestral de restauración.

## 10. Archivos, notificaciones y videollamadas

Archivos: el cliente sube primero a `/files/upload` y guarda la URL devuelta en el recurso. Para producción, el backend entrega una URL prefirmada, el navegador sube directo a S3 y un job valida/escanea antes de publicar. Nunca haga público el bucket completo.

Notificaciones: un evento de dominio se escribe junto con la transacción académica mediante outbox. Un worker entrega notificación in-app, correo y WebSocket con idempotency key, reintentos exponenciales y preferencias del usuario. Esto evita enviar correo dentro de una petición web.

Videollamadas: `Meeting` abstrae proveedor, sala y URL. Jitsi usa nombres UUID y el frontend la IFrame API. Para clases privadas use Jitsi autenticado/self-hosted; un nombre impredecible no equivale a control de acceso. Zoom/Meet se incorpora implementando `MeetingProvider` sin cambiar el dominio.

## 11. Reportes PDF y Excel

Los filtros producen primero un DTO de reporte estable. `ReportService` lo transforma con ExcelJS y PDFKit/Playwright HTML. Reportes pequeños son síncronos; los grandes se procesan en cola y generan una descarga firmada con expiración. Incluya zona horaria, filtros, fecha, autor y totales; pruebe sumas y paginación con datos límite.

## 12. Plan de desarrollo realista

1. **Fundación (2 semanas):** CI, entornos, auth, RBAC, auditoría, usuarios y grupos.
2. **Núcleo académico (3–4 semanas):** archivos, materiales, tareas, entregas, asistencia y notas; pruebas de autorización.
3. **Comunicación (2–3 semanas):** calendario, Jitsi, outbox, correo, Socket.IO y preferencias.
4. **Reportes/progreso (2 semanas):** agregados, PDF/XLSX, dashboards y alertas de riesgo.
5. **Endurecimiento (2 semanas):** accesibilidad, carga, observabilidad, restore drill, pentest y piloto.
6. **Futuro:** quizzes/banco, vocabulario, certificados; pagos e IA solo tras políticas legales, privacidad y costos.

Un equipo pequeño debería planear 11–13 semanas para un piloto fiable, no una sola iteración. Pagos, IA y videollamada empresarial son proyectos separados.

## 13. Buenas prácticas y mejoras

- Migraciones inmutables, seeds idempotentes y ambientes separados.
- Paginación cursor-based, filtros indexados y transacciones para operaciones de lote.
- Tests unitarios de reglas, integración con PostgreSQL real y e2e por rol.
- OpenAPI como contrato; cliente frontend generado para evitar divergencia.
- WCAG 2.2 AA, navegación por teclado, subtítulos y formatos accesibles.
- Fechas guardadas en UTC; horario del grupo con zona IANA (`America/Costa_Rica`).
- Feature flags para padre, quizzes, pagos e IA.
- Retención/borrado de datos, consentimiento de menores y exportación de expediente.
- Detección de estudiantes en riesgo basada en reglas transparentes antes de usar modelos de IA.
