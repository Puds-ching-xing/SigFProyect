# Base técnica SIG UAGRM — 02/12/2026

## Alcance
Visor web de decanaturas y vicedecanaturas. Inventario de 18 facultades y 36 fichas provisionales. Filtro por localidad para resolver el alcance ciudad/provincias sin borrar registros. Trabajo desde casa con fuentes públicas; no afirmar verificación de campo.

## Proyectos revisados
- BootLeaf: https://github.com/bmcbride/bootleaf — MIT. Lista lateral, búsqueda, capas, GeoJSON. Código inspeccionado: index.html carga Bootstrap 3.3.5 y Leaflet 0.7.7. Adoptar patrones de interacción; no copiar dependencias antiguas. Conservar licencia si se reutiliza código.
- Leaflet: https://github.com/Leaflet/Leaflet — BSD-2-Clause. Motor recomendado; seleccionar versión estable compatible al instalar y fijar lockfile.
- Leaflet-Geoman: https://github.com/geoman-io/leaflet-geoman — MIT para edición gratuita. Evaluar para mover puntos y dibujar edificios/senderos; no asumir funciones Pro gratuitas.
- qgis2web: https://github.com/qgis2web/qgis2web — GPL-2.0. Alternativa para exportar capas desde QGIS; no es nuestra aplicación base.
- uMap: https://github.com/umap-project/umap — Django y Leaflet. Referencia para importación y edición; mayor despliegue que el necesario para el primer visor.
- Rectorado 2: https://github.com/MatiusProg/sig-uagrm-rectorado-2 — referencia de modelo, códigos y flujo. No se identificó licencia de aplicación en raíz; no copiar la web. El modelo SQL sí fue compartido expresamente para usarlo.

## Arquitectura acordada e implementada
Monorepo npm: web/ usa Vite + TypeScript + Leaflet y se desplegará en Vercel. backend/ usa Express + TypeScript y se desplegará en Railway. Frontend consume únicamente la API REST /api/v1/offices. OfficeRepository desacopla el origen: GeoJSON local inicialmente y adaptador PostgreSQL/PostGIS posterior mediante DATABASE_URL. No se requiere Supabase. OpenStreetMap como mapa base con atribución y política del proveedor; satélite solo mediante proveedor autorizado. No extraer mosaicos de Google Maps.

## Datos y limitaciones
Los archivos CSV y GeoJSON originales permanecen como evidencia. Diez fichas tienen exactamente el mismo punto general de sede, no diez oficinas localizadas. No desplazar puntos arbitrariamente para fingir precisión. Mostrar agrupación y etiqueta de sede aproximada. Las 26 geometrías nulas se listan y se pueden consultar sin intentar centrar el mapa. Ninguna de las 36 oficinas está confirmada en campo. Códigos BORRADOR no son códigos definitivos del esquema común. No fijar grupo_id hasta resolver número de tema/equipo.

## Primera entrega
Mapa; capas de decanaturas y vicedecanaturas; buscador por facultad; filtros por localidad y calidad de ubicación; ficha con fuentes, contacto y precisión; tabla exportable; leyenda. Las capas de edificios/entradas/senderos se muestran solo cuando tengan geometrías reales o simuladas identificadas. Permitir completar ubicaciones desde el escritorio y exportar GeoJSON. No prometer rutas sin red topológica válida.

## Skills
Disponibles: find-skills, frontend-design, ui-ux-pro-max, systematic-debugging. No instalar paquetes de habilidades sin revisar contenido, procedencia y necesidad. Se consultó skills.sh y se lanzó búsqueda Leaflet.
