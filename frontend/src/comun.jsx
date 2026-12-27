// Lo compartido entre Ciudadano y Panel (niveles, textos, utilidades). Dueña: app del ciudadano.
// Sin .env: en desarrollo usa el backend local y publicada usa la API en Render.
export const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://sismotriaje-api.onrender.com')
