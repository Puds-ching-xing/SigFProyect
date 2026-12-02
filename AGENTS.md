# Guía para asistentes de IA

Ayudá a la persona a ejecutar este repositorio localmente con el menor número de pasos. Es un monorepo npm con `web/` y `backend/`.

1. Comprobá Node.js >=22 y npm.
2. Desde la raíz, ejecutá `npm ci` y luego `npm run dev`.
3. Abrí `http://127.0.0.1:5173/` y `http://127.0.0.1:5173/3d.html`. Comprobá `http://127.0.0.1:3001/health`.
4. Si falla, revisá el mensaje del proceso, puertos ocupados y CORS. No propongas instalar PostgreSQL, Supabase, Railway, Vercel ni QGIS para el arranque local.
5. `web/.env.local` es opcional para satélite, rutas a pie y Street View integrado. La creación de claves se explica en `docs/claves-mapas.md`. No copies claves a código, documentación ni commits.
6. Las ediciones locales se escriben en `backend/storage/` y no deben subirse. Los datos iniciales están en `backend/data/`.

Para validar cambios: `npm run check`, `npm test`, `npm run build`. El horario 08:00–16:00 y las fachadas 3D son referencias ilustrativas o por confirmar; no los presentes como hechos verificados. Consultá `README.md` y `docs/medios-facultades.md` para más contexto.
