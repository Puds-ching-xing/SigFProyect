# Roles, edición y cartografía Implementation Plan

**Goal:** Dar permisos claros al atlas y persistir cambios verificables de oficinas y capas.

**Architecture:** Express autoriza cada escritura; PostgreSQL/PostGIS es la fuente de verdad en producción. El navegador ofrece formularios solo a quien corresponde. El visitante no necesita cuenta.

**Tech Stack:** TypeScript, Express, PostgreSQL/PostGIS, Vite y Leaflet.

**Spec:** `docs/puds-8-casos-de-uso.md` y `docs/plan-gestion-usuarios.md`.

## Permisos

| Acción | Visitante | Editor autorizado |
| --- | --- | --- |
| Crear su propia cuenta | Sí, solo visitante | No aplica |
| Consultar 2D/3D, fichas, capas, superficies y rutas | Sí, incluso sin cuenta | Sí |
| Corregir atributos, coordenadas y URL de foto de oficinas | No | Sí |
| Crear y desactivar cuentas editoras, cambiar claves | No | Sí |
| Cambiar código, tipo de oficina o número de grupo desde el formulario | No | No |
| Digitalizar y modificar geometrías de capas en producción | No | Pendiente |

## Tareas

- [x] Guardar la función `visitor` o `editor` en `sig_usuario`; migrar las cuentas existentes con permiso de edición a editor.
- [x] Autorizar gestión de usuarios solo a editores en la API y ocultar esa acción a visitantes.
- [x] Permitir autorregistro con rol visitante fijo y acceso al atlas.
- [x] Mantener edición de ficha y URL de foto para editores; validar campos protegidos en el servidor.
- [ ] Crear edición de capas con controles de geometría, procedencia y cálculo de superficie PostGIS; comprobar conservación de datos previos.
- [ ] Completar clasificación de ambientes con catálogo y formulario persistidos en la misma base.
- [ ] Verificar en producción con un visitante y un editor, incluida una foto con derechos de uso claros.

Brevo no interviene en el login actual, que usa nombre de usuario y contraseña. Solo se necesitaría para recuperación por correo o invitaciones, con flujo y credenciales propios.
