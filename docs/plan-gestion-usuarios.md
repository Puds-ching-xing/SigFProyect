# Gestión de usuarios Implementation Plan

> **For agentic workers:** Implementar las tareas de este plan una a una y comprobar cada resultado. No requiere delegación.

**Goal:** Añadir login y gestión de cuentas con dos roles, Visitante y Editor autorizado, para proteger la edición del atlas.

**Architecture:** Los visitantes leen el atlas sin cuenta. Las cuentas de editor, contraseñas derivadas y sesiones opacas se guardan en PostgreSQL en despliegue o en `backend/storage/` en local. La API autoriza cada escritura; el navegador conserva el token de sesión en `sessionStorage` de la pestaña. El editor gestiona cuentas de editores, sin registro público.

**Tech Stack:** Express, TypeScript, PostgreSQL/PostGIS opcional, Vite y TypeScript.

**Spec:** `docs/puds-8-casos-de-uso.md`, CU03, CU04 y CU06.

## Global Constraints

- Node.js >=22 y npm.
- No agregar claves ni contraseñas a Git.
- La lectura pública sigue funcionando sin PostgreSQL ni login.
- Las escrituras requieren Editor autorizado y validación en backend.
- Conservar códigos, tipo de oficina, `grupo_id` y procedencia de los datos.

## Permisos acordados

| Operación | Visitante | Editor autorizado |
| --- | --- | --- |
| Buscar, consultar mapa 2D/3D, fichas, rutas y exportar GeoJSON | Sí | Sí |
| Editar datos de contacto, horario, piso, referencia, fuentes y fotografías de oficina | No | Sí |
| Corregir punto de ubicación y estado de precisión | No | Sí |
| Cambiar código de oficina, tipo decanatura/vicedecanatura o `grupo_id` | No | No desde la interfaz; requiere migración revisada |
| Digitalizar nuevas capas, editar polígonos o gestionar superficies | No | Futuro CU05/CU07; fuera de esta entrega |
| Crear, desactivar, reactivar o restablecer contraseña de cuentas editoras | No | Sí, sin eliminar el último editor activo |

## Review Focus

- Contraseñas erróneas no conceden sesión ni revelan si existe la cuenta.
- Un visitante no puede escribir llamando directamente a la API.
- La sesión revocada o caducada deja de permitir escrituras.
- Desactivar el último editor activo se rechaza.
- Una caída/reinicio no elimina usuarios ni oficinas cuando el almacenamiento persistente está configurado.

---

### Task 1: Almacenamiento de cuentas y sesiones

**Files:** `backend/src/user-store.ts`, `backend/migrations/002_users.sql`, `backend/src/migrate.ts`.

- [x] Crear repositorios local y PostgreSQL para cuentas/sesiones.
- [x] Añadir migración y bootstrap de primera cuenta por variables de entorno.
- [x] Probar persistencia y protección del último editor.

### Task 2: API de autenticación y autorización

**Files:** `backend/src/auth.ts`, `backend/src/app.ts`, `backend/src/server.ts`, `backend/test/auth.test.ts`.

- [x] Implementar login/logout/me y gestión de cuentas.
- [x] Requerir sesión editora en `PUT /api/v1/offices/:id`.
- [x] Probar intentos sin sesión, con sesión y con sesión revocada.

### Task 3: Interfaz de editor

**Files:** `web/src/auth.ts`, `web/src/api.ts`, `web/src/main.ts`, `web/src/editor.ts`, `web/src/style.css`.

- [x] Mostrar entrada/salida de sesión y panel de usuarios.
- [x] Hacer visible la edición solo a editores autenticados.
- [x] Enviar la sesión en las peticiones de escritura.

### Task 4: Instrucciones y verificación

**Files:** `README.md`, `backend/.env.example`, `docs/puds-8-casos-de-uso.md`.

- [x] Documentar bootstrap y migración de producción sin publicar secretos.
- [x] Ejecutar `npm run check`, `npm test` y `npm run build`.
- [x] Probar lectura pública, login, edición y revocación en local.

