# Maqueta de Ciencias Jurídicas

La última corrección representa cuatro niveles: planta baja y pisos 1, 2 y 3. El texto también menciona tres niveles, pero se sigue la enumeración explícita PB + 1 + 2 + 3. Decanatura y vicedecanatura están en PB, con Dirección de Carrera de Derecho entre ambas. Todas sus puertas son de vidrio. Los niveles superiores contienen aulas y pasillos ilustrativos.

El [croquis actualizado](juridicas-referencias/cuatro-niveles-escaleras.png) muestra pilares de pasillo y escaleras que rodean un pilar central, subiendo por la izquierda y regresando por la derecha. Las losas mantienen vacío en la caja de escaleras. Hay un bloque vecino de dos niveles con tres entradas vidriadas y pasillo de conexión. Este bloque permanece cerrado cuando se abre el principal. El control de corte comienza desmarcado.

Segundo anillo, avenida Centenario, separador y una parte de la rotonda se incluyen como contexto esquemático. El [acceso exterior anotado](juridicas-referencias/acceso-segundo-anillo.png) se interpreta sobre las coordenadas del mapa: se solicita al proveedor llegar a la referencia de la vía y se agrega el tramo con giros al pasillo. Se aplica en 2D y 3D a ambas oficinas. El punto del inventario no se mueve. No son coordenadas de puerta verificadas ni un trazado topográfico.

Implementación en `web/src/juridicas-model.ts`, configuración en `indoor-buildings.ts` y ruta en `office-routing.ts`. El bloque 185 del campus se representa con altura ilustrativa de 13,2 m; el bloque vecino OSM 310183831 con 6,6 m. No se alteran los contornos cartográficos.

Medidas, materiales no indicados, accesos y distribución son aproximados. No es un plano de evacuación.
