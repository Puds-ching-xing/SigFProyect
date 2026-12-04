# Ciencias Contables: recorrido interior desde croquis

La Facultad de Ciencias Contables, Auditoría, Sistemas de Control de Gestión y Finanzas dispone del botón **«Me encuentro en la facultad»** al seleccionar decanatura o vicedecanatura en el mapa 3D.

## Referencias aportadas

- [Planta baja](contables-referencias/piso-0.jpg).
- [Planta baja con oficinas señaladas](contables-referencias/piso-0-oficinas.png).
- [Primer piso](contables-referencias/piso-1.jpg).

El usuario indicó que ambas oficinas están en **piso 0 / planta baja**. La anotación asigna la puerta azul central a **vicedecanato** y la puerta azul derecha a **decanato**. Se conserva esta orientación mirando el frente del edificio desde afuera.

## Distribución implementada

La planta baja se representa con tres columnas y dos filas de ambientes, con proporciones aproximadas según el dibujo. Las puertas azules abren al frente de los ambientes central y derecho. El recorrido de cada oficina parte del acceso exterior y cruza su propia puerta, sin pasar por habitaciones vecinas ni subir de nivel.

El primer piso tiene un bloque izquierdo dividido, un ambiente amplio al fondo derecho y dos ambientes en el frente derecho, siguiendo el segundo croquis. Los usos de esos espacios y la conexión vertical no están indicados; no se inventa una escalera. Los colores de las puertas de destino siguen la anotación azul, mientras que las demás terminaciones y los elementos sin leyenda son una representación ilustrativa.

La maqueta permite ver el edificio completo, explorar cada planta, abrir los muros en corte, mirar desde arriba y reproducir o pausar el trayecto. Las medidas y alturas son de trabajo, no un levantamiento medido. No es un plano de evacuación.

## Archivos

- [contables-model.ts](../web/src/contables-model.ts): geometría, puertas y rutas.
- [indoor-registry.ts](../web/src/indoor-registry.ts): vinculación del nombre de la facultad con el modelo.
- [indoor-buildings.ts](../web/src/indoor-buildings.ts): textos, niveles, instrucciones y cámara.
- [indoor.ts](../web/src/indoor.ts): visor compartido con las otras facultades.
- [contables.spec.ts](../e2e/contables.spec.ts): pruebas de destinos, plantas y pantalla móvil.

Las fichas iniciales de ambas oficinas se actualizaron a planta baja, citando el croquis aportado. Una corrección posterior del usuario reubica el marcador y su asociación con la estructura del campus al módulo 213, al norte del 214. Se usa el centro del polígono 213 como referencia aportada y se muestra la estructura de dos niveles (altura visual aproximada de 6,6 m). El edificio físico 214 no se elimina del mapa: simplemente deja de ser el destino de estas oficinas. La entrada exterior sigue un tramo de referencia con giros desde la vía al norte, interpretado de [la captura anotada](contables-referencias/ubicacion-acceso.png). Esa conexión no es un recorrido medido ni una verificación topográfica. Las ediciones que ya existan en `backend/storage/` no se sobrescriben automáticamente.
