# Imágenes del visor 3D

## Ciencias Jurídicas

La maqueta en L sigue las capturas anotadas del usuario: entrada superior al pasillo, decanatura, Dirección de Carrera de Derecho y vicedecanatura. Se representa un nivel de oficinas sin asignarle un número de piso no indicado. Fuentes y alcance en [maqueta-juridicas.md](maqueta-juridicas.md).

## Humanidades

El modo interior representa solo planta baja, según el croquis aportado: acceso escalonado por la izquierda, decanato y vicedecanato en el bloque horizontal, bloque auxiliar y curichi de contexto. Las referencias y el alcance están en [maqueta-humanidades.md](maqueta-humanidades.md).

## Ciencias Contables

Se incorporó una maqueta de dos niveles siguiendo los croquis aportados y su anotación de puertas: vicedecanato en la puerta azul central de PB y decanato en la puerta azul derecha. Los originales y el alcance están en [maqueta-contables.md](maqueta-contables.md). La conexión vertical no se representa porque no está indicada en los dibujos.

## Personaje CLAVE en FICCT

La planta baja de FICCT incluye el personaje con bandera «CLAVE» aportado por el usuario, ubicado junto al extremo derecho de la maqueta según su captura. Se preparó una versión con transparencia mediante la herramienta de imágenes, conservada en `web/public/easter-eggs/clave-character.png`. Se representa como un sprite orientado a la cámara, con sombra de apoyo; es una figura decorativa, sin relación con la ubicación de oficinas ni con el recorrido. Se muestra en el edificio completo y en planta baja. Un globo alterna cada 10 segundos las frases «10 razones por las que CLAVE debió ganar» y «CLAVE era clave». El cambio usa el reloj de animación del visor, sin temporizadores que sigan activos después de cerrar la maqueta.

## Referencias de FCET / Tecnología

Las diez fotos y los cuatro croquis interpretativos del ZIP de FCET se conservan en `docs/fcet-referencias/`. La ficha actual usa la foto aportada del acceso de Tecnología. El modelo incluye patio, accesos laterales, escaleras enfrentadas al centro, galerías y decanato en primer piso según la corrección posterior del usuario. Esta corrección sustituye la referencia de segundo piso del paquete. El último dibujo divide el frente del primer piso: decanato a la izquierda y vicedecanato a la derecha, con puertas y recorridos propios según esa referencia. El punto de FCET se separó del de Económicas usando la referencia GPS aportada. Ver [maqueta-fcet.md](maqueta-fcet.md).

## Referencias de Politécnica

La maqueta interior de Politécnica se construye con las fotografías y notas del ZIP aportado por el usuario. Su alcance, fuentes, incertidumbres y archivos están documentados en [maqueta-politecnica.md](maqueta-politecnica.md). El directorio ubica decanato y vicedecanato en PB del módulo 212; las puertas y los giros representados son aproximados. La reconstrucción IA incluida en el paquete no se usa como evidencia geométrica.

## Recorrido interior FICCT

La opción «Me encuentro en la facultad» abre una maqueta interactiva local para decanatura y vicedecanatura de FICCT. La distribución se actualizó con los seis croquis y las indicaciones del usuario del 3 de diciembre de 2026. Los dibujos originales se conservan en [croquis-ficct/](croquis-ficct/). Son cinco niveles: planta baja y pisos 1 a 4. La planta baja tiene entrada lateral izquierda, bancos sin respaldo, pilares, bloque docente, ascensor, pasillo y parqueo exterior con barrera y paso cubierto. El piso 1 incorpora dos habitaciones y un balcón en la franja izquierda del edificio, sin saliente exterior, con bancos cafés sin respaldo, barandas de madera y puerta central de vidrio; la losa del piso 2 sirve de techo; el 2, acceso vidriado y dos habitaciones; el 3, decanatura a la derecha y vicedecanatura a la izquierda al entrar por la puerta de vidrio del ala izquierda; el 4, auditorio amplio. Los pisos superiores tienen ascensor con dos ambientes pequeños y aulas a ambos lados del corredor derecho. Las escaleras en U tienen pasamanos de madera y continúan al piso 4: suben hacia el fondo por el tramo izquierdo y regresan por el derecho, según el croquis de corrección. El parqueo queda junto al edificio y el paso peatonal cubierto más afuera. La fila frente al parqueo representa topes bajos amarillos, no bancos; los bancos sin respaldo permanecen dentro de PB. Las puertas de aulas son cafés, las de los ambientes junto al ascensor son de vidrio y la puerta del ascensor es gris plomo.

La ruta exterior de FICCT se aproxima por el acceso al norte del módulo 236, desde la vía OSM-W163977007 y termina en el frente indicado por el usuario, en vez de utilizar el centro del módulo como destino. La conexión final de unos 14 metros es una referencia gráfica del acceso, pendiente de verificación en sitio; no cambia las coordenadas de las oficinas. Se aplica a las rutas 2D y 3D.

El recorrido rojo sube hasta el piso 3 y cambia de destino según la oficina elegida; cada oficina tiene su punto amarillo en un lugar diferente. Se puede explorar cada nivel por separado, verlo desde arriba, abrir el corte y reproducir el recorrido. Las proporciones y alturas son aproximadas: los dibujos no contienen medidas ni constituyen un plano profesional. No se modifica el inventario cartográfico ni se presenta la maqueta como plano de evacuación.

Las fichas muestran fotografías de publicaciones, las diez referencias de facultades aportadas el 2 de diciembre y 22 nuevas fotografías de oficinas e infraestructura aportadas el 3 de diciembre de 2026. Una foto general de un edificio no confirma por sí sola la puerta ni el piso de una oficina. El visor indica la ubicación cartográfica por separado.

Las nuevas galerías locales identifican Decanato y Vicedecanato de FICCT, Veterinaria, Salud Humana y Politécnica; el Vicedecanato de Farmacéuticas y Bioquímicas; el Decanato FCET; baños de FCET y Politécnica; accesos de FCET y Politécnica; y tres referencias del sistema contra incendios de Politécnica. La segunda imagen de Farmacéuticas y Bioquímicas se rotula como referencia institucional porque no muestra un letrero de Decanato. El Vicedecanato FCET conserva el piso reportado, pero no usa la foto del Decanato como si fuera su puerta.

Fotografías comprobadas en el navegador: Humanidades (Unitel); Ciencias de la Salud Humana, Ciencias del Hábitat, Politécnica e Integral de Ichilo (UAGRM); Ciencias Jurídicas (ANF); Ciencias Económicas y Empresariales (Red Uno); Integral Chiquitana (El Deber). Las URL y las atribuciones están en `web/src/view3d.ts`.

Escudos/logos comprobados en los pines: FICCT (Wikimedia Commons), FCET (plataforma UAGRM), Ciencias Veterinarias (UAGRM) e Integral del Norte (biblioteca UAGRM). Los demás pines muestran siglas, sin presentar un escudo inventado.

Las diez imágenes aportadas el 2 de diciembre de 2026 se conservan en `docs/fotos-originales/`; el visor sirve versiones WebP optimizadas desde `web/public/faculty-photos/`. Siguen el orden indicado por el usuario: Veterinarias, FICCT, Agrícolas, Contables, Exactas y Tecnología, Farmacéuticas y Bioquímicas, Valles Cruceños, Chaco, Noreste y Norte. No se aportaron enlaces de origen para estas imágenes.

Las imágenes de Valles Cruceños y Norte contienen reconstrucción visual con IA para retirar publicidad superpuesta. **No son documentos fotográficos exactos**; las fichas lo indican. La imagen usada anteriormente para Exactas muestra el rótulo «Politécnica» (la ficha actual usa la nueva fotografía de FCET) y la de Chaco muestra una unidad de posgrado: se conservan solo como referencias aportadas y requieren confirmar la correspondencia antes de presentarlas como fotos de esas facultades. La del módulo 213 se atribuye a Contables según la indicación recibida, pendiente de cotejo con el inventario del campus.

Antes de presentar o publicar fotografías externas, confirmar que la imagen corresponde al edificio concreto y revisar sus permisos de uso. Si se dispone de fotos propias del equipo, agregarlas mediante el campo `foto_url` del registro o como recurso local con su atribución.

Por corrección visual del usuario, se retiraron las dos canchas OSM 1210825968 y 1210825969 superpuestas al edificio OSM 576077708, al suroeste de la rotonda central. El edificio conserva su contorno y altura ilustrativa y se representa en gris, sin líneas deportivas. Las demás canchas permanecen iguales; esta corrección local no modifica OpenStreetMap.

Al integrar el registro de campo de main se conservaron las fotografías y sus fuentes. Para FCET prevalece la última corrección gráfica del usuario: decanato y vicedecanato en primer piso. El registro previo indicaba segundo piso; esta discrepancia queda pendiente de cotejo en sitio y no se considera verificación de la puerta.

Los exteriores del campus incorporan cubiertas con relieve según `roof:shape` de OpenStreetMap (a dos aguas, a cuatro aguas y curvas), juntas de material, remates y sombras ambientales esquemáticas. Los techos sin tipo publicado permanecen planos. Los colores no publicados, pendientes y alturas del relieve son ilustrativos. Se conservan los contornos y posibles patios abiertos. El edificio gris OSM 576077708 mantiene su acabado de cemento. Árboles de contexto sobre las áreas verdes registradas: no representan un inventario de árboles reales; se evitan edificios, canchas, agua y senderos cartografiados. No se cambia la imagen satelital ni se importa una captura de Google como cartografía. Implementación: `web/src/campus-exteriors.ts`.
