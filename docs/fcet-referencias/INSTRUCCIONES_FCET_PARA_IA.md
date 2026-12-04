# FCET UAGRM — paquete de referencia para una maqueta 3D

**Objetivo:** modelar el edificio de Tecnología/FCET y un recorrido aproximado desde la entrada hasta Decanato y Vicedecanato. Este paquete usa las diez fotos del recorrido que enviaste el 3 de diciembre de 2026, tus coordenadas y fuentes públicas. Las láminas 2D son croquis interpretativos, **no planos medidos**.

## 1. Hechos observados

| Fuente | Qué permite afirmar | Qué no permite afirmar |
| --- | --- | --- |
| `fcet_original_01.jpg` | Acceso exterior con ladrillo rojizo, marquesina de hormigón, portón azul y pasillo de entrada. | Medidas y distribución interior completa. |
| `fcet_original_02.jpg` | Al interior hay una puerta rotulada “TECNOLOGÍA”. | Que sea decanato o vicedecanato. |
| `fcet_original_03.jpg` | Baños señalizados en un corredor. | Piso de esa toma sin más contexto. |
| `fcet_original_04.jpg`, `06.jpg` | Patio interior alto, galerías perimetrales, barandas verdes y escaleras de dos tramos que se enfrentan. Cubierta liviana sobre parte del patio. | Medidas, escalones exactos y en qué punto se tomó cada foto. |
| `fcet_original_05.jpg`, `07.jpg` | Patio con columnas, galerías y accesos a ambientes alrededor. | Uso de todas las puertas. |
| `fcet_original_08.jpg`, `09.jpg` | Frente acristalado rotulado **DECANATO FCET**, recepción/secretaría visible; a la izquierda se ve el baño masculino con puerta verde. | Que vicedecanato esté justo a la derecha. |
| `fcet_original_10.jpg` | Puerta de baño masculino, cartel y pared junto al frente de vidrio. | Coordenada exacta de la puerta. |
| Nota del usuario | Decanato y vicedecanato están en el **segundo piso** de un edificio de aproximadamente tres niveles. | Ubicación exacta de la puerta del vicedecanato. |

## 2. Coordenadas proporcionadas

| Punto | Latitud, longitud | Interpretación |
| --- | --- | --- |
| Entrada decanato FCET | `-17.775964,-63.195661` | Punto exterior de entrada al edificio. |
| Baños | `-17.775506,-63.195692` | Referencia cercana a la zona de oficinas. |
| “Primer piso decanato FCET” | `-17.775505,-63.195723` | Punto enviado antes de la aclaración posterior de que está en segundo piso. |

Los dos puntos de baños y decanato están separados horizontalmente por aproximadamente **3,3 m**, y ambos están unos **51 m al norte** del punto de entrada. Son cálculos sobre GPS, no distancia de caminata. Las posiciones interiores pueden tener error de varios metros; por eso las coordenadas ayudan a orientar el edificio, pero **no a localizar muros o puertas**. No se proporcionó coordenada independiente del vicedecanato.

[Entrada en Google Maps](https://www.google.com/maps?q=-17.775964,-63.195661) · [Zona de baños/decanato en Google Maps](https://www.google.com/maps?q=-17.775505,-63.195723). Las chinchetas son tus puntos GPS, no una verificación externa de oficinas.

## 3. Láminas de modelado

- `00_planta_baja.png`: entrada, patio, galerías, escaleras y ruta inicial.
- `01_primer_piso.png`: galería de transición y continuación de la escalera.
- `02_segundo_piso_destinos.png`: baño masculino a la izquierda del frente de vidrio del Decanato, como en la foto; vicedecanato marcado con **?**.
- `03_corte_vertical.png`: relación entre PB, primer piso y segundo piso.
- `FCET_croquis_2D_y_corte.pdf`: las cuatro láminas juntas.
- `FCET_corte_IA_conceptual.png`: imagen generada por IA a partir de fotos reales. **No sustituye los croquis ni prueba dónde está vicedecanato.**

Las habitaciones laterales dibujadas con línea discontinua representan volumen posible para ambientar la maqueta; **no son salas identificadas**. El sentido norte de la lámina se basa solo en las coordenadas facilitadas y debe cotejarse con un plano topográfico.

## 4. Recorrido que debe representar la IA

1. Aparecer frente al acceso de `fcet_original_01.jpg`: fachada de ladrillo, marquesina y reja azul.
2. Cruzar la entrada hacia el patio central abierto, usando la secuencia visual de `fcet_original_04.jpg` a `07.jpg`.
3. Mostrar las galerías de cada nivel, columnas blancas, barandas verdes y escalera central enfrentada. La ruta 2D hacia esa escalera es aproximada porque no se grabó una caminata continua.
4. Subir a primer piso, seguir la galería y continuar a segundo piso. Mantener visible el vacío central y la cubierta.
5. En segundo piso, llegar al tramo de galería donde está el frente de vidrio **DECANATO FCET**. Colocar el baño masculino de puerta verde a la izquierda de ese frente, tal como aparece en la foto 08. Modelar recepción/secretaría visible detrás del vidrio, sin inventar ambientes internos.
6. Para vicedecanato, mostrar una **zona pendiente de ubicar** en segundo piso. No poner una puerta definitiva ni una ruta roja independiente sin foto o letrero que la identifique.
7. Ofrecer selección de planta baja, primer piso, segundo piso, corte y vista aérea. Anotar qué objetos provienen de foto, coordenada, nota o inferencia.

## 5. Prompt listo para la IA de modelado

> Construí una maqueta 3D navegable aproximada de la Facultad de Ciencias Exactas y Tecnología de la UAGRM, centrada en el recorrido hacia Decanato y Vicedecanato. Tomá las diez fotos reales `fcet_original_01.jpg` a `fcet_original_10.jpg` como referencia principal de arquitectura y señalética; usá los cuatro croquis 2D del paquete como estructura espacial provisional. El edificio tiene acceso por fachada de ladrillo rojizo y portón azul, patio interior abierto, columnas blancas, galerías con barandas verdes, escaleras enfrentadas y cubierta liviana parcial. Modelá planta baja, primer piso y segundo piso. Según las notas del usuario, ambos destinos están en segundo piso. El Decanato está confirmado por rótulo y frente acristalado; el baño masculino de puerta verde queda a la izquierda en la misma foto. La puerta del Vicedecanato no está identificada: representá su zona como pendiente, sin inventar una ubicación exacta. Mostrá una ruta ilustrativa desde la entrada hasta Decanato; distinguí claramente las zonas fotografiadas de las inferidas. Añadí vistas por nivel, corte y una leyenda de confianza. No reutilices croquis de FICCT ni arquitectura de otros módulos de FCET.

## 6. Investigación pública complementaria

La [página oficial de FCET](https://www.uagrm.edu.bo/facultades/fcet) confirma la entidad, pero no publica un plano de estas oficinas. La [guía pública del campus](https://www.uagrmniu.space/) identifica el módulo 225 con FCET; no demuestra que la entrada fotografiada o las oficinas estén allí. [Mapcarta](https://mapcarta.com/W576077699) sitúa el edificio FCET a escala de campus, sin salas ni escaleras. Busqué imágenes y videos públicos, incluidos resultados de Google, Facebook, TikTok y YouTube, sin encontrar un recorrido verificable de estas oficinas. Por eso la evidencia más fuerte para el interior son tus fotos.

## 7. Confirmaciones que mejorarían el modelo

Foto de la **puerta del Vicedecanato** con su letrero y otra foto amplia mostrando su relación con el Decanato. Foto desde el descanso de la escalera en el segundo piso hacia el pasillo de oficinas. Aclarar si “primer piso” en el mensaje de coordenadas significa la primera planta sobre PB o si fue un lapsus; la nota más reciente dice segundo piso.
