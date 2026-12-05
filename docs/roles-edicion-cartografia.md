# Roles, edición y cartografía Implementation Plan

**Goal:** Dar permisos claros al atlas y persistir cambios verificables de oficinas y capas.

**Architecture:** Express autoriza cada escritura; PostgreSQL/PostGIS es la fuente de verdad en producción. El navegador ofrece formularios solo a quien corresponde. El visitante no necesita cuenta.

**Tech Stack:** TypeScript, Express, PostgreSQL/PostGIS, Vite y Leaflet.

**Spec:** `docs/puds-8-casos-de-uso.md` y `docs/plan-gestion-usuarios.md`.

## Permisos

| Acción | Visitante | Editor | Administrador |
| --- | --- | --- | --- |
| Consultar 2D/3D, fichas, capas, superficies y rutas | Sí | Sí | Sí |
| Corregir atributos, coordenadas y URL de foto de oficinas | No | Sí | Sí |
| Crear y desactivar cuentas editoras, cambiar claves | No | No | Sí |
| Cambiar código, tipo de oficina o número de grupo desde el formulario | No | No | No |
| Digitalizar y modificar geometrías de capas en producción | No | Pendiente | Pendiente |

## Tareas

- [x] Guardar la función `admin` o `editor` en `sig_usuario`; preservar el primer usuario existente como administrador.
- [x] Autorizar gestión de usuarios solo a administradores en la API y ocultar esa acción a editores.
- [x] Mantener edición de ficha y URL de foto para editores; validar campos protegidos en el servidor.
- [ ] Crear edición de capas con controles de geometría, procedencia y cálculo de superficie PostGIS; comprobar conservación de datos previos.
- [ ] Completar clasificación de ambientes con catálogo y formulario persistidos en la misma base.
- [ ] Verificar en producción con un administrador y un editor, incluida una foto con derechos de uso claros.

Brevo no interviene en el login actual, que usa nombre de usuario y contraseña. Solo se necesitaría para recuperación por correo o invitaciones, con flujo y credenciales propios.
