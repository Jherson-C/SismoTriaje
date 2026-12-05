import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Ciudadano from './Ciudadano.jsx'
import Panel from './Panel.jsx'

// Una sola app, dos entradas: "/" ciudadano (celular) y "/panel" ingeniero (celular o PC)
const Pagina = window.location.pathname.startsWith('/panel') ? Panel : Ciudadano

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Pagina />
  </StrictMode>,
)
