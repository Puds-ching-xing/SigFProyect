# Cómo se construye la maqueta 3D de FICCT a partir de tus dibujos

La maqueta se construye interpretando tus croquis, tus explicaciones y las correcciones que marcás sobre capturas. Esa información se traduce a objetos y coordenadas en TypeScript, y Three.js dibuja el edificio en el navegador. Cada piso se arma con piezas: losas, paredes, pilares, puertas, escalones, pasamanos y mobiliario.

El proceso actual es una interpretación visual asistida y una construcción programada. No hay un importador que convierta automáticamente los píxeles del dibujo en un edificio, ni se extraen medidas reales de las imágenes. La geometría se genera con código; los croquis se usan como referencia para decidir qué construir y dónde colocarlo.

## 1. Material que se usa como referencia

Se combinan tres fuentes:

1. **Dibujos por piso:** muestran la distribución de habitaciones, corredores, ascensor y escaleras.
2. **Tu explicación escrita:** aclara qué representa cada forma, el uso de los espacios y los materiales.
3. **Capturas con correcciones:** indican cambios concretos sobre la maqueta, como quitar una saliente, invertir la dirección de las escaleras o intercambiar el parqueo y el paso peatonal.

Los seis croquis iniciales están conservados en [croquis-ficct/](croquis-ficct/):

| Referencia | Archivo |
| --- | --- |
| Planta baja | [piso-0.jpg](croquis-ficct/piso-0.jpg) |
| Detalle del pasillo de PB | [piso-0-pasillo.jpg](croquis-ficct/piso-0-pasillo.jpg) |
| Piso 1 | [piso-1.jpg](croquis-ficct/piso-1.jpg) |
| Piso 2 | [piso-2.jpg](croquis-ficct/piso-2.jpg) |
| Piso 3 | [piso-3.jpg](croquis-ficct/piso-3.jpg) |
| Piso 4 | [piso-4.jpg](croquis-ficct/piso-4.jpg) |

Las aclaraciones posteriores actualizan la interpretación inicial. Por ejemplo, el morado del dibujo indicaba dónde había una puerta; después especificaste cuáles debían ser de vidrio y cuáles cafés. La fila exterior que se interpretó inicialmente como bancos se corrigió a topes amarillos de estacionamiento.

## 2. Pasar el dibujo a una distribución por piso

Primero se identifican las relaciones entre espacios: qué queda a la izquierda o a la derecha, qué abre hacia un pasillo, qué conecta con el balcón y dónde se puede subir al siguiente nivel.

La distribución actual de FICCT sigue estas referencias:

| Nivel | Elementos principales |
| --- | --- |
| PB / piso 0 | Entrada lateral izquierda, bancos sin respaldo, pilares, bloque docente, ascensor y pasillo. Afuera: parqueo con topes amarillos y barrera, y paso peatonal cubierto. |
| Piso 1 | Balcón dentro de la franja izquierda, con bancos cafés, barandas de madera y puerta central de vidrio; dos habitaciones al lado. La losa del piso 2 sirve de techo del balcón. |
| Piso 2 | Acceso de vidrio y dos habitaciones en el ala izquierda. |
| Piso 3 | Acceso de vidrio; al entrar, decanatura a la derecha y vicedecanatura a la izquierda. |
| Piso 4 | Auditorio amplio en el ala izquierda. Es el último piso. |

En los pisos superiores también se representan el ascensor, los dos ambientes pequeños a sus lados y el corredor derecho con aulas a ambos lados. Las escaleras conectan PB con los pisos 1, 2, 3 y 4.

## 3. Dar coordenadas y altura a cada pieza

En la maqueta se usa un sistema de coordenadas local:

- **X:** posición de izquierda a derecha en el plano.
- **Z:** posición del fondo hacia el frente del plano.
- **Y:** altura dentro del edificio.

Estos ejes pertenecen a la maqueta y no equivalen por sí solos a norte, sur, latitud o longitud. Al girar la cámara, la izquierda de la pantalla puede cambiar, aunque las piezas conserven sus coordenadas.

La altura de referencia entre plantas se define así:

```ts
export const FLOOR_HEIGHT = 3.4;
const y = piso * FLOOR_HEIGHT;
```

Por ejemplo, el piso 3 comienza a una altura local de `10.2`. Se representan cinco niveles: PB más pisos 1 a 4. La dimensión principal de las losas es aproximadamente `36 × 14` unidades locales.

Esos valores permiten construir una maqueta proporcionada. Son dimensiones de trabajo aproximadas, no mediciones verificadas del edificio. Para ajustar la escala con precisión hacen falta medidas o planos acotados.

## 4. Construir los elementos con Three.js

El archivo [ficct-model.ts](../web/src/ficct-model.ts) contiene la construcción del edificio, en la función `buildFicct()`.

| Elemento del dibujo | Construcción en el modelo |
| --- | --- |
| Piso o techo | Bloque rectangular delgado, mediante `BoxGeometry`. |
| Pared | Bloques verticales; se dejan espacios para los vanos de las puertas. |
| Pilar | Bloque vertical estrecho. |
| Puerta | Panel con marco; su orientación se ajusta al muro. |
| Vidrio | Material azulado transparente. |
| Puerta de aula | Material café opaco. |
| Puerta del ascensor | Material gris plomo con apariencia metálica. |
| Escalera | Escalones individuales y losas de descanso. |
| Pasamanos de madera | Cilindros inclinados y postes de apoyo. |
| Banco sin respaldo | Asiento rectangular café y apoyos inferiores. |
| Tope de estacionamiento | Perfil trapezoidal extruido, bajo y amarillo. |
| Nombre de piso o ambiente | Texto dibujado en un canvas y usado como etiqueta `Sprite`. |

Una función auxiliar permite colocar un bloque indicando sus dimensiones, posición y color:

```ts
box(grupo, ancho, alto, profundidad, x, y, z, color);
```

Para las escaleras se repiten escalones aumentando su altura. El primer tramo avanza hacia el fondo por la izquierda, gira en U en el descanso y regresa por el tramo derecho. Los pasamanos y el recorrido rojo siguen esa misma orientación.

Cada planta y cada conjunto de escaleras se organiza en un `THREE.Group`. Esto permite mostrar un nivel sin tener que volver a construir todo el edificio.

## 5. Trazar el recorrido interior

El recorrido interior se define mediante una lista ordenada de puntos 3D. Esa lista describe la entrada, la aproximación a las escaleras, cada subida, el giro en el descanso y la llegada a la oficina.

Para FICCT, el recorrido sube hasta el **piso 3**. El final cambia según se haya seleccionado decanatura o vicedecanatura: cada oficina tiene una posición diferente y su propio punto amarillo.

En [indoor.ts](../web/src/indoor.ts), los puntos se conectan con segmentos `LineCurve3` dentro de un `CurvePath`. Una `TubeGeometry` convierte ese camino en la línea roja visible. Durante la reproducción se muestra progresivamente la línea y se desplaza un pequeño marcador blanco a lo largo del camino.

Las paradas de las instrucciones se calculan a partir de las distancias acumuladas entre los puntos. Así, el paso «llegar al piso 1» corresponde al tramo de escalera que termina en ese nivel.

El recorrido está definido explícitamente en el código. Actualmente no se calcula mediante una búsqueda automática de caminos interiores, y no hay una simulación de viaje por ascensor. El ascensor se representa como parte del edificio.

## 6. Permitir que se pueda explorar

[indoor.ts](../web/src/indoor.ts) también prepara la escena, la iluminación, la cámara y los controles:

- **Girar y acercar:** `OrbitControls` permite explorar la maqueta con mouse o gestos.
- **Explorar nivel:** muestra la planta elegida y sus escaleras relacionadas.
- **Ver desde arriba:** coloca la cámara sobre el edificio para comparar la distribución con los dibujos.
- **Abrir edificio:** oculta las partes superiores de los muros y el techo para facilitar la lectura del interior.
- **Ver recorrido, pausar y continuar:** controla la reproducción de la ruta roja.
- **Ver todo:** vuelve al edificio completo y muestra el recorrido entero.

La maqueta en corte no es una imagen diferente: se ocultan partes del mismo modelo. Al seleccionar un piso aislado se ocultan los demás, por lo que su techo puede no verse en esa vista de revisión. En el edificio completo, la losa superior cubre el nivel inferior.

El panel, los botones, las leyendas y la adaptación a celular se construyen con HTML y [indoor.css](../web/src/indoor.css).

## 7. Conectar la maqueta con el mapa del campus

La vista interior se abre desde el botón **«Me encuentro en la facultad»** de FICCT, después de seleccionar decanatura o vicedecanatura. Esa integración está en [view3d.ts](../web/src/view3d.ts).

Hay dos espacios con funciones diferentes:

| Espacio | Herramientas y datos |
| --- | --- |
| Mapa exterior del campus | MapLibre, capas GeoJSON y servicios de MapTiler para mapas y rutas. |
| Maqueta interior de FICCT | Three.js y geometría local construida a partir de tus referencias. |

La llegada exterior se ajusta en [office-routing.ts](../web/src/office-routing.ts). Usa coordenadas geográficas y una referencia de acceso indicada por el usuario. La maqueta interior usa coordenadas locales; actualmente no se superpone de forma georreferenciada sobre el edificio del mapa.

Cambiar una puerta o un banco de la maqueta no modifica las coordenadas del inventario de oficinas. La maqueta interior tampoco necesita una clave de MapTiler para dibujarse.

## 8. Revisar y corregir con nuevas capturas

El trabajo se repite en ciclos:

1. Interpretar el dibujo junto con tu explicación.
2. Ubicar los elementos en la planta correspondiente.
3. Construir o modificar la geometría y sus materiales.
4. Ajustar la ruta si cambian entradas, escaleras o destinos.
5. Revisar la vista 3D y la vista desde arriba.
6. Aplicar tus nuevas marcas o aclaraciones.

Para indicar una corrección conviene anotar el piso, señalar la zona y usar flechas. Si hay que mover una entrada al lado opuesto, es útil marcar el destino final sobre una vista desde arriba, porque la orientación de la pantalla cambia al girar la cámara.

Para nuevos dibujos ayudan especialmente estas referencias:

- Nombre del piso y orientación común entre plantas.
- Entradas, puertas, pilares y huecos de escaleras.
- Flechas que indiquen por dónde se sube y dónde se gira.
- Nombre y posición de las oficinas de destino.
- Materiales deseados y, cuando sea posible, medidas aproximadas.

## 9. Comprobaciones del proyecto

Para comprobar tipos, pruebas y compilación desde la raíz:

```powershell
npm run check
npm test
npm run build
```

[indoor.spec.ts](../e2e/indoor.spec.ts) revisa la apertura, los controles, la selección de niveles, el cierre y los destinos distintos de ambas oficinas. [office-routing.spec.ts](../e2e/office-routing.spec.ts) comprueba la lógica de llegada exterior. Las capturas del navegador permiten revisar además la apariencia de la maqueta.

Estas comprobaciones verifican el funcionamiento del código. La correspondencia con el edificio real requiere cotejar los dibujos, las medidas y las ubicaciones en sitio. La maqueta sigue siendo una representación ilustrativa y no un plano de evacuación.
