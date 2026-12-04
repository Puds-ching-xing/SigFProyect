# FCET / Tecnología: punto del mapa y recorrido interior

Se implementó la opción **«Me encuentro en la facultad»** para la Facultad de Ciencias Exactas y Tecnología, usando las diez fotos y los cuatro croquis interpretativos del paquete `FCET_referencias_IA.zip` aportado por el usuario.

## Punto en el mapa

La referencia de FCET se separó de la chincheta de Ciencias Económicas dentro del módulo 244. El punto usa la coordenada aportada para la zona de decanato: **latitud -17.775505, longitud -63.195723**. Es una referencia del edificio, no un levantamiento de la puerta ni una verificación independiente.

Los dos registros de FCET conservan una referencia común de facultad. En vicedecanatura ese punto no identifica una puerta propia. La ficha distingue esta procedencia como `nivel_geografico: referencia_aportada` y el piso como primero, según la corrección posterior directa del usuario. Esta corrección sustituye la indicación de segundo piso del paquete. Las notas sobre la referencia institucional anterior se conservan como contexto.

Los datos iniciales están en [oficinas.geojson](../backend/data/oficinas.geojson). No se modificaron las coordenadas de Económicas ni las capas de polígonos. La selección de un módulo compartido en el visor 3D agrupa las oficinas por facultad para evitar que FCET aparezca bajo el encabezado de Económicas.

Si una instalación ya tiene ediciones guardadas en `backend/storage/`, sus datos pueden prevalecer sobre los iniciales. Esas ediciones no se sobrescriben automáticamente.

## Fuentes aportadas

Las fotos, croquis y notas originales se conservan en [fcet-referencias/](fcet-referencias/). El texto del paquete se conserva como referencia recibida; este documento describe lo implementado.

| Referencia | Qué aporta |
| --- | --- |
| [fcet_original_01.jpg](fcet-referencias/fcet_original_01.jpg) | Entrada de ladrillo, marquesina y reja azul. Sustituye en la ficha la fotografía anterior de correspondencia dudosa. |
| [fcet_original_04.jpg](fcet-referencias/fcet_original_04.jpg), fotos 05 a 07 | Patio, columnas, galerías, barandas verdes, escaleras enfrentadas y cubierta parcial. |
| [fcet_original_08.jpg](fcet-referencias/fcet_original_08.jpg), foto 09 | Frente de vidrio rotulado DECANATO FCET, recepción y baño a su izquierda. |
| [fcet_original_10.jpg](fcet-referencias/fcet_original_10.jpg) | Puerta verde del baño masculino junto a las oficinas. |
| [00_planta_baja.png](fcet-referencias/00_planta_baja.png) | Esquema de acceso, patio y aproximación a escaleras. |
| [01_primer_piso.png](fcet-referencias/01_primer_piso.png) | Galería de transición y continuación de escaleras. |
| [02_segundo_piso_destinos.png](fcet-referencias/02_segundo_piso_destinos.png) | Relación provisional de baño, decanato y vicedecanato pendiente. |
| [03_corte_vertical.png](fcet-referencias/03_corte_vertical.png) | Relación PB, primer piso y segundo piso. |

Los croquis son interpretativos, no planos medidos. Las láminas del ZIP muestran la distribución inicial; la corrección posterior baja las oficinas al primer piso, mueve las entradas a los laterales y centra las escaleras. El programa Python incluido en el ZIP no se ejecutó, y la imagen conceptual generada por IA no se usó como evidencia de dimensiones, puertas o distribución.

## Maqueta implementada

- Tres niveles: planta baja, primer piso y segundo piso.
- Patio central con vacío abierto entre las plantas.
- Galerías perimetrales, columnas claras y barandas verdes.
- Escaleras enfrentadas al centro del patio, con vanos de llegada en las barandas.
- Dos entradas laterales en planta baja, con puertas de vidrio; se eliminó el acceso frontal marcado como incorrecto. Se conserva la fachada de ladrillo rojizo.
- Cubierta liviana parcial, visible al desactivar el corte.
- Frente de vidrio de decanato, recepción simplificada y baño verde a su izquierda.
- Ambientes laterales sin asignación de uso ni distribución interior inventada.

Los tramos de la ruta roja se construyen con puntos 3D que siguen las huellas de las escaleras y las galerías. Su ubicación y las proporciones son aproximadas. La vista permite explorar cada nivel, abrir el corte, mirar desde arriba, reproducir y pausar el recorrido.

## Decanato y vicedecanato

Para **decanato**, el trayecto ilustrativo termina en el frente acristalado del primer piso. El piso procede de la corrección posterior del usuario y el rótulo de oficina se observa en las fotografías.

Para **vicedecanato**, el último dibujo del usuario indica la mitad derecha del mismo frente acristalado del primer piso. Se modelan dos oficinas con separación interior, puertas de vidrio independientes, letreros propios y destinos amarillos distintos. Decanato se mantiene en la mitad izquierda. Esta aclaración sustituye la ubicación pendiente del paquete y la referencia intermedia de vice en planta baja. La distribución sigue siendo aproximada según el dibujo.

## Código y pruebas

| Archivo | Función |
| --- | --- |
| [fcet-model.ts](../web/src/fcet-model.ts) | Geometría, materiales, escaleras y trayectos. |
| [indoor-registry.ts](../web/src/indoor-registry.ts) | Habilita el botón para FCET sin cargar el motor 3D al abrir el mapa. |
| [indoor-buildings.ts](../web/src/indoor-buildings.ts) | Textos, niveles, cámara e instrucciones específicos. |
| [indoor.ts](../web/src/indoor.ts) | Visor compartido con FICCT y Politécnica. |
| [view3d.ts](../web/src/view3d.ts) | Ficha, fotografía y agrupación de facultades en módulos compartidos. |
| [fcet.spec.ts](../e2e/fcet.spec.ts) | Pruebas de recorridos, incertidumbre de vice, referencias y vista móvil. |
| [geography.test.ts](../backend/test/geography.test.ts) | Comprueba el punto propio de FCET y que Económicas conserve su referencia. |

Las versiones WebP de las referencias visibles desde el visor están en `web/public/indoor-references/fcet/`. La maqueta no es un plano de evacuación y requiere medidas o nuevos croquis para ajustar su precisión.
