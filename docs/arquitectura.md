# Arquitectura del atlas

El repositorio es un **monorepo npm por aplicaciones**: `web/` y `backend/` se instalan y verifican juntos desde la raíz, pero se publican como dos servicios. No hay un repositorio separado por servicio.

```text
Navegador → web (Vite, Leaflet y MapLibre)
          → API backend (Express)
          → repositorio de datos
          → PostgreSQL/PostGIS en producción | archivos en backend/storage/ en local
```

## Responsabilidad de cada paquete

| Paquete o carpeta | Responsabilidad |
| --- | --- |
| `web/src/` | Atlas 2D, vista 3D, fichas, rutas y formularios de edición. `api.ts` concentra las llamadas HTTP; `auth.ts` maneja la sesión en el navegador. |
| `backend/src/app.ts` | Monta la API, rutas públicas y edición de oficinas. |
| `backend/src/auth-routes.ts` | Rutas de inicio y cierre de sesión y gestión de usuarios. |
| `backend/src/accounts.ts`, `user-store.ts` | Contraseñas, sesiones y persistencia de cuentas. |
| `backend/src/repositories/` | Acceso a oficinas en archivos o PostgreSQL/PostGIS. |
| `backend/src/database.ts`, `migrate.ts`, `seed.ts` | Conexión, esquema y datos iniciales de producción. |
| `backend/data/` | Datos iniciales versionados; no guarda ediciones de los usuarios. |
| `backend/storage/` | Estado local editable, ignorado por Git. |

## Publicación

Vercel construye `web/`; Railway construye `backend/` con el `Dockerfile` de la raíz. Railway recibe `DATABASE_URL` hacia Supabase y `CORS_ORIGINS` con el origen público de Vercel. Vercel recibe `VITE_API_URL` con la URL pública de Railway. Los mapas y las claves opcionales se explican en `docs/claves-mapas.md`. Los cambios enviados a GitHub se publican automáticamente **solo si** cada servicio tiene conectado este repositorio y la rama `main` en su configuración de Git.

## Roles y límites

El visitante consulta el atlas sin autenticarse y puede registrarse para guardar favoritos. El editor inicia sesión para corregir atributos de oficinas. El administrador único también puede editar y es el único que administra cuentas desde el panel superior derecho. La API valida cada escritura; ocultar controles en la web no concede permisos. Las contraseñas nunca se muestran: solo se restablecen. El inventario inicial y los códigos compartidos no se editan desde la interfaz. Las rutas interiores y datos por confirmar se muestran como referencias del proyecto.
