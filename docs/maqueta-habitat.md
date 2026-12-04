# Maqueta de Hábitat, Diseño y Arte

Se integra a «Me encuentro en la facultad» para decanatura y vicedecanatura mediante el registro de recorridos interiores.

Las [capturas aportadas](habitat-referencias/entrada-oficinas.png) señalan entrada lateral, decanatura en rojo y vicedecanatura en amarillo. El usuario confirmó que ambas están en planta baja. La maqueta representa un bloque alargado, acceso, pasillo y destinos separados. No se desarrollan pisos superiores sin planos.

`web/src/habitat-model.ts` construye la geometría con Three.js; `indoor-buildings.ts` configura cámara, instrucciones y niveles. El visor compartido dibuja la línea roja y el punto amarillo, permite reproducir el trayecto, abrir el edificio y verlo desde arriba.

Las medidas, materiales y divisiones interiores son aproximados; el croquis no permite deducirlos con precisión. Las coordenadas geográficas siguen siendo las de referencia del edificio, sin atribuir precisión de puerta a los puntos. No es un plano de evacuación.
