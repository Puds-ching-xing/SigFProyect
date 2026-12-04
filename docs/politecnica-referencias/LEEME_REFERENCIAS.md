# Referencias para modelar la Facultad Politécnica (UAGRM)

## Cómo usar este paquete
- `exterior_*.jpg` y `patio_*.jpg`: fotos reales de fachadas, accesos, patio y puente. Úsalas como fuente principal.
- `entrada_principal.png`, `directorio_pisos.png` y demás PNG: fotos reales de puntos específicos.
- `reconstruccion_aproximada_IA.png`: ilustración generada por IA; sirve solo para comunicar la idea de dos bloques conectados. No demuestra geometría, dimensiones, pisos ni distribución reales.

## Datos observados / proporcionados
- Facultad Politécnica UAGRM, Santa Cruz de la Sierra. Dos bloques conectados por un puente/pasarela.
- Fachadas de ladrillo rojizo, ventanas oscuras, columnas de concreto; patio con árboles, senderos y bancas.
- Decanato y vicedecanato en planta baja según el recorrido proporcionado.
- Entrada: -17.775717, -63.194003. Decanato: -17.775539, -63.193935. Vicedecanato: -17.775578, -63.194144. Baños: -17.775306, -63.194363.
- La imagen `directorio_pisos.png` distingue Módulo 212 y Módulo 202. Para ubicar oficinas, usa los letreros y las fotos antes que inferirlos de la ilustración.

## Prompt sugerido para la otra IA
Genera un modelo 3D aproximado de la Facultad Politécnica de la UAGRM. Usa las fotografías reales como referencia prioritaria para materiales, fachada, accesos, patio y puente entre los dos bloques. Modela los módulos y la pasarela sin inventar medidas exactas ni aulas que no se vean. Sitúa decanato y vicedecanato en planta baja, de acuerdo con las fotos y notas. Señala como aproximadas las zonas sin evidencia visual. Primero entrega vista exterior en perspectiva y vista superior simple; luego prepara niveles interiores solo donde existan referencias suficientes. Mantén claramente separados elementos fotografiados y elementos inferidos.
