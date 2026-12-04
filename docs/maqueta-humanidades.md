# Maqueta de Humanidades

Última corrección: el marcador corresponde al bloque horizontal junto al curichi, módulo 254, según la captura aportada. Ambas oficinas usan el centro institucional del módulo 254 conservado en `backend/data/layers/modulos.geojson`; no una coordenada de puerta. El antiguo edificio del módulo 262 permanece en el mapa, sin marcador de estas oficinas.

El bloque principal tiene tres niveles: PB + pisos 1 y 2. Decanatura y vicedecanatura están en la fila posterior de PB, con puertas de vidrio al pasillo. Arriba se representan aulas y pasillos esquemáticos. La escalera gira alrededor de un pilar central, con hueco en las losas y pasarela al nivel superior. Hay pilares en el pasillo.

Un puente-pasillo amplio y diagonal conecta únicamente el piso 2 (último nivel, altura ilustrativa 6,6 m) con el último piso del bloque vertical vecino, representado como envolvente de tres niveles. El puente no existe en PB ni en piso 1. La ruta a las oficinas rodea el edificio por fuera en PB y entra por las puertas de vidrio posteriores, sin subir al puente. Ese bloque y su techo no pertenecen a las colecciones que se abren con el corte del principal, por lo que permanecen cerrados. El control empieza desmarcado. El curichi se incluye como contexto.

Referencias: [ubicación corregida](humanidades-referencias/reubicacion-modulo-254.png) y [croquis de niveles y puente](humanidades-referencias/tres-niveles-puente-escaleras.png). Implementación en `web/src/humanidades-model.ts`; configuración en `indoor-buildings.ts`. Altura exterior ilustrativa del conjunto: 9,9 m. Se mantienen los contornos cartográficos.

Los usos y divisiones superiores, medidas, materiales no especificados y geometría del puente son aproximados. No es un plano de evacuación.

La corrección del [puente elevado y camino exterior](humanidades-referencias/correccion-puente-elevado.png) sustituye el trazado anterior del puente en planta baja. Al seleccionar piso 2, el bloque vecino cerrado sigue visible para mostrar la conexión.
