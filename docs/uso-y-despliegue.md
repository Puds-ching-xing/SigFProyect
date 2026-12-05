# Uso y despliegue

## Local
Desde la raíz: `npm ci` y `npm run dev`. Abrir http://127.0.0.1:5173. El visitante consulta sin cuenta. Para editar, crear la primera cuenta según el README, pulsar **Ingresar** y seleccionar una oficina > **Editar datos y ubicación**. Completar los atributos permitidos, escribir coordenadas o elegir un punto en el mapa, seleccionar precisión y guardar. Quitar coordenadas conserva la oficina como pendiente. La API local escucha solo en 127.0.0.1. Las oficinas y cuentas locales se guardan en `backend/storage/`, separado del inventario original y excluido de Git. Exportar GeoJSON descarga solo lo filtrado. Respaldar ese directorio antes de cambiar de equipo.

## QGIS
Abrir gis/SIG-UAGRM.qgz. Oficinas en WGS84; edificios, entradas y senderos en GeoPackage editable. Las oficinas con geometría nula aparecen en la tabla, no en el mapa. Las 10 referencias iniciales de sede están superpuestas porque no identifican puertas. Dibujar infraestructura en las capas GeoPackage y completar estado/fuente. Después ejecutar con el Python de QGIS: scripts/export_qgis.py. Exporta infraestructura a backend/data/layers. scripts/prepare_qgis.py regenera el proyecto sin reemplazar los GeoPackage existentes. Recargar la web para ver las capas exportadas. El formulario web guarda oficinas; QGIS se usa para infraestructura. No hay sincronización bidireccional automática de ediciones de oficinas hechas en QGIS.

## Railway
Usar **este mismo repositorio** con Root Directory `/` (raíz). El `Dockerfile` y `railway.json` de la raíz instalan desde el único `package-lock.json` versionado y compilan solo `backend/`. `PORT` lo asigna Railway. Definir `CORS_ORIGINS=https://DOMINIO-VERCEL` (sin barra final), `DATABASE_URL` de una base PostgreSQL con PostGIS y `SIG_BOOTSTRAP_USER`/`SIG_BOOTSTRAP_PASSWORD` para el administrador único. El contenedor ejecuta migraciones y carga inicial antes de iniciar la API. `GET /health` debe responder `{"status":"ok"}`. Si ya existe un usuario con ese nombre y la misma contraseña, se promueve a administrador; las cuentas restantes conservan sus roles. La contraseña inicial se puede retirar de la configuración después de la promoción.

La base debe ser **una sola**: un servicio PostgreSQL con PostGIS en Railway o una base Supabase con PostGIS habilitado. El PostgreSQL predeterminado de Railway no incluye necesariamente PostGIS; comprobarlo o elegir una plantilla PostGIS. Supabase normalmente instala PostGIS en el esquema `extensions`; las conexiones de esta API usan `search_path=public,extensions`. No usar el SQL de otro grupo sin adaptar: este proyecto tiene sus propias migraciones. El frontend nunca recibe `DATABASE_URL` ni claves de administración.

Alternativa temporal sin PostgreSQL: no definir `DATABASE_URL`, crear un volumen persistente en Railway, montar `/data` y definir `DATA_DIR=/data`. Las cuentas y oficinas se guardan allí. Usar **una sola réplica** y respaldar el volumen. Para varios editores y despliegues continuos es preferible PostgreSQL/PostGIS.

## Vercel
Usar **el mismo repositorio** con Root Directory `/` (raíz). El `vercel.json` de la raíz instala con `npm ci`, compila solo `web/` y publica `web/dist`. Configurar `VITE_API_URL=https://DOMINIO-RAILWAY` y, si se usan, las claves públicas de mapas según `docs/claves-mapas.md`. Reconstruir el frontend después de cambiar una variable `VITE_*`. Nunca poner `DATABASE_URL` ni `SIG_BOOTSTRAP_PASSWORD` en `VITE_*`. Cada dominio preview desde el que se quiera editar debe agregarse a `CORS_ORIGINS` en Railway.

El despliegue conectado a GitHub está en `https://sig-atlas-web-alpha.vercel.app/` y la API en `https://sig-uagrm-api-production.up.railway.app/`. Vercel usa el equipo `SigFProyect` de la cuenta de puchisin y sigue la rama `main` de `Puds-ching-xing/SigFProyect`. Railway aún aloja la API en el proyecto `nutrisalud` de bbop58; Supabase aloja la base PostgreSQL/PostGIS. `CORS_ORIGINS` incluye el dominio nuevo. El despliegue anterior en `https://sig-atlas-web.vercel.app/` sigue disponible mientras se termina la transición. `.vercelignore` evita enviar el material local que el frontend no necesita.

## Verificación
npm run check; npm test; npm run build; npm run test:e2e. E2E usa Chrome instalado, API en 3101 y web en 5180; datos aislados en tmp/e2e-storage. No modifica inventario original ni las ediciones locales.

## Límites de datos
Actualizado:36 fichas con17 referencias facultativas/módulos. 73polígonos UAGRM,2sedes,173edificios OSM,24entradas y298tramos. Ninguna puerta de oficina verificada en campo. Ver docs/georreferenciacion-2026-12-02.md. Las 36 fichas muestran 08:00–16:00 como horario de referencia solicitado para el proyecto, explícitamente por confirmar; no representa un horario oficial verificado. Fotos y puertas pendientes no se generan como hechos. Coordenadas simuladas deben etiquetarse. El mapa base requiere internet. La ruta peatonal integrada debe comprobarse en el despliegue final.

## PostgreSQL/PostGIS (adaptador añadido)
La API selecciona `PostgresOfficeRepository` y `PostgresUserStore` cuando `DATABASE_URL` está definida. La instancia debe tener PostGIS disponible. En Railway, el arranque del contenedor ejecuta `db:migrate:production` y `db:seed:production` automáticamente antes de `npm start`; si falla, el proceso no arranca y los logs muestran el error. La carga inicial no sobreescribe oficinas existentes. Oficinas en `sig_oficina`, capas en `sig_capa`, historial de oficinas en `sig_historial`, usuarios de los tres roles en `sig_usuario` y sesiones en `sig_sesion`. La migración `003_admin.sql` impide que haya dos administradores. Las tablas usan un esquema interno propio; no son un importador del modelo compartido de Rectorado2.

La integración real con un servicio externo aún requiere comprobar red, TLS, permisos y persistencia usando su `DATABASE_URL`. Sin esa variable continúa el almacenamiento de archivos funcional. Con PostgreSQL/PostGIS no hace falta volumen para oficinas ni cuentas.

### Verificación espacial local
La migración y operaciones ST_GeomFromGeoJSON/ST_AsGeoJSON/ST_SRID se probaron en PostgreSQL embebido PGlite con extensión PostGIS experimental, aislado en memoria:36registros,SRID4326,puntos nulos y migración repetible. Esta prueba valida SQL espacial básico; no sustituye la comprobación del driver pg,red,TLS,permisos y persistencia de una instancia Railway real. El entorno embebido solo es dependencia de pruebas, no de producción.
## Edición con cuentas

El rol **Visitante** consulta sin cuenta. El rol **Editor autorizado** inicia sesión con usuario y contraseña; su token de sesión se conserva en `sessionStorage` de la pestaña, caduca a las ocho horas y se revoca al salir. Un editor puede crear o desactivar otras cuentas editoras; el sistema impide desactivar el último editor activo. No hay registro público. La API comprueba la sesión para cada escritura, aunque la interfaz oculte el botón de edición.

## Plano académico

Abrí `docs/plano-decanaturas.pdf` para imprimir el plano de módulos y el inventario de oficinas. Para regenerarlo desde las capas del repositorio, ejecutá `python scripts/plano_academico.py` con matplotlib instalado. La edición local del visor se guarda aparte de esas capas.
