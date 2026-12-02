# Uso y despliegue

## Local
Desde la raíz: npm install y npm run dev. Abrir http://127.0.0.1:5173. Seleccionar oficina > Editar datos y ubicación. Completar datos, escribir coordenadas o elegir un punto en el mapa, seleccionar precisión y guardar. Quitar coordenadas conserva la oficina como pendiente. La API local escucha solo en 127.0.0.1. Los cambios se guardan en backend/storage/oficinas.geojson, separado del inventario original. Exportar GeoJSON descarga solo lo filtrado. Respaldar ese archivo antes de cambiar de equipo.

## QGIS
Abrir gis/SIG-UAGRM.qgz. Oficinas en WGS84; edificios, entradas y senderos en GeoPackage editable. Las oficinas con geometría nula aparecen en la tabla, no en el mapa. Las 10 referencias iniciales de sede están superpuestas porque no identifican puertas. Dibujar infraestructura en las capas GeoPackage y completar estado/fuente. Después ejecutar con el Python de QGIS: scripts/export_qgis.py. Exporta infraestructura a backend/data/layers. scripts/prepare_qgis.py regenera el proyecto sin reemplazar los GeoPackage existentes. Recargar la web para ver las capas exportadas. El formulario web guarda oficinas; QGIS se usa para infraestructura. No hay sincronización bidireccional automática de ediciones de oficinas hechas en QGIS.

## Railway
Root Directory backend. Dockerfile y railway.json incluidos. NODE_ENV=production (ya en Docker), PORT asignado por Railway. Configurar CORS_ORIGINS=https://DOMINIO-VERCEL y ADMIN_TOKEN con una clave larga aleatoria. Crear volumen persistente en /data y DATA_DIR=/data. Sin ADMIN_TOKEN, producción es de solo lectura. La clave se escribe en el formulario de edición, no se guarda en navegador ni se incorpora al frontend. No compartirla con visitantes. El almacenamiento actual es un archivo con escritura serializada y reemplazo atómico: usar una sola réplica. Respaldar volumen. PostgreSQL/PostGIS es la evolución para varios usuarios/réplicas, todavía no implementada.

## Vercel
Root Directory web. Vite, build npm run build, dist. VITE_API_URL=https://DOMINIO-RAILWAY. Reconstruir frontend después de cambiar variable. Nunca poner ADMIN_TOKEN o DATABASE_URL en VITE_*. Los previews requieren agregar su origen exacto a CORS_ORIGINS o usar solo lectura desde el dominio autorizado.

## Verificación
npm run check; npm test; npm run build; npm run test:e2e. E2E usa Chrome instalado, API en 3101 y web en 5180; datos aislados en tmp/e2e-storage. No modifica inventario original ni las ediciones locales.

## Límites de datos
Actualizado:36 fichas con17 referencias facultativas/módulos. 73polígonos UAGRM,2sedes,173edificios OSM,24entradas y298tramos. Ninguna puerta de oficina verificada en campo. Ver docs/georreferenciacion-2026-12-02.md. Las 36 fichas muestran 08:00–16:00 como horario de referencia solicitado para el proyecto, explícitamente por confirmar; no representa un horario oficial verificado. Fotos y puertas pendientes no se generan como hechos. Coordenadas simuladas deben etiquetarse. El mapa base requiere internet. La ruta peatonal integrada debe comprobarse en el despliegue final.

## PostgreSQL/PostGIS (adaptador añadido)
La API selecciona PostgresOfficeRepository cuando DATABASE_URL está definida. La instancia debe tener PostGIS disponible. Conectar una base propia y ejecutar desde backend: npm run db:migrate y npm run db:seed (variables cargadas en el entorno). La carga inicial no sobreescribe oficinas existentes. Luego npm run build y npm start. Capas en sig_capa, oficinas en sig_oficina, historial transaccional en sig_historial. Las tablas usan un esquema interno propio; no son todavía un importador del modelo compartido de Rectorado2. No se debe ejecutar automáticamente su SQL Supabase en esta base.

Este adaptador se compiló; su integración real requiere DATABASE_URL de una instancia con PostGIS. PostgreSQL16 local existe pero no se encontraron archivos de extensión PostGIS. No se alteraron otras bases locales. Sin DATABASE_URL continúa el almacenamiento local funcional. Railway: el adaptador de DB no requiere volumen de archivos si los datos se cargaron en PostgreSQL; las escrituras continúan protegidas por ADMIN_TOKEN.

### Verificación espacial local
La migración y operaciones ST_GeomFromGeoJSON/ST_AsGeoJSON/ST_SRID se probaron en PostgreSQL embebido PGlite con extensión PostGIS experimental, aislado en memoria:36registros,SRID4326,puntos nulos y migración repetible. Esta prueba valida SQL espacial básico; no sustituye la comprobación del driver pg,red,TLS,permisos y persistencia de una instancia Railway real. El entorno embebido solo es dependencia de pruebas, no de producción.
## Edición con claves personales

Ejecutá `node scripts/crear-clave.mjs nombre editor` en una terminal privada para cada integrante que edite. Entregale su clave y colocá únicamente los registros con el hash en la variable del backend `SIG_CUENTAS`, como un arreglo JSON. Reiniciá la API después de agregar o revocar una clave. El visor pide la clave al guardar y la lectura del mapa es pública. El rol lector recibe 403 si intenta guardar. En producción, dejá ADMIN_TOKEN sin configurar si querés que toda modificación quede asociada a una persona.

Aplicá de nuevo la migración antes de actualizar una instalación PostgreSQL existente. Agrega la columna actor al historial. La auditoría persistente por usuario requiere PostgreSQL. La edición local de desarrollo sigue habilitada para la demostración.

## Plano académico

Abrí `docs/plano-decanaturas.pdf` para imprimir el plano de módulos y el inventario de oficinas. Para regenerarlo desde las capas del repositorio, ejecutá `python scripts/plano_academico.py` con matplotlib instalado. La edición local del visor se guarda aparte de esas capas.
