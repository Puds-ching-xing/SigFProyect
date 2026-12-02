# Auditoría de alcance y brechas — 02/12/2026

## Objetivo de nuestro tema 9
Localizar y consultar decanaturas y vicedecanaturas de las facultades UAGRM, relacionando oficina, facultad, módulo/edificio y sede. El título delimita Santa Cruz de la Sierra y la lista incluye18facultades, seis integrales de provincias: mantenerlas diferenciadas hasta confirmación de alcance. No presentar referencias de módulos como puertas verificadas.

## Evidencia de requisitos
Consigna PROYECTO DE SIG2026: plano y aplicación web; puntos,líneas,polígonos; digitalización,atributos,cálculo de superficies y clasificación; leyenda y tabla. No especifica en el tema9 cuentas de estudiantes, alertas o seguimiento. Puntos21y22 están enumerados como temas separados: pedir confirmación si también se evalúan para todos los grupos, sin asumir que están excluidos.

## Qué tomar de las referencias
Rectorado2: separación sede/edificio/unidad/ambiente, códigos compartidos, WGS84, superficies en metros, migraciones, fotos con procedencia, cuentas privadas de edición. Su arquitectura es una propuesta; su mapa aún figuraba por definir en el documento revisado. No se verificó su aplicación desplegada. El SQL completo depende de funciones de Supabase Auth/Storage y pgRouting; no ejecutarlo directamente en Railway sin adaptar y revisar dependencias.

proyecto.pdf: estructura académica (problema,objetivos,requisitos,actores,casos de uso,arquitectura,UML,diseño de datos,pruebas,conclusiones). Su tema real es monitoreo infantil: ni ReactNative ni geocercas ni alertas se convierten en requisitos nuestros por estar en ese PDF. El documento describe un sistema; no se ha auditado su código ni su despliegue.

## Matriz de entrega
| Necesidad | Estado real | Trabajo pendiente |
|---|---|---|
| Oficinas y facultades |36fichas,18facultades | Confirmar cobertura ciudad/provincias |
| Ubicación de módulo |17referencias distintas,fuentes conservadas | Confirmar puertas,pisos y referencias interiores |
| Capas |73polígonos UAGRM,2sedes,173edificios OSM,24entradas,298tramos | Revisión y selección de infraestructura relevante |
| Edición de atributos | Web y guardado en archivo implementados | Conectar PostgreSQL/PostGIS |
| Clasificación |Decanatura/vicedecanatura,ambientes administrativos | Alinear catálogos con modelo compartido |
| Superficies/longitudes | Cálculo elipsoidal WGS84 incorporado | Revisar geometrías inválidas antes de medirlas |
| Leyenda y tabla | Implementadas | Plano final con escala,norte,fuentes,fecha y tabla |
| Datos alfanuméricos | Fuentes,autoridades,contactos y observaciones | Servicios,horarios,fotos y pisos faltantes |
| Persistencia | Archivo atómico,una réplica y volumen | PostgreSQL/PostGIS real,migraciones y respaldo |
| Acceso de edición |Token administrador en producción | Si se necesita equipo:cuentas individuales,roles admin/editor y auditoría |
| Integración |Convenciones documentadas | Resolver grupo_id,códigos y mapeo al modelo común |
| Calidad |Pruebas API y navegador | Validación geográfica,fuentes y prueba de despliegue |
| Documentación |Guías técnicas y fuentes | Memoria académica,casos de uso y evidencias finales |

## Orden de terminación
1. Completar operaciones SIG y destacar oficina↔módulo; validar geometrías y mantener fuentes.
2. Cerrar modelo relacional y compatibilidad con esquema común; conectar PostgreSQL/PostGIS, sin duplicar todo el universo de otros grupos.
3. Completar ficha útil de cada oficina:servicios,contacto,fotos,piso/puerta o indicación de pendiente. Simulados identificados.
4. Generar plano con leyenda,tabla,escala,norte y fuentes; memoria académica centrada en nuestro tema.
5. Publicar API y frontend con prueba de lectura/edición/persistencia. Confirmar antes del cierre si21y22son transversales.

## Criterio de terminado
Un visitante encuentra la facultad,elige decanatura/vicedecanatura,ve el edificio y la precisión real,consulta servicios/contacto y referencias disponibles. El equipo actualiza datos con trazabilidad y los cambios persisten. El plano y la tabla corresponden al mismo inventario. Los vacíos de datos y las fuentes están visibles. La compilación y las pruebas pasan y se comprueba el despliegue. Hoy todavía no se cumple todo este criterio.

## Resultado de la revisión geométrica
{
  "modulos": {
    "validas": 73,
    "invalidas": 0,
    "reparadas": 13
  },
  "sedes": {
    "validas": 2,
    "invalidas": 0,
    "reparadas": 0
  },
  "edificios": {
    "validas": 173,
    "invalidas": 0,
    "reparadas": 0
  },
  "senderos": {
    "validas": 298,
    "invalidas": 0,
    "reparadas": 0
  }
}
Originales conservados y reparaciones registradas por elemento. El cálculo es elipsoidal WGS84. El área representa el contorno del módulo, no el tamaño de cada oficina.

Planilla de pendientes: investigacion_uagrm/pendientes-por-oficina.csv.
