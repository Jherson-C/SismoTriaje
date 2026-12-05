import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Ciudadano from './Ciudadano.jsx'
import Panel from './PanelIngeniero.jsx'
import Landing from './Landing.jsx'

// Una sola app: "/" ciudadano (celular), "/panel" ingeniero (celular o PC), "/demo" landing para el jurado
const ruta = window.location.pathname
const Pagina = ruta.startsWith('/panel') ? Panel : ruta.startsWith('/demo') ? Landing : Ciudadano

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Pagina />
  </StrictMode>,
)
