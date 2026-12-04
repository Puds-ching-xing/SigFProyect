# Ciencias Contables: recorrido interior desde croquis

La Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas dispone del botón **«Me encuentro en la facultad»** al seleccionar decanatura o vicedecanatura en el mapa 3D.

## Referencias aportadas

- [Planta baja](contables-referencias/piso-0.jpg).
- [Planta baja con oficinas señaladas](contables-referencias/piso-0-oficinas.png).
- [Primer piso](contables-referencias/piso-1.jpg).

El usuario indicó que ambas oficinas están en **piso 0 / planta baja**. La anotación asigna la puerta azul central a **vicedecanato** y la puerta azul derecha a **decanato**. Se conserva esta orientación mirando el frente del edificio desde afuera.

## Distribución implementada

La planta baja se representa con tres columnas y dos filas de ambientes, con proporciones aproximadas según el dibujo. Las puertas azules abren al frente de los ambientes central y derecho. El recorrido de cada oficina parte del acceso exterior y cruza su propia puerta, sin pasar por habitaciones vecinas ni subir de nivel.

El primer piso tiene un bloque izquierdo dividido, un ambiente amplio al fondo derecho y dos ambientes en el frente derecho, siguiendo el segundo croquis. La ampliación posterior añade un bloque de aulas detrás del edificio, con escalera en U en su extremo derecho. Los colores de las puertas de destino siguen la anotación azul, mientras que las demás terminaciones y los elementos sin leyenda son una representación ilustrativa.

La maqueta permite ver el edificio completo, explorar cada planta, abrir los muros en corte, mirar desde arriba y reproducir o pausar el trayecto. Las medidas y alturas son de trabajo, no un levantamiento medido. No es un plano de evacuación.

## Archivos

- [contables-model.ts](../web/src/contables-model.ts): geometría, puertas y rutas.
- [indoor-registry.ts](../web/src/indoor-registry.ts): vinculación del nombre de la facultad con el modelo.
- [indoor-buildings.ts](../web/src/indoor-buildings.ts): textos, niveles, instrucciones y cámara.
- [indoor.ts](../web/src/indoor.ts): visor compartido con las otras facultades.
- [contables.spec.ts](../e2e/contables.spec.ts): pruebas de destinos, plantas y pantalla móvil.

Las fichas iniciales de ambas oficinas se actualizaron a planta baja, citando el croquis aportado. Una corrección posterior del usuario reubica el marcador y su asociación con la estructura del campus al módulo 213, al norte del 214. Se usa el centro del polígono 213 como referencia aportada y se muestra la estructura de dos niveles (altura visual aproximada de 6,6 m). El edificio físico 214 no se elimina del mapa: simplemente deja de ser el destino de estas oficinas. La entrada exterior sigue un tramo de referencia con giros desde la vía al norte, interpretado de [la captura anotada](contables-referencias/ubicacion-acceso.png). Esa conexión no es un recorrido medido ni una verificación topográfica. Las ediciones que ya existan en `backend/storage/` no se sobrescriben automáticamente.


## Bloque posterior y conexiones

El [croquis ampliado](contables-referencias/bloque-aulas-puentes.png) y la [captura del campus](contables-referencias/bloque-posterior-campus.png) incorporan el volumen posterior. Se representan dos niveles, a la altura del edificio que ya existía: esta cantidad para el bloque nuevo es una suposición visual, no un dato medido.

Cada nivel contiene seis aulas a ambos lados de un pasillo central, vestíbulo y escalera en U al extremo derecho. La losa del piso superior mantiene el hueco de escalera. Los muros altos y techos de ambos edificios pertenecen al mismo control de corte. Al aislar un nivel se muestran ambas plantas correspondientes.

Dos pasos conectan los edificios únicamente en el último piso, interpretando las conexiones laterales del dibujo. En PB hay caminos exteriores, entradas laterales, dos accesos desde el norte y un paso peatonal cubierto junto a la vía. Las oficinas y sus destinos de PB se conservan. Medidas, pendiente de escaleras, materiales y conexiones son ilustrativos; no constituyen un plano de evacuación.

La última [corrección de llegada](contables-referencias/llegada-exterior-oficinas.png) inicia el recorrido interior ilustrativo en el paso peatonal cubierto, toma el acceso hasta la esquina, rodea el bloque por el lateral exterior y sigue la fachada de las oficinas hasta la puerta elegida. La línea permanece fuera del edificio hasta el acceso final, sin cruzar aulas ni utilizar los puentes superiores.
