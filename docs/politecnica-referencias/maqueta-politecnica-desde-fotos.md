# Maqueta 3D aproximada de la Facultad Politécnica desde fotos

Este archivo acompaña el paquete `Politecnica_referencias_IA.zip`. Sigue el enfoque del documento `maqueta-ficct-desde-dibujos.md`, pero distingue lo que permiten afirmar las fotos de aquello que aún requiere croquis o una visita. No describe código implementado.

## 1. Material disponible

- `exterior_*.jpg`: seis fotos exteriores, entre ellas el frente del módulo 212.
- `patio_*.jpg`: diez fotos del patio, fachadas interiores, accesos y conexión entre bloques.
- `entrada_principal.png`: entrada fotografiada, coordenadas -17.775717, -63.194003.
- `directorio_pisos.png`: señal que distingue módulo 212 y módulo 202 y ubica oficinas por planta.
- `decanato.png` y `vicedecanato.png`: puertas y señales de destino. La primera foto suministrada para decanato muestra claramente una puerta de vicedecanato; confirmar la ubicación exacta del decanato antes de fijar la puerta en 3D.
- `banos.png`, `senal_extintor.png`, `conexion_incendios.png`: referencias puntuales de planta baja; las dos últimas no son planos de sistemas contra incendios.
- `reconstruccion_aproximada_IA.png`: ilustración generada, útil para comunicar la idea de dos bloques y puente, no como evidencia de dimensiones o posición exacta.

Los seis croquis del ZIP de FICCT pertenecen a otra facultad. No deben copiarse como planos de la Politécnica.

## 2. Forma general observada

Representar dos bloques académicos conectados por una pasarela/puente, patio entre ellos, fachadas de ladrillo rojizo, columnas grises, bandas de ventanas oscuras, senderos de ladrillo, árboles y bancas. Las fotos exteriores muestran además cobertizos y acceso desde la calle. Modelar primero la envolvente y el patio y validar la orientación con fotografías desde ambos lados.

El directorio fotografiado distingue módulo 212 y módulo 202. La asignación de cada fachada a un módulo se debe cotejar con el número visible en las fotos y con el recorrido de entrada.

## 3. Destinos y coordenadas proporcionadas

| Punto | Coordenadas | Evidencia/nota |
| --- | --- | --- |
| Entrada Politécnica | -17.775717, -63.194003 | Foto de acceso. |
| Decanato | -17.775539, -63.193935 | Coordenada proporcionada; falta foto inequívoca de su puerta. |
| Vicedecanato | -17.775578, -63.194144 | Foto con letrero de vicedecanato. |
| Baños | -17.775306, -63.194363 | Foto de puertas. |
| Señal de extintor | -17.775559, -63.194266 | La foto muestra una señal; no permite confirmar el extintor físico. |
| Gabinete rojo | -17.775319, -63.194433 | Foto de gabinete; no rotularlo como extintor portátil. |
| Conexión contra incendios | -17.775578, -63.194262 | Foto del gabinete y rótulo. |

Según las notas del recorrido, decanato y vicedecanato están en planta baja. Confirmar sus puertas y el trayecto entre entrada y oficinas antes de fijar una ruta interior.

## 4. Orden de construcción recomendado

1. Dibujar vista superior simple: módulo 212, módulo 202, patio, puente y entrada. Marcar norte y las posiciones inferidas.
2. Modelar la envolvente de ambos bloques con materiales observados, sin inventar medidas exactas.
3. Agregar pasarela, patio, árboles, bancas y senderos desde las fotos reales.
4. Modelar planta baja donde haya evidencia: acceso, pasillos visibles, baños y oficinas identificadas.
5. Dibujar la ruta desde entrada hasta decanato y vicedecanato solo después de confirmar las puertas.
6. Agregar pisos superiores únicamente con nuevos croquis/fotos o medidas.
7. Etiquetar cualquier espacio no observado como "aproximado".

## 5. Referencias que faltan para una maqueta navegable precisa

Se necesitan croquis por planta, aunque sean a mano: misma orientación en todos, ubicación de entrada, escaleras, ascensor si existe, pasillos, puente, baños y puertas de las dos oficinas. Conviene fotografiar cada giro del recorrido desde la entrada y medir al menos el ancho de un pasillo o puerta para estimar escala. Ninguna foto disponible prueba por sí sola la distribución completa de los niveles superiores.

## 6. Prompt para la otra IA

Construye una maqueta 3D ilustrativa de la Facultad Politécnica UAGRM. Usa primero las fotos reales del paquete para fachada, materiales, patio, accesos y puente entre los dos bloques. Trabaja por etapas: vista exterior y superior, planta baja, y después los niveles con croquis adicionales. Mantén coordenadas locales del modelo separadas de latitud/longitud. Sitúa decanato y vicedecanato en planta baja según las notas, pero marca sus puertas exactas como pendientes de corroboración. No reutilices los planos de FICCT. No inventes dimensiones, aulas, escaleras ni rutas interiores no observadas. Muestra qué elementos provienen de fotos, cuáles de notas y cuáles son inferencias.
