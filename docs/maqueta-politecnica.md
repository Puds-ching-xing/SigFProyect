# Recorrido interior ilustrativo de Politécnica

La opción **«Me encuentro en la facultad»** está disponible al seleccionar decanatura o vicedecanatura de la **Facultad Politécnica** en el visor 3D. Abre una maqueta propia de Politécnica, con recorridos diferentes en planta baja del módulo 212.

## Referencias utilizadas

El usuario proporcionó `Politecnica_referencias_IA.zip`. Sus fotografías y notas se conservan en [politecnica-referencias/](politecnica-referencias/). Los textos incluidos en ese paquete son material de referencia suministrado; la descripción de la implementación actual es este documento.

- [Directorio](politecnica-referencias/directorio_pisos.png): distingue módulos 212 y 202. Sitúa decanato y vicedecanato en planta baja del módulo 212.
- [Entrada principal](politecnica-referencias/entrada_principal.png): muestra acceso, pilares, galería, materiales y pequeños escalones exteriores.
- [Referencia de decanato](politecnica-referencias/decanato.png): muestra un rótulo direccional hacia decanato y otras dependencias; no constituye un plano de la puerta exacta.
- [Vicedecanato](politecnica-referencias/vicedecanato.png): muestra puerta de vidrio con letrero de vicedecanato.
- `exterior_*.jpg` y `patio_*.jpg`: referencias de fachadas, patio, árboles, bancos y pasarela.
- `banos.png`, `senal_extintor.png` y `conexion_incendios.png`: evidencias puntuales; no se incorporan al modelo como certificación de equipos contra incendios.

El paquete también contenía una reconstrucción generada por IA. No se utilizó para fijar medidas ni puertas. Los croquis de FICCT no se reutilizaron como planos de Politécnica.

En el menú «Ver fotos de referencia» del visor hay enlaces a versiones WebP de cinco fotografías, servidas desde `web/public/indoor-references/politecnica/`.

## Qué se modeló

- Dos bloques paralelos identificados como módulos 212 y 202.
- Ladrillo rojizo, elementos de concreto, ventanas oscuras y puertas de vidrio.
- Patio, senderos, bancos y árboles simplificados.
- Pasarela elevada entre ambos bloques, con posición y proporciones aproximadas.
- Galería de planta baja del módulo 212 y referencias de ambas oficinas.
- Un recorrido rojo propio para cada oficina y punto amarillo de destino.

La envolvente del módulo 212 usa seis niveles como representación aproximada, consistente con `building:levels=6` de la capa local de edificios. El 202 usa tres niveles como representación simplificada del directorio y las fotos. No se modelan aulas, escaleras ni distribuciones interiores de los pisos superiores: el selector permite explorar solamente planta baja, además de la vista completa de las envolventes.

## Alcance de los recorridos

El recorrido comienza en el acceso principal, se dirige a la izquierda hacia la galería del módulo 212 y termina en la referencia de la oficina seleccionada. Se puede reproducir, pausar, ver completo, girar la cámara, abrir el corte y explorar desde arriba.

El directorio fotografiado respalda el nivel y el módulo de ambas oficinas. La secuencia exacta de giros, las distancias y la posición definitiva de las puertas no quedan establecidas por un plano completo. Los tramos interiores se representan de forma ilustrativa y la interfaz lo indica. Deben ajustarse con nuevos croquis, fotografías del recorrido o medidas.

Las coordenadas geográficas anotadas en el ZIP se conservan en sus documentos originales. No se trasladaron automáticamente al inventario de oficinas ni se trataron como coordenadas interiores verificadas. La maqueta trabaja en un sistema local aproximado.

## Archivos de implementación

| Archivo | Función |
| --- | --- |
| [politecnica-model.ts](../web/src/politecnica-model.ts) | Geometrías, materiales, patio, envolventes y puntos de ruta. |
| [indoor-registry.ts](../web/src/indoor-registry.ts) | Vincula el nombre de la facultad con su recorrido sin cargar Three.js al abrir el mapa. |
| [indoor-buildings.ts](../web/src/indoor-buildings.ts) | Configuración propia de cada facultad: destinos, textos, niveles y cámara. |
| [indoor.ts](../web/src/indoor.ts) | Visor común: escena, animación, corte, selección de niveles y controles. |
| [view3d.ts](../web/src/view3d.ts) | Botón «Me encuentro en la facultad» y apertura del modelo correspondiente. |
| [politecnica.spec.ts](../e2e/politecnica.spec.ts) | Pruebas de ambos destinos, controles, referencias, geometría y pantalla móvil. |

La implementación comparte el visor con FICCT; cada facultad mantiene su distribución y sus destinos. No se modificó la llegada de las rutas exteriores ni las coordenadas de la API.
