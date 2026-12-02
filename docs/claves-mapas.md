# Configurar MapTiler y Google Maps Embed

El atlas y la API propia arrancan **sin claves**. Las dos claves externas activan funciones opcionales: MapTiler da imagen satelital y rutas peatonales; Google Maps Embed muestra Street View dentro de la página. Si el equipo ya tiene claves válidas, no hace falta crear otras.

## 1. Pegar las claves en local

Desde la raíz del repositorio, en PowerShell:

```powershell
Copy-Item web/.env.example web/.env.local
notepad web/.env.local
```

Completar las líneas `VITE_MAPTILER_KEY=` y `VITE_GOOGLE_MAPS_EMBED_KEY=` con las claves correspondientes. Guardar y reiniciar `npm run dev`. El archivo `web/.env.local` está excluido de Git. No pegar claves en el chat con una IA, en issues, commits o capturas públicas.

## 2. Crear una clave de MapTiler si falta

1. Iniciar sesión en [MapTiler Cloud](https://cloud.maptiler.com/).
2. Abrir [API keys](https://cloud.maptiler.com/account/keys/) y elegir **New key**; también se puede editar una clave existente.
3. Copiar la clave a `VITE_MAPTILER_KEY`. Esa misma clave se usa en este proyecto para el mapa satelital 2D/3D y para [rutas peatonales](https://docs.maptiler.com/cloud/api/routing/).
4. En los ajustes de la clave, limitar los orígenes HTTP permitidos a los dominios donde se usará la web. Incluir el origen local con el que realmente se abre la página y el dominio final de Vercel. Comprobar que el plan de la cuenta permite las peticiones de mapas y rutas necesarias.

Guía oficial: [crear y proteger una clave de MapTiler](https://docs.maptiler.com/guides/developer/credentials/api-key/).

## 3. Crear una clave de Google Maps Embed si falta

1. En [Google Cloud Console](https://console.cloud.google.com/), elegir o crear un proyecto y revisar la facturación asociada.
2. En la biblioteca de API, habilitar **Maps Embed API**.
3. En **Google Maps Platform → Keys & Credentials**, crear una clave o editar una existente.
4. Restringir la clave a **Maps Embed API**. En restricciones de aplicación, elegir **Sitios web** y añadir los orígenes locales y el dominio publicado. Para pruebas locales, usar las direcciones que correspondan al navegador, por ejemplo `http://localhost:5173/*` y `http://127.0.0.1:5173/*`.
5. Copiarla a `VITE_GOOGLE_MAPS_EMBED_KEY` y probar el botón de Street View. El código ya envía la política de referencia que necesita una clave restringida por sitio web.

Guía oficial: [configurar Maps Embed API](https://developers.google.com/maps/documentation/embed/get-api-key). Google indica que Maps Embed no tiene cargo por solicitud, pero exige una clave y un proyecto con facturación habilitada. Revisar siempre la configuración y los precios vigentes en [uso y facturación](https://developers.google.com/maps/documentation/embed/usage-and-billing).

## Al publicar

Configurar las dos variables `VITE_*` en el proyecto de Vercel y volver a desplegar. Como el navegador recibe esas claves, las restricciones en MapTiler y Google son la protección principal. **No hace falta configurar estas claves en Railway**: su backend propio sirve oficinas y capas, no las imágenes de mapa ni Street View.
