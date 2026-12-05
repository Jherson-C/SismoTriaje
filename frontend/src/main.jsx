import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Ciudadano from './Ciudadano.jsx'
import Panel from './PanelIngeniero.jsx'
import Landing from './Landing.jsx'

// Una sola app: "/" ciudadano (celular), "/panel" ingeniero (celular o PC), "/demo" landing para el jurado.
// VITE_SITIO=landing: build aparte (Netlify) donde toda ruta muestra la landing.
const ruta = window.location.pathname
const soloLanding = import.meta.env.VITE_SITIO === 'landing'
const Pagina = soloLanding || ruta.startsWith('/demo') ? Landing : ruta.startsWith('/panel') ? Panel : Ciudadano

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Pagina />
  </StrictMode>,
)
