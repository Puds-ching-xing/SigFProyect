# PUDS: ocho casos de uso del atlas SIG

**Tema asignado:** localización de decanaturas y vicedecanaturas de las facultades UAGRM (tema 9).  
**Estado:** propuesta de ampliación de requisitos, 4 de diciembre de 2026. CU03 y CU04 cuentan con una primera implementación de login y cuentas editoras; CU05, CU07 y CU08 aún no son flujos completos de edición.  
**Actores:** visitante (estudiante, docente o público; consulta sin cuenta) y editor autorizado (cuenta con acceso de mantenimiento). Un proveedor de mapas o rutas es un sistema externo, no un rol humano.

## Alcance y relación con el informe del equipo

El informe *Informe PUDS - Atlas SIG UAGRM.docx* ya define siete casos: búsqueda (CU01), ficha (CU02), capas 2D (CU03), vista 3D (CU04), ruta (CU05), actualización de ficha (CU06) y exportación (CU07). Se conservan como funciones del producto. Para documentar **ocho procesos principales** que incluyan los requisitos nuevos, la búsqueda, ficha, capas, vista 3D y exportación se agrupan en un caso de exploración; la ruta conserva uno propio. La actualización de ficha se desglosa en digitalización y edición de atributos. Los restantes casos cubren acceso, usuarios, superficie y clasificación. Este documento propone una **nueva numeración**; antes de sustituir la del informe, el equipo debe actualizar sus diagramas y referencias cruzadas.

La consigna *PROYECTO DE SIG 2026-2*, página 1, exige plano y aplicación web, puntos, líneas, polígonos, digitalización, edición de atributos, cálculo de superficies, clasificación de ambientes, leyenda y tabla. Los roles y el inicio de sesión son una ampliación solicitada por el equipo; no figuran expresamente en el tema 9. El documento *proyecto.pdf* es un ejemplo de estructura PUDS de otro tema, no una fuente de requisitos funcionales para este atlas.

| ID nuevo | Caso de uso | Actor principal | Prioridad | Relación con el informe actual |
| --- | --- | --- | --- | --- |
| CU01 | Explorar y consultar decanaturas y vicedecanaturas | Visitante | Alta | Reúne CU01, CU02, CU03, CU04 y CU07 |
| CU02 | Obtener una ruta peatonal hacia la oficina | Visitante | Alta | Corresponde al CU05 |
| CU03 | Iniciar y cerrar sesión | Editor autorizado | Media | Nuevo |
| CU04 | Gestionar usuarios y permisos | Editor autorizado | Media | Nuevo |
| CU05 | Digitalizar entidades geográficas | Editor autorizado | Alta | Separa geometría del CU06 |
| CU06 | Editar atributos de oficinas y capas | Editor autorizado | Alta | Amplía el CU06 |
| CU07 | Calcular superficies de polígonos | Editor autorizado | Media | Nuevo; complementa el plano |
| CU08 | Clasificar ambientes | Editor autorizado | Media | Nuevo; complementa la ficha |

## CU01. Explorar y consultar decanaturas y vicedecanaturas

**Propósito:** encontrar la facultad y distinguir su decanatura de su vicedecanatura, con una ficha y una referencia cartográfica comprensible. **Precondición:** inventario y capas disponibles. **Disparador:** el visitante abre el atlas.

**Flujo principal:** (1) Busca la facultad o filtra por localidad y tipo de oficina. (2) El sistema muestra resultados en mapa y tabla. (3) Selecciona una oficina y consulta nombre, módulo/sede, piso, horario, contacto, fotografía, fuente y precisión, cuando existan. (4) Activa capas pertinentes y, si desea, la vista 3D. (5) Puede exportar la selección a GeoJSON.

**Alternativas:** sin coincidencias se muestra un estado vacío; si no hay posición de puerta verificada, se indica que el punto es una referencia de módulo o facultad; si dos oficinas comparten punto, permanecen como fichas independientes; si falta WebGL o mapa satelital, continúa la consulta 2D. **Poscondición:** se conoce el destino y la calidad de su ubicación. **Criterio de aceptación:** filtros, tabla, mapa y ficha se refieren al mismo código de oficina; las carencias de datos no se presentan como hechos confirmados.

## CU02. Obtener una ruta peatonal hacia la oficina

**Propósito:** orientar al visitante desde su ubicación actual o un origen elegido hacia la referencia disponible de la oficina. **Precondición:** destino con coordenadas y proveedor de rutas disponible. **Disparador:** pulsa «Cómo llegar» en una ficha.

**Flujo principal:** (1) Autoriza la ubicación o marca un origen manual. (2) El sistema solicita una ruta peatonal. (3) Muestra trazado, distancia, duración estimada e instrucciones. (4) Advierte cuando el último tramo o la puerta son aproximados. **Alternativas:** permiso denegado → origen manual; sin cobertura, clave o ruta → error claro sin fingir un recorrido; origen fuera del campus → se distingue ruta externa de tramos internos aproximados. **Poscondición:** ruta visible o motivo de indisponibilidad. **Criterio de aceptación:** la ruta termina en el punto documentado y nunca se presenta una puerta no verificada como exacta.

## CU03. Iniciar y cerrar sesión

**Propósito:** identificar a quien accede a funciones restringidas. **Precondición:** cuenta activa creada por otro editor autorizado o mediante la cuenta inicial. **Disparador:** el usuario abre «Ingresar».

**Flujo principal:** (1) Ingresa credenciales. (2) El servidor las verifica y entrega una sesión. (3) La interfaz muestra el rol y sus acciones permitidas. (4) Al cerrar sesión se invalida el acceso. **Alternativas:** credenciales erróneas, cuenta deshabilitada o sesión caducada → denegar operaciones protegidas sin cambiar datos. **Poscondición:** sesión válida o cerrada. **Criterio de aceptación:** el servidor comprueba autenticación en cada escritura; ocultar un botón no sustituye esa comprobación. El visitante puede consultar CU01 y CU02 sin cuenta si el equipo mantiene el atlas público.

## CU04. Gestionar usuarios y permisos

**Propósito:** permitir cuentas para editores autorizados, manteniendo la consulta pública para visitantes. **Precondición:** editor autorizado autenticado. **Disparador:** abre «Usuarios».

**Flujo principal:** (1) Lista cuentas editoras. (2) Crea, deshabilita o reactiva una cuenta. (3) Puede restablecer su contraseña; las sesiones anteriores quedan revocadas. (4) El sistema guarda el cambio. **Alternativas:** identificador duplicado → rechazar; último editor activo → impedir deshabilitarlo; visitante intenta escribir → acceso denegado. **Poscondición:** permisos efectivos actualizados. **Criterio de aceptación:** un visitante no puede ejecutar CU04 a CU08 mediante la API; un editor autenticado sí puede realizar las funciones implementadas. No existe registro público.

## CU05. Digitalizar entidades geográficas

**Propósito:** registrar o corregir geometrías relacionadas con las oficinas: puntos de referencia/acceso, líneas de senderos y polígonos de edificios o ambientes. **Precondición:** editor autorizado autenticado y capa editable seleccionada. **Disparador:** elige «Dibujar» o «Mover geometría».

**Flujo principal:** (1) Selecciona tipo de entidad y capa. (2) Dibuja o desplaza la geometría sobre el mapa. (3) Asocia código de oficina, módulo, sede y fuente. (4) El sistema valida tipo, coordenadas WGS84 y geometría, guarda versión y actualiza el mapa. **Alternativas:** geometría inválida o fuera de la zona admitida → solicitar corrección; ubicación aproximada → registrar nivel de precisión, nunca inventar puerta. **Poscondición:** entidad persistida con procedencia. **Criterio de aceptación:** cada entidad conserva un identificador estable y puede volver a abrirse para edición.

## CU06. Editar atributos de oficinas y capas

**Propósito:** mantener los datos alfanuméricos sin alterar por accidente la geometría. **Precondición:** editor autorizado autenticado y registro existente. **Disparador:** abre «Editar ficha».

**Flujo principal:** (1) Selecciona decanatura o vicedecanatura por código. (2) Corrige facultad vinculada, piso, horario, contacto, servicios, foto, observaciones, precisión y fuente según evidencia. (3) El servidor valida valores y guarda responsable, fecha y versión. (4) La ficha pública refleja el cambio. **Alternativas:** conflicto de versión → pedir recarga y comparar; dato no comprobado → mantener «por confirmar»; error de validación → no modificar el registro. **Poscondición:** atributos actualizados y auditables. **Criterio de aceptación:** la edición de una vicedecanatura no sobrescribe la ficha de su decanatura, aunque compartan edificio.

## CU07. Calcular superficies de polígonos

**Propósito:** obtener el área en m² de edificios, áreas o ambientes digitalizados; no confundir el área del módulo con la de una oficina. **Precondición:** polígono válido y editor autorizado autenticado para guardar el resultado. **Disparador:** pulsa «Calcular superficie».

**Flujo principal:** (1) Selecciona polígono. (2) El sistema comprueba su validez y calcula superficie en metros cuadrados con método geodésico o proyección métrica adecuada. (3) Muestra valor, unidad, método y fecha. (4) El administrador confirma su almacenamiento. **Alternativas:** geometría inválida → no publicar cálculo; punto o línea → indicar que no tiene superficie; polígono editado → recalcular. **Poscondición:** área asociada a la versión de geometría. **Criterio de aceptación:** el valor se identifica como superficie del polígono seleccionado; no se atribuye a la decanatura si solo se midió el edificio.

## CU08. Clasificar ambientes

**Propósito:** categorizar cada ambiente para localizar las dependencias administrativas sin confundirlas con aulas, servicios u otros espacios. **Precondición:** editor autorizado autenticado y ambiente/oficina registrado. **Disparador:** abre «Clasificación».

**Flujo principal:** (1) Selecciona registro. (2) Elige categoría del catálogo acordado; para el alcance principal: *decanatura* o *vicedecanatura*. (3) Comprueba facultad, edificio/módulo y sede. (4) Guarda y el atlas actualiza filtros, símbolos y tabla. **Alternativas:** categoría no homologada → no crearla unilateralmente; ambiente sin datos suficientes → marcar «pendiente de clasificar»; cambio de categoría → conservar historial. **Poscondición:** clasificación consistente en ficha y capas. **Criterio de aceptación:** todas las oficinas del inventario tienen categoría válida o estado pendiente explícito.

## Reglas transversales y arquitectura prevista

- **Prioridad del tema:** CU01 y CU02 representan la tarea del visitante; CU05, CU06 y CU08 aseguran que sus datos sean fiables. Las canchas, jardines, servicios y fachadas 3D son contexto del mapa, no sustituyen el objetivo de ubicar las dos oficinas.
- **Permisos:** visitante consulta sin cuenta; editor autorizado gestiona cuentas y modifica datos. Toda escritura se valida en la API. La ubicación GPS del visitante se usa para la ruta y no se guarda en el inventario.
- **Datos:** los códigos de oficina y `grupo_id` deben seguir el modelo compartido si se integra con otros equipos. Cada facultad tiene dos registros de oficina, aunque compartan coordenadas. Horarios 08:00–16:00 y fachadas 3D actuales son referencias ilustrativas o pendientes de confirmar.
- **Despliegue propuesto, no requisito funcional:** web en Vercel; API en Railway; PostgreSQL/PostGIS en Railway **o** Supabase, tras elegir un único origen de datos y adaptar migraciones. Vercel no es una base de datos y «AWS» no es una equivalencia necesaria. Las claves y credenciales se configuran fuera del repositorio.
- **Estado actual:** el repositorio permite consulta, capas, ruta dependiente de proveedor, exportación, login de editores y gestión básica de cuentas; la edición de fichas requiere sesión. No existe aún un flujo completo para digitalizar capas ni clasificar ambientes con persistencia. Esta especificación también define comportamiento objetivo pendiente.

## Matriz de trazabilidad

| Requisito | Casos |
| --- | --- |
| Tema 9: localizar decanatura y vicedecanatura | CU01, CU02 |
| Plano web con leyenda, tabla y capas | CU01 |
| Puntos, líneas y polígonos | CU01, CU05 |
| Digitalización | CU05 |
| Edición de atributos | CU06 |
| Cálculo de superficies | CU07 |
| Clasificación de ambientes | CU08 |
| Inicio de sesión, roles y permisos solicitados por el equipo | CU03, CU04; restringen CU05–CU08 |

**Fuentes examinadas:** `PROYECTO DE SIG 2026 (2).pdf`, páginas 1–2; `Informe PUDS - Atlas SIG UAGRM.docx`, capítulo 2, CU01–CU07; `proyecto.pdf`, estructura PUDS de otro tema; código y documentación del repositorio en `README.md`, `docs/auditoria-alcance.md` y `backend/src/app.ts`.
