# Humanidades: solo planta baja

La opción **«Me encuentro en la facultad»** abre una maqueta propia de Humanidades al seleccionar decanatura o vicedecanatura en el mapa 3D. Se representa únicamente planta baja.

## Referencias

- [Croquis aportado](humanidades-referencias/planta-baja.png): entrada escalonada a la izquierda, bloque horizontal con las oficinas, bloque vertical auxiliar y curichi.
- [Captura del campus](humanidades-referencias/campus-curichi.png): contexto visual de Humanidades y el curichi.

La última [captura de corrección](humanidades-referencias/correccion-entrada-divisiones.png) mueve la entrada al extremo izquierdo y lleva la llegada por el borde superior. Se abren allí las dos puertas de vidrio de las oficinas; las cuatro puertas señaladas en los laterales y el frente son de madera café. Las líneas dibujadas se representan como divisiones en esta misma planta.

La interpretación sigue las anotaciones: decanato a la izquierda y vicedecanato a la derecha del bloque horizontal. Las oficinas tienen destinos diferentes y su recorrido comparte el acceso desde la izquierda.

## Modelo y alcance

Se incluyen la escalinata exterior de acceso, el paso hacia el bloque horizontal, dos oficinas con puertas, el bloque auxiliar y el curichi esquemático. Los pequeños escalones de acceso no representan un ascenso a otro piso. No se construyen niveles superiores ni usos de ambientes no indicados en el croquis.

Las proporciones, medidas, materiales no especificados y posición del agua son aproximados. La maqueta no está georreferenciada sobre el plano del campus ni constituye un plano de evacuación. Los puntos geográficos y el módulo de las oficinas se conservan. Las fichas iniciales indican planta baja según la referencia aportada.

El visor permite girar, acercar, abrir el corte, mirar desde arriba y reproducir o pausar las rutas. El selector contiene únicamente planta baja, además de la vista completa del mismo modelo.

## Archivos

- [humanidades-model.ts](../web/src/humanidades-model.ts): geometría y puntos de recorrido.
- [indoor-registry.ts](../web/src/indoor-registry.ts): registro de la facultad.
- [indoor-buildings.ts](../web/src/indoor-buildings.ts): textos, cámara y niveles.
- [indoor.ts](../web/src/indoor.ts): visor común.
- [humanidades.spec.ts](../e2e/humanidades.spec.ts): recorridos, destinos, único nivel y pantalla móvil.
