import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// En local, /api/* se reenvía al backend (VITE_API_URL=/api): el celular solo necesita llegar al 5173
const pruebasDesdeLaPc = {
  allowedHosts: ['.trycloudflare.com'],
  proxy: { '/api': { target: 'http://localhost:8000', rewrite: (ruta) => ruta.replace(/^\/api/, '') } },
}

export default defineConfig(({ mode }) => ({
  // Para probar en celulares usar `npm run build` + `npm run preview`: `npm run dev` recarga la página
  // cuando se abre la cámara y se pierde la foto
  server: pruebasDesdeLaPc,
  preview: pruebasDesdeLaPc,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // La landing (Netlify) no es app: su service worker se borra solo para que nadie vea una versión vieja
      selfDestroying: mode === 'landing' || mode === 'apk', // en el APK los archivos ya vienen dentro: sin caché vieja
      // 'prompt': no recargar la app a mitad de un reporte ('autoUpdate' perdería la foto)
      registerType: 'prompt',
      manifest: {
        name: 'SismoTriaje',
        short_name: 'SismoTriaje',
        description: 'Revisa tu casa antes y después de un sismo',
        lang: 'es',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: '/',
        // Poner los íconos finales en public/ con estos nombres
        icons: [
          { src: '/icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
}))
