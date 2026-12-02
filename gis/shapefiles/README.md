# Capas Shapefile

Exportadas con GDAL/ogr2ogr 3.13.3 incluido en QGIS 3.44.16 desde los GeoJSON de `backend/data/` y `web/public/`. Sistema de coordenadas: WGS84, EPSG:4326.

| Capa | Geometría | Elementos |
| --- | --- | ---: |
| edificios | Polígono | 173 |
| entradas | Punto | 24 |
| modulos | Polígono | 73 |
| sedes | Polígono | 2 |
| senderos | Línea | 298 |
| oficinas | Punto | 36 |
| espacios | Polígono (canchas y agua) | 10 |

Para abrir una capa en QGIS o ArcMap, seleccionar su `.shp` y mantener juntos los archivos `.shp`, `.shx`, `.dbf`, `.prj` y `.cpg`. El `.cpg` declara UTF-8 para nombres con acentos.

**Limitaciones de Shapefile:** los nombres de atributos se reducen a 10 caracteres, un campo de lista de módulos se convierte a texto y las observaciones de más de 254 caracteres se truncan. Los GeoJSON originales conservan los nombres y textos completos y siguen siendo la fuente de datos de la web. Estos Shapefiles son exportaciones para intercambio, no una base de datos adicional.
