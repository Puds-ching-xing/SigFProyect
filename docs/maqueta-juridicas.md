# Ciencias Jurídicas: recorrido interior en L

La opción **«Me encuentro en la facultad»** está disponible para la Facultad de Ciencias Jurídicas, Políticas, Sociales y Relaciones Internacionales. La maqueta sigue las [anotaciones de oficinas](juridicas-referencias/distribucion-oficinas.png) y la [entrada marcada](juridicas-referencias/entrada-pasillo.png) aportadas por el usuario.

## Distribución

Se representa un solo **nivel de oficinas**, con dos alas formando una L y un pasillo en la parte derecha del ala vertical. El dibujo no especifica el número de piso; no se afirma que sea planta baja o primer piso.

La entrada se ubica en el extremo superior del pasillo según la captura más reciente. Al avanzar se encuentran:

1. Decanatura.
2. Dirección de Carrera de Derecho.
3. Vicedecanatura, cerca del giro de la L.

Las tres puertas se representan de vidrio transparente, según la corrección posterior del usuario, conservando sus marcos y ubicaciones. Las escaleras en el extremo inferior son una referencia contextual: no se inventa un nivel de destino ni se usan como entrada principal del recorrido, porque el usuario señaló la entrada por el extremo superior.

El modelo ofrece un recorrido distinto y punto amarillo para decanatura y vicedecanatura. Dirección de Carrera de Derecho está representada como oficina de referencia intermedia. La forma, medidas, terminaciones y distribución son aproximadas, no un levantamiento arquitectónico ni un plano de evacuación.

## Integración

- [juridicas-model.ts](../web/src/juridicas-model.ts): geometría, oficinas y puntos de ruta.
- [indoor-registry.ts](../web/src/indoor-registry.ts): registro de la facultad.
- [indoor-buildings.ts](../web/src/indoor-buildings.ts): textos, cámara y selección de nivel.
- [indoor.ts](../web/src/indoor.ts): visor compartido, corte, vista superior y reproducción.
- [juridicas.spec.ts](../e2e/juridicas.spec.ts): pruebas de destinos, orden de oficinas y uso móvil.

Se mantienen el punto geográfico, el módulo y el piso sin especificar del inventario; las notas de las oficinas incorporan el croquis como referencia aportada.
