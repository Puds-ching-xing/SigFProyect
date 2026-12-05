# Atlas SIG de decanaturas y vicedecanaturas UAGRM

Proyecto web para explorar facultades, decanaturas y vicedecanaturas en un mapa 2D y una vista 3D. Incluye API local, datos GeoJSON y rutas peatonales. Las ubicaciones de oficinas son referencias de facultad o módulo; no representan puertas verificadas.

La construcción de la maqueta interior de FICCT a partir de los croquis del equipo se explica en [Cómo se convierte un dibujo en la maqueta 3D](docs/maqueta-ficct-desde-dibujos.md).

El recorrido interior de Politécnica, construido desde fotografías y el directorio de sus módulos, se describe en [Maqueta de Politécnica](docs/maqueta-politecnica.md).

El punto de Tecnología y el recorrido hacia decanato en primer piso se describen en [Maqueta de FCET](docs/maqueta-fcet.md).

Los recorridos de planta baja hacia decanato y vicedecanato de Ciencias Contables se explican en [Maqueta de Contables](docs/maqueta-contables.md).

El recorrido de Humanidades, con tres niveles, puente entre bloques y curichi como referencia, se describe en [Maqueta de Humanidades](docs/maqueta-humanidades.md).

La distribución en L y el pasillo de Ciencias Jurídicas se describen en [Maqueta de Jurídicas](docs/maqueta-juridicas.md).

## Ejecutar en local

Requisitos: **Node.js 22 o superior**, npm y conexión a Internet para los mapas base. En Windows, abrir PowerShell en la carpeta clonada:

```powershell
npm ci
npm run dev
```

Abrir **http://127.0.0.1:5173/** para el atlas y **http://127.0.0.1:5173/3d.html** para el 3D. La API escucha en **http://127.0.0.1:3001/health**. Los dos servidores se inician con el mismo comando. No hace falta instalar QGIS, PostgreSQL ni Supabase para probar la web.

Para comprobar el proyecto:

```powershell
npm run check
npm test
npm run build
```

## Configuración opcional

El proyecto funciona sin crear archivos `.env`. En ese caso muestra mapas de calles y guarda las ediciones locales en `backend/storage/`, carpeta ignorada por Git.

- Para imagen satelital y rutas a pie, copiar `web/.env.example` a `web/.env.local` y completar `VITE_MAPTILER_KEY` con una clave propia de MapTiler. Reiniciar `npm run dev`.
- Para Street View integrado, completar `VITE_GOOGLE_MAPS_EMBED_KEY` en el mismo archivo. Es opcional y puede requerir facturación en Google Maps Platform.
- Si se cambia el puerto de la API, configurar `VITE_API_URL` en `web/.env.local`.
- `backend/.env.example` documenta configuración avanzada de API y despliegue. No es necesaria para el desarrollo local.

### Cuentas y permisos

El atlas se puede consultar sin cuenta. Para crear el administrador único, crear `backend/.env` (ignorado por Git) con sus credenciales:

```dotenv
SIG_BOOTSTRAP_USER=administrador
SIG_BOOTSTRAP_PASSWORD=una-contrasena-propia-de-12-o-mas-caracteres
```

Reiniciar `npm run dev` y pulsar **Ingresar**. Si no existe un administrador, estas credenciales crean uno; si el usuario ya existe con esa misma contraseña, se promueve a administrador. Solo puede existir uno. Los visitantes pueden crear su propia cuenta desde el cuadro de acceso y guardar oficinas favoritas. El editor corrige fichas, pero no gestiona usuarios. Tras iniciar sesión, el administrador ve **Administrar usuarios** en la esquina superior derecha: puede listar y buscar cuentas, crear visitantes o editores, cambiar sus roles, restablecer contraseñas, activar, desactivar y eliminar cuentas. Su propia cuenta está protegida. Las contraseñas se derivan con `scrypt` y no se pueden consultar; un restablecimiento revoca las sesiones de esa cuenta. Las cuentas locales y favoritos se guardan en `backend/storage/usuarios.json`, fuera de Git. Retirar `SIG_BOOTSTRAP_PASSWORD` de `.env` después de crear la cuenta inicial evita mantener esa contraseña en la configuración.

Para desplegar con `DATABASE_URL`, ejecutar `npm run db:migrate -w backend` y `npm run db:seed -w backend` antes de iniciar la API. La migración crea las tablas PostGIS del atlas, `sig_usuario`, `sig_sesion` y `sig_favorito`, y limita el rol administrador a una cuenta. Configurar `SIG_BOOTSTRAP_USER` y `SIG_BOOTSTRAP_PASSWORD` en el backend para crearla o promover una cuenta existente cuya contraseña coincida. `CORS_ORIGINS` debe contener la URL pública exacta del frontend. Las variables `SIG_BOOTSTRAP_*` y `DATABASE_URL` pertenecen al backend y nunca a `VITE_*`. En Vercel, configurar `VITE_MAPTILER_KEY` y `VITE_GOOGLE_MAPS_EMBED_KEY` para Production y crear un nuevo despliegue: Vite incorpora esos valores durante la compilación. El frontend y el backend pueden publicarse en Vercel y Railway respectivamente; la base PostgreSQL/PostGIS puede estar en Railway o Supabase, usando **una sola** como origen de datos.

Permisos: el visitante ve fichas, capas, rutas y exportaciones, con o sin cuenta. El editor autenticado corrige atributos, URL de fotos y coordenadas de oficinas. El administrador también puede editar fichas y es el único que gestiona cuentas. El código, tipo de oficina y número de grupo no se cambian desde el formulario. [Plan y matriz de permisos](docs/roles-edicion-cartografia.md).

**Nunca subir** `.env`, `.env.local`, tokens ni claves privadas. Las variables `VITE_*` se incorporan al navegador y no son secretas; restringir las claves en el proveedor.

Si el equipo necesita crear o configurar estas dos claves, seguir [la guía de MapTiler y Google Maps Embed](docs/claves-mapas.md). Si ya tienen claves, pueden reutilizarlas sin crear proyectos nuevos.

## Dónde está cada cosa

La organización por aplicaciones y las capas internas de la API están resumidas en [Arquitectura del atlas](docs/arquitectura.md).

| Ruta | Uso |
| --- | --- |
| `web/` | Vite + TypeScript; Leaflet 2D y MapLibre 3D. |
| `web/public/` | Fotos optimizadas y GeoJSON adicional para el visor. |
| `backend/` | API Express, datos de oficinas y capas cartográficas. |
| `backend/data/oficinas.geojson` | Inventario inicial de 36 oficinas. |
| `backend/data/layers/` | Capas de sedes, módulos, edificios, senderos, jardines, servicios y accesos. |
| `gis/shapefiles/` | Exportación Shapefile de las siete capas para QGIS o ArcMap. |
| `docs/` | Fuentes, límites de precisión e instrucciones técnicas. |
| `AGENTS.md` | Guía de arranque para asistentes de IA. |

El horario **08:00–16:00** es una referencia del proyecto **por confirmar**, no un horario oficial verificado. Las fachadas y alturas del 3D son ilustrativas. Algunas fotos son referencias aportadas y dos fueron editadas con IA; ver `docs/medios-facultades.md`.

Las capas complementarias muestran 22 áreas verdes, dos baños y dos bibliotecas cartografiadas públicamente en OpenStreetMap. El equipo añadió referencias puntuales para tres jardineras, cuatro ubicaciones de baños, el Módulo de Servicios 1 y los extintores de FICCT. Los puntos FICCT indican planta baja más cuatro pisos en una sola ficha porque comparten posición vertical. Los restantes accesos y extintores siguen como referencias de sede o módulo pendientes de verificación. Ver `docs/infraestructura-complementaria.md`.

## Capas para QGIS o ArcMap

Abrir los archivos `.shp` de `gis/shapefiles/`; los `.shx`, `.dbf`, `.prj` y `.cpg` deben permanecer junto a cada `.shp`. Las capas están en WGS84 (EPSG:4326). Son exportaciones de los GeoJSON que usa la aplicación. Shapefile limita los nombres de campos a 10 caracteres y los textos a 254 caracteres; para atributos íntegros usar los GeoJSON originales.

## Si algo no abre

1. Confirmar `node --version` (22 o superior) y ejecutar `npm ci` en la **raíz**, no dentro de `web/`.
2. Confirmar que `http://127.0.0.1:3001/health` responde. Si el puerto 3001 está ocupado, cerrar el proceso anterior o configurar otro puerto y `VITE_API_URL`.
3. Si el mapa base está vacío, revisar la conexión a Internet. El atlas puede arrancar sin claves, pero los mosaicos se descargan en línea.
4. Si se copiaron archivos `.env`, comprobar que `CORS_ORIGINS` incluye exactamente el origen abierto en el navegador (`localhost` o `127.0.0.1`).

## Publicación posterior

El código está en GitHub. El frontend y el backend se construyen desde la raíz del monorepo con `vercel.json` y `railway.json`; Railway usa el `Dockerfile` raíz. Una publicación funcional requiere `VITE_API_URL` en Vercel, `CORS_ORIGINS` en Railway y `DATABASE_URL` hacia PostgreSQL/PostGIS. Ver `docs/uso-y-despliegue.md`. El arranque local no depende de esos servicios.

El recorrido de planta baja de Hábitat, Diseño y Arte se describe en [Maqueta de Hábitat](docs/maqueta-habitat.md).

El conjunto de Salud Humana, con aulas, oficinas, ascensor y paso cubierto, se describe en [Maqueta de Salud](docs/maqueta-salud.md).

El edificio de tres niveles y jardín lateral de Veterinaria se describe en [Maqueta de Veterinaria](docs/maqueta-veterinaria.md).

Los recorridos separados del decanato y vicedecanato de Económicas se describen en [Maqueta de Económicas](docs/maqueta-economicas.md).

