# Maqueta de Ciencias de la Salud Humana

Se integra a «Me encuentro en la facultad» desde decanatura y vicedecanatura de Salud Humana. El [croquis aportado](salud-referencias/croquis-avenida.png) muestra bloques alrededor de un patio: aulas al norte y al oeste, acceso principal con ascensor y escaleras, fila de oficinas y área de esparcimiento con baños arriba.

Se representan PB + tres pisos en los bloques principales, interpretando «tres pisos más». El ala de esparcimiento tiene dos niveles de referencia; sus baños se muestran en el nivel superior. Las aulas se distribuyen junto a pasillos y se añaden escaleras en U en los puntos señalados. Cada escalera declara su piso inferior para mostrar correctamente varias escaleras en el mismo nivel.

La fila administrativa conserva destinos separados para decanatura y vicedecanatura de Salud Humana en PB. Los demás rótulos administrativos son referencias del croquis, sin nuevos registros de oficinas. Los puntos geográficos y fotografías de campo de ambas oficinas no se mueven. La altura del módulo 272 en el campus pasa a 13,2 m solo como representación visual.

Por indicación del usuario se retira el pin independiente de Ciencias Farmacéuticas y Bioquímicas de las vistas 2D y 3D. Sus registros, fotos y geometrías se conservan en el inventario y el directorio; no se elimina la facultad ni el edificio. En 3D tampoco se resalta su módulo como destino independiente. El conjunto mantiene el marcador de Salud Humana.

Se añade una avenida de contexto sin inventar un nombre, paso peatonal cubierto y accesos hacia la fila de oficinas. La ruta ilustrativa no sube escaleras para llegar a oficinas de PB.

Implementación: `web/src/salud-model.ts`, `indoor-registry.ts`, `indoor-buildings.ts`, `faculty-presentation.ts` y `indoor.ts`. Las medidas, distribuciones, escaleras, ascensor, baños y usos no verificados son aproximados según el dibujo; no acreditan accesibilidad ni constituyen un plano de evacuación.
