# Recorridos de Ciencias Económicas y Empresariales

## Decanatura: mismo edificio de Tecnología

La captura del usuario ubica decanatura de Económicas enfrente de Tecnología y en el mismo primer piso. `buildFcet(scene, false, true)` reutiliza exactamente la maqueta de FCET: pisos, patio, galerías y escaleras. El destino está en el frente opuesto (z = +17,7 m), a la misma altura del decanato de Tecnología (z = −17,7 m). La escena de FCET conserva sus destinos originales y muestra también el frente de Económicas.

Se mantiene el centro institucional del módulo 244 y el piso 1 aportado por el usuario. No se crea otro edificio para este decanato.

## Vicedecanatura: bloque nuevo delante del anterior

La última [captura anotada](economicas-referencias/nuevo-bloque-y-paso-cubierto.png) mueve el vicedecanato al bloque nuevo dibujado delante del anterior. Su maqueta tiene PB + dos pisos, con oficina en PB y aulas arriba. El bloque anterior y los otros tres edificios son envolventes cerradas: no responden al corte interior. El control del bloque nuevo comienza desmarcado.

La escena incluye una vía vehicular sin nombre inventado y paso peatonal cubierto al fondo. Un camino exterior rodea el patio hasta la entrada izquierda del edificio nuevo; el recorrido termina en la oficina de PB sin subir de piso.

La última [corrección del marcador](economicas-referencias/correccion-marcador-techo-rojo.png) señala el edificio de techo rojo del módulo 257 (OSM-W250729604). Se usa su centro, sin atribuir precisión de puerta, y se retira el marcador de OSM-W1210825988, que recupera su representación de contexto. La asignación procede de la captura del usuario y requiere cotejo en sitio. Se muestran por separado el pin general del decanato y el pin de vicedecanato, con resaltado del edificio independiente.

## Implementación y alcance

`web/src/fcet-model.ts` incorpora el frente de Económicas y el destino opcional. `economicas-model.ts` reutiliza esa función para decanato y construye el bloque nuevo para vice. Registro y configuración en `indoor-registry.ts` e `indoor-buildings.ts`; referencias del mapa en `view3d.ts` y el inventario de oficinas.

Las proporciones, alturas, escaleras, galerías y aulas no medidas son ilustrativas. No es un plano de evacuación. Las capturas originales se conservan en `docs/economicas-referencias/`.

Corrección posterior: la referencia correcta es el módulo 257 (OSM-W250729604), inmediatamente junto al patio circular de Económicas. La identificación previa como OSM-W250729594 era incorrecta. Se mueven el pin y el resaltado al módulo 257, sin modificar la maqueta interior.
