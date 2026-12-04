import {defineConfig} from 'vite';
import {resolve} from 'node:path';

export default defineConfig({
  server: { proxy: { '/api/v1': 'http://127.0.0.1:3001' } },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if(id.includes('/node_modules/three/'))return 'three-vendor';
          if(id.includes('/node_modules/maplibre-gl/'))return 'maplibre-vendor';
        }
      },
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        view3d: resolve(import.meta.dirname, '3d.html')
      }
    }
  }
});
