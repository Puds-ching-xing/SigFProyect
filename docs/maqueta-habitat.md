# Maqueta de Hábitat, Diseño y Arte

La última [captura anotada](habitat-referencias/cinco-niveles-calles-acceso.png) amplía el modelo a cinco niveles: PB más pisos 1, 2, 3 y 4. Ambas oficinas permanecen en PB. Los pisos superiores contienen aulas a ambos lados del pasillo y una escalera en U en el extremo, con descansos conectados y huecos en las losas.

La llegada parte de Av. San Martín y avanza por el exterior por la fachada opuesta a Manuel Güemes, según los nombres y relación de calles indicados en el dibujo. La línea no atraviesa el pasillo interior ni otras aulas: solo cruza la puerta de vidrio de la oficina elegida al final. Los accesos de ambas oficinas son independientes.

El mapa 2D y 3D solicita la ruta hasta una aproximación en Av. San Martín y agrega los giros gráficos de la fachada. Los puntos de puerta son interpretaciones de la captura, no un levantamiento topográfico. El marcador del inventario no se mueve. El edificio OSM 411738470 se representa con altura visual de 16,5 m (5 × 3,3 m), sustituyendo solo la altura ilustrativa del visor; los atributos cartográficos originales permanecen intactos.

`web/src/habitat-model.ts` construye la geometría con Three.js; `indoor-buildings.ts` configura cámara, instrucciones y niveles. `office-routing.ts` define la aproximación exterior. El visor permite abrir el edificio, aislar cada piso, mirar desde arriba y reproducir el recorrido.

Medidas, pendientes, distribución de aulas, materiales y ubicación exacta de los accesos son aproximados. No es un plano de evacuación.

Última [corrección de fachada y ruta](habitat-referencias/oficinas-fachada-opuesta.png): decanatura y vice se trasladan al costado opuesto a Manuel Güemes. Desde la avenida, el camino rodea el extremo del edificio y sigue por fuera hasta la puerta elegida. La altura, aulas y escaleras se conservan.
