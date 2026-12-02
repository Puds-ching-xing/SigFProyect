# Corrección de georreferenciación — 02/12/2026

## Fuente prioritaria
https://www.uagrm.edu.bo/udigital/localizacion y su archivo público https://www.uagrm.edu.bo/js/localizacion.js. Se extrajeron literales de datos mediante el parser TypeScript, sin ejecutar el código remoto. Contiene 73 polígonos de elementos/módulos y 2 perímetros de sede. Los arrays son latitud-longitud; se convirtieron a longitud-latitud en GeoJSON. Los centros proceden de center; algunas etiquetas HTML contienen coordenadas copiadas de otro módulo y no se usaron como coordenadas.

## Referencias para oficinas
- FICCT: 236, U-Digital y página facultativa.
- Politécnica: 212; también tiene 202 y laboratorios 215. Documentación del decanato respalda 212.
- Contables: 214 en U-Digital; Google marca sector 213. Se conserva conflicto en ficha.
- Humanidades: 262 como referencia de contacto; también 254 y 263. Su mapa general Google apunta al 254.
- Salud Humana: 272 como contacto; otros módulos de Salud son 250,280,282. No confundir facultad con cada edificio.
- Veterinarias: 228 edificio central.
- Farmacia/Bioquímica: 291; se descartó el marcador incrustado que ahora corresponde a Posgrado en Campus.
- Tecnología y Económicas: 244, etiquetado oficialmente Oficinas Tecnología–Económicas. Tecnología también tiene edificio225 y laboratorios224. Económicas publica255,264,265. Un convenio2022 menciona decanatoFCEE244, por lo que se conserva como referencia con actualidad pendiente.
- Jurídicas: módulo185, contacto oficial y marcador Google del mismo sector; polígono OSM.
- Hábitat y Agrícolas: marcadores enlazados por sus páginas oficiales; sedes externas a Ciudad Universitaria.
- Seis integrales: marcadores publicados en páginas oficiales de Camiri,Montero,Yapacaní,SanIgnacio,Vallegrande,SanJulián.

36 fichas,17 coordenadas distintas por referencia facultativa o módulo. Decanatura y vicedecanatura de una misma facultad no se separaron artificialmente. No se ha confirmado puerta/piso de cada oficina. Las referencias de mapas y edificios NO constituyen levantamiento de campo.

## Cartografía complementaria
OSM API /api/0.6/map dentro de perímetros UAGRM:173 contornos de edificios,298 tramos peatonales/servicio y24 entradas/portones. Fuente original campus.osm archivada. Atribución © OpenStreetMap contributors, ODbL. La conectividad topológica para cálculo de rutas no está certificada.

## Archivos
- backend/data/layers/modulos.geojson y sedes.geojson: fuente UAGRM.
- backend/data/layers/edificios.geojson,entradas.geojson,senderos.geojson: OSM.
- investigacion_uagrm/oficinas-georreferenciadas-fuentes.csv: relación de las36 fichas con sus fuentes.
- investigacion_uagrm/oficinas-antes-correccion.geojson: respaldo anterior.
- gis/SIG-UAGRM.qgz: proyecto actualizado.
- scripts/prepare_qgis.py: prepara proyecto y GeoPackage inicial.
- scripts/export_qgis.py: exporta ediciones de los GeoPackage OSM hacia la API. Guardar las ediciones en QGIS antes de ejecutarlo y recargar web después.

## Proyecto anterior
proyecto.pdf,86páginas: monitoreo infantil/geocercas. Sirve como referencia de índice, UML, arquitectura y persistencia espacial. Sus actores,casos de uso y alertas no se incorporan como requisitos del actual tema9. No contiene inventario de módulos universitarios.
