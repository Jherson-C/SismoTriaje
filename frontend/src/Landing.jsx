// Landing (/demo): qué es, cómo funciona, tecnología y cómo probarla.
import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import LogoSismo from './LogoSismo.jsx'
import { API_URL } from './comun.jsx'
import { EJEMPLOS } from './demo.js'
import { DEMO } from './supabase.js'
import {
  Activity, AlertTriangle, ArrowRight, Download, BrainCircuit, Camera, CheckCircle2, ClipboardCheck, HardHat, Home,
  Monitor, PlayCircle, Siren, Smartphone, UserCheck,
} from 'lucide-react'

const DEMO_USUARIO = import.meta.env.VITE_DEMO_USUARIO
const DEMO_CLAVE = import.meta.env.VITE_DEMO_CLAVE
const VIDEO_URL = import.meta.env.VITE_VIDEO_URL || 'https://youtu.be/9jeXSmXIQqg'
// Vacío = la landing vive dentro de la app (/demo); en su propio sitio apunta a la app publicada
const APP_URL = import.meta.env.VITE_APP_URL || ''
// URL del APK de Android (TWA de PWABuilder); vacío = no se muestra el botón
const APK_URL = import.meta.env.VITE_APK_URL

const SECCIONES = [['problema', 'Por qué importa'], ['como', 'Cómo funciona'], ['momentos', 'Antes y después'], ['ingeniero', 'Panel del ingeniero'], ['tecnologia', 'Tecnología'],
  ...(DEMO ? [] : [['en-vivo', 'En vivo']]), ['pruebalo', 'Guía de prueba'], ['equipo', 'Equipo']]

export default function Landing() {
  return (
    <div className="min-h-dvh bg-stone-50 text-slate-900">
      <Navegacion />
      <main>
        <Portada />
        <PorQueImporta />
        <ComoFunciona />
        <Momentos />
        <PanelDelIngeniero />
        <Tecnologia />
        {!DEMO && <EnVivo />}
        <Pruebalo />
        <Equipo />
        <Limites />
      </main>
      <footer className="border-t border-stone-200 py-8 text-center text-sm text-slate-500">
        SismoTriaje · ConstruThon 2026 · Equipo CT-097 · Evaluación preliminar: no reemplaza la inspección de un ingeniero.
      </footer>
    </div>
  )
}

function Navegacion() {
  return (
    <header className="sticky top-3 z-50 mx-auto mt-3 flex max-w-6xl items-center justify-between gap-4 rounded-full
      border border-white/60 bg-white/70 px-4 py-2 shadow-sm backdrop-blur-md md:mx-6 lg:mx-auto">
      <a href="#inicio" className="flex items-center gap-2 font-bold">
        <LogoSismo className="h-8 w-8" /> SismoTriaje
      </a>
      <nav aria-label="Secciones" className="hidden gap-6 text-sm text-slate-600 md:flex">
        {SECCIONES.map(([id, texto]) => <a key={id} href={`#${id}`} className="hover:text-slate-900">{texto}</a>)}
      </nav>
      <a href="#pruebalo" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
        Probar la app
      </a>
    </header>
  )
}

const PORTADA = EJEMPLOS[0]

function Portada() {
  return (
    <section id="inicio" className="relative overflow-clip">
      {/* Brillos de fondo: solo CSS, sin imágenes */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-amber-200/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-40 h-[28rem] w-[28rem] rounded-full bg-blue-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-16 md:pt-24 lg:grid-cols-[3fr_2fr]">
        <div>
          <p className="text-sm font-medium text-slate-500">ConstruThon 2026 · Equipo CT-097</p>
          <h1 className="mt-3 text-5xl font-black tracking-tight sm:text-6xl md:text-7xl">SismoTriaje</h1>
          <p className="mt-5 text-2xl font-semibold leading-snug md:text-3xl">
            Asistente de evaluación sísmica<br />para las viviendas del Perú
          </p>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Fotografía tu casa <b className="text-slate-900">antes</b> de un sismo para saber qué reforzar, o{' '}
            <b className="text-slate-900">después</b> para saber si puedes volver a entrar. La IA explica y cita la norma;
            un ingeniero valida y decide.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#pruebalo" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-700">
              Probar la app <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#como" className="rounded-full border border-slate-300 bg-white px-6 py-3 font-semibold transition hover:border-slate-500">
              Ver cómo funciona
            </a>
          </div>
        </div>
        <figure>
          <img src={PORTADA.fotos[0]} alt="Muro interior con grietas en forma de X después de un sismo"
            className="aspect-[4/5] w-full rounded-3xl object-cover shadow-xl" />
          <figcaption className="mt-3 text-sm text-slate-600">
            <b className="text-red-700">Daño {PORTADA.ia.nivel}.</b> Así clasificó la IA esta foto real.{' '}
            <a href={PORTADA.credito.url} target="_blank" rel="noreferrer" className="underline">
              Foto: {PORTADA.credito.autor} ({PORTADA.credito.licencia})
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

// Cifras verificadas con su fuente (no se publican números sin fuente)
const CIFRAS = [
  ['7 de cada 10', 'viviendas del Perú urbano son autoconstruidas', 'GRADE para ADI Perú, 2024',
    'https://grade.org.pe/wp-content/uploads/GRADEADI_AUTOCONSTRUCCION.pdf'],
  ['4 de cada 5', 'viviendas autoconstruidas no siguieron buenas prácticas constructivas', 'GRADE para ADI Perú, 2024',
    'https://grade.org.pe/wp-content/uploads/GRADEADI_AUTOCONSTRUCCION.pdf'],
  ['596', 'fallecidos en el sismo de Pisco de 2007 (magnitud 7.9)', 'INDECI, vía Andina',
    'https://andina.pe/agencia/noticia-a-15-anos-una-tragedia-paso-pisco-15-agosto-del-2007-905304.aspx'],
  ['Zona 4', 'la costa, incluida Lima, está en la zona de mayor peligro sísmico', 'Norma E.030 Diseño Sismorresistente', null],
]

// Catálogo público del USGS (gratis, permite llamarlo desde el navegador). Recuadro que cubre el Perú;
// se filtran los que el USGS ubica en "Peru" porque el recuadro toca países vecinos.
const DIAS_SISMOS = 30
function urlSismos() {
  const desde = new Date(Date.now() - DIAS_SISMOS * 864e5).toISOString().slice(0, 10)
  return 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&orderby=time&minmagnitude=4' +
    `&starttime=${desde}&minlatitude=-18.6&maxlatitude=0.1&minlongitude=-82.5&maxlongitude=-68.4`
}

const fechaLima = (ms) => new Date(ms).toLocaleString('es-PE', {
  timeZone: 'America/Lima', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
})
// "7 km ENE of Carhuamayo, Peru" -> "7 km ENE de Carhuamayo" (W = oeste)
const lugar = (texto = '') => texto.replace(/^(near|off) the coast of .*Peru$/i, 'Frente a la costa del Perú').replace(/, Peru$/i, '').replace(/ of /, ' de ')
  .replace(/^(\d+ km )([NSEW]+)/, (_, km, dir) => km + dir.replaceAll('W', 'O'))
const colorMagnitud = (m) => (m >= 6 ? '#dc2626' : m >= 5 ? '#ea580c' : '#d97706')

function PorQueImporta() {
  return (
    <SeccionClara id="problema" etiqueta="Por qué importa" titulo="El riesgo es real y es hoy">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CIFRAS.map(([cifra, texto, fuente, url]) => (
          <div key={cifra} className="flex flex-col rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="text-4xl font-black">{cifra}</p>
            <p className="mt-1 flex-1 text-slate-700">{texto}</p>
            <p className="mt-3 text-xs text-slate-500">
              Fuente: {url ? <a href={url} target="_blank" rel="noreferrer" className="underline">{fuente}</a> : fuente}
            </p>
          </div>
        ))}
      </div>
      <SismosEnVivo />
    </SeccionClara>
  )
}

function SismosEnVivo() {
  const [sismos, setSismos] = useState(null) // null = cargando
  const [error, setError] = useState(false)
  const mapaRef = useRef(null)

  useEffect(() => {
    fetch(urlSismos())
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((datos) => setSismos(datos.features.filter((f) => /peru/i.test(f.properties.place || ''))))
      .catch(() => setError(true))
  }, [])

  useEffect(() => {
    if (!sismos || !mapaRef.current) return
    const mapa = L.map(mapaRef.current, { scrollWheelZoom: false, dragging: !L.Browser.mobile })
      .setView([-9.4, -75.3], 5)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(mapa)
    sismos.forEach((f) => {
      const [lng, lat] = f.geometry.coordinates
      const m = f.properties.mag
      L.circleMarker([lat, lng], {
        radius: 3 + (m - 4) * 4, weight: 1, color: '#ffffff', fillColor: colorMagnitud(m), fillOpacity: 0.85,
      }).bindTooltip(`M${m.toFixed(1)} · ${lugar(f.properties.place)} · ${fechaLima(f.properties.time)}`).addTo(mapa)
    })
    return () => mapa.remove()
  }, [sismos])

  const mayor = sismos?.reduce((a, b) => (b.properties.mag > (a?.properties.mag ?? 0) ? b : a), null)

  return (
    <div className="mt-6 grid gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm lg:grid-cols-5">
      <div className="lg:col-span-2">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-600">
          <Activity className="h-4 w-4" aria-hidden="true" /> El Perú tiembla hoy
        </p>
        {error ? (
          <p className="mt-3 text-slate-600">No se pudo cargar el catálogo de sismos en este momento.</p>
        ) : !sismos ? (
          <p className="mt-3 text-slate-600">Cargando sismos recientes...</p>
        ) : (
          <>
            <p className="mt-2 text-5xl font-black">{sismos.length}</p>
            <p className="text-slate-700">sismos de magnitud 4 o más en los últimos {DIAS_SISMOS} días</p>
            {mayor && (
              <p className="mt-2 text-sm text-slate-600">
                El más fuerte: <b>M{mayor.properties.mag.toFixed(1)}</b>, {lugar(mayor.properties.place)} ({fechaLima(mayor.properties.time)})
              </p>
            )}
            <ul className="mt-4 divide-y divide-stone-100 text-sm">
              {sismos.slice(0, 5).map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-3 py-1.5">
                  <span className="min-w-0 truncate text-slate-700">{lugar(f.properties.place)}</span>
                  <span className="shrink-0 text-slate-500">
                    <b style={{ color: colorMagnitud(f.properties.mag) }}>M{f.properties.mag.toFixed(1)}</b> · {fechaLima(f.properties.time)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-3 text-xs text-slate-500">
          Fuente: <a href="https://earthquake.usgs.gov/earthquakes/search/" target="_blank" rel="noreferrer" className="underline">
            catálogo del USGS</a>
        </p>
      </div>
      <div ref={mapaRef} className="z-0 h-72 rounded-2xl border border-stone-200 bg-stone-100 lg:col-span-3"
        aria-label="Mapa de sismos recientes en el Perú" />
    </div>
  )
}

function ComoFunciona() {
  const pasos = [
    [Camera, 'El ciudadano envía fotos', 'Desde el celular, con cuenta opcional: fotos del daño o de su casa y unas preguntas rápidas.'],
    [BrainCircuit, 'Dos agentes de IA analizan', 'Uno describe lo que se ve. El otro clasifica, explica y elige la norma de un catálogo fijo.'],
    [UserCheck, 'El ingeniero decide', 'Recibe los casos ordenados por prioridad en un panel con mapa, y los confirma o corrige.'],
  ]
  return (
    <SeccionOscura id="como" etiqueta="Cómo funciona" titulo="De la foto a la decisión del ingeniero">
      <ol className="grid gap-4 md:grid-cols-3">
        {pasos.map(([Icono, titulo, texto], i) => (
          <li key={titulo} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-amber-400 font-bold text-slate-900">{i + 1}</span>
              <Icono className="h-6 w-6 text-amber-300" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold">{titulo}</h3>
            <p className="mt-1 text-sm text-slate-400">{texto}</p>
          </li>
        ))}
      </ol>
    </SeccionOscura>
  )
}

function Momentos() {
  const momentos = [
    [Home, 'Antes', 'Prevenir', 'Vulnerabilidad baja, media o alta y un plan de acción: qué reforzar y su costo relativo.'],
    [Siren, 'Durante', 'Protegerse', 'Modo pánico con silbato y linterna, detector de movimiento del celular y los números de emergencia a un toque.'],
    [ClipboardCheck, 'Después', 'Responder', 'Semáforo leve, moderado o severo: si puedes volver a entrar y la prioridad de tu caso.'],
  ]
  return (
    <SeccionClara id="momentos" etiqueta="Ciclo completo" titulo="Te acompaña antes, durante y después">
      <div className="grid gap-4 md:grid-cols-3">
        {momentos.map(([Icono, titulo, verbo, texto]) => (
          <div key={titulo} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
            <Icono className="h-8 w-8 text-slate-900" aria-hidden="true" />
            <p className="mt-4 text-sm font-semibold text-amber-600">{verbo}</p>
            <h3 className="text-2xl font-bold">{titulo}</h3>
            <p className="mt-2 text-slate-600">{texto}</p>
          </div>
        ))}
      </div>
    </SeccionClara>
  )
}

// Qué hace el panel y qué valida el ingeniero: la IA ordena y explica, la persona decide (art. 2.3)
function PanelDelIngeniero() {
  const hace = [
    [ClipboardCheck, 'Cola por prioridad', 'Los casos llegan al instante, ordenados de 0 a 100 por una fórmula fija: daño, personas dentro, gas, material y autoconstrucción.'],
    [Activity, 'Resumen y mapa', 'Cuántos casos pendientes hay, cuántos en rojo y con alerta de gas, y dónde están (ubicación redondeada a ~100 m).'],
    [Camera, 'Todo el caso en una vista', 'Fotos del ciudadano, qué vio la IA, por qué eligió ese nivel, su confianza, las normas citadas y las respuestas a las preguntas.'],
    [Smartphone, 'Funciona sin señal', 'Si se cae la red en la zona del sismo, sus validaciones se guardan en el equipo y se envían solas al volver la conexión.'],
  ]
  const valida = [
    'Que el daño descrito por la IA coincida con lo que se ve en las fotos.',
    'El nivel: lo confirma o lo corrige (leve, moderado o severo; o vulnerabilidad baja, media o alta).',
    'Que las normas citadas apliquen al caso (E.030, E.060, E.070, E.080).',
    'Los motivos de la prioridad, para decidir a quién visitar primero.',
    'Una nota técnica: inspección presencial, refuerzo o qué revisar.',
  ]
  return (
    <SeccionClara id="ingeniero" etiqueta="Panel del ingeniero" titulo="La IA ordena y explica. El ingeniero decide.">
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-3">
          {hace.map(([Icono, titulo, texto]) => (
            <div key={titulo} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
              <Icono className="h-8 w-8 text-slate-900" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-bold">{titulo}</h3>
              <p className="mt-1 text-slate-600">{texto}</p>
            </div>
          ))}
        </div>
        <div className="rounded-3xl bg-[#0f1f3d] p-7 text-white lg:col-span-2">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-300">
            <UserCheck className="h-5 w-5" aria-hidden="true" /> Qué valida el ingeniero
          </p>
          <ul className="mt-5 space-y-3">
            {valida.map((texto) => (
              <li key={texto} className="flex gap-3 text-slate-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" /> {texto}
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-2xl bg-white/10 p-4 text-sm text-slate-200">
            El ciudadano ve en "Mis reportes" si el ingeniero confirmó o corrigió a la IA y su nota. El panel guarda ambos niveles
            (IA e ingeniero), así se mide cuánto acierta la IA. En la versión completa solo entran cuentas de ingeniero creadas por un administrador.
          </p>
        </div>
      </div>
    </SeccionClara>
  )
}

function Tecnologia() {
  const piezas = [
    ['Groq · qwen3.8-27b', 'Agentes de IA', 'Agente 1 describe las fotos; agente 2 clasifica y justifica.'],
    ['Gemini 3.5 Flash Lite', 'Respaldo de IA', 'Entra solo si Groq falla, se agota o tarda.'],
    ['Catálogo del RNE', 'Normas E.030 · E.060 · E.070 · E.080', 'La IA solo elige de esta lista: no puede inventar una norma.'],
    ['Fórmula de prioridad', 'Reglas fijas', 'Prioridad 0–100 con cada motivo a la vista. No la decide la IA.'],
    ['FastAPI en Render', 'Backend', 'Valida las fotos, les quita los metadatos y limita los envíos por IP.'],
    ['Supabase', 'Base de datos y tiempo real', 'Versión completa: casos al instante en el panel y fotos en un bucket privado. La demo no lo necesita.'],
    ['React + PWA', 'App web instalable', 'Funciona en cualquier celular (Android o iPhone) desde el navegador.'],
    ['Leaflet + OpenStreetMap', 'Mapa', 'Ubicación opcional y redondeada a ~100 m para priorizar zonas.'],
  ]
  return (
    <SeccionOscura id="tecnologia" etiqueta="Tecnología" titulo="IA que explica, ingeniero que decide">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {piezas.map(([nombre, tipo, texto]) => (
          <div key={nombre} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
            <h3 className="font-bold">{nombre}</h3>
            <p className="text-sm font-semibold text-amber-300">{tipo}</p>
            <p className="mt-2 text-sm text-slate-400">{texto}</p>
          </div>
        ))}
      </div>
    </SeccionOscura>
  )
}

function EnVivo() {
  const [m, setM] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const cargar = () => fetch(`${API_URL}/metricas`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((datos) => { setM(datos); setError(false) })
      .catch(() => setError(true))
    cargar()
    const t = setInterval(cargar, 30000)
    return () => clearInterval(t)
  }, [])

  const tarjetas = [
    ['Casos analizados', m?.casos],
    ['Antes del sismo', m?.antes],
    ['Después del sismo', m?.despues],
    ['Revisados por ingeniero', m?.revisados],
    ['Acuerdo IA–ingeniero', m?.acuerdo_ia_ingeniero == null ? null : `${m.acuerdo_ia_ingeniero}%`],
  ]
  return (
    <SeccionClara id="en-vivo" etiqueta="En vivo" titulo="Lo que va pasando en la demo">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tarjetas.map(([texto, valor]) => (
          <div key={texto} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="text-4xl font-black">{valor ?? '—'}</p>
            <p className="mt-1 text-sm text-slate-600">{texto}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-slate-500">
        {error ? 'Métricas no disponibles en este momento (el servidor puede estar despertando).'
          : 'Solo conteos: no se muestran fotos, ubicaciones ni datos de los casos. Se actualiza cada 30 s.'}
      </p>
    </SeccionClara>
  )
}

// Cada paso dice qué hacer y qué se debe ver
const GUIA = [
  ['Ciudadano · Después del sismo', [
    'Abre la app y elige "Grieta en X" en los casos reales.',
    'Revisa las preguntas de seguridad y toca "Obtener resultado".',
  ], 'Semáforo, prioridad 0–100 con cada motivo, qué vio la IA, por qué y la norma que aplica.'],
  ['Ingeniero · Panel', [
    'En el resultado toca "Revisar este caso como ingeniero".',
    'Mira las fotos, confirma o corrige el nivel, escribe una nota y valida.',
  ], 'El caso pasa a "revisado" y el ciudadano recibe la respuesta en "Mis reportes".'],
  ['Ciudadano · Antes del sismo', [
    'Elige "Vivienda autoconstruida" o "Casa de tapial".',
    'Completa la ficha y toca "Analizar". Descarga el informe en PDF.',
  ], 'Vulnerabilidad baja, media o alta y un plan: qué reforzar y su costo relativo.'],
]

function Pruebalo() {
  return (
    <SeccionOscura id="pruebalo" etiqueta="Pruébalo" titulo="Guía de prueba en 3 minutos">
      <ol className="mb-10 grid gap-4 md:grid-cols-3">
        {GUIA.map(([titulo, pasos, resultado], i) => (
          <li key={titulo} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-400 font-bold text-slate-900">{i + 1}</span>
              <h3 className="font-bold">{titulo}</h3>
            </div>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-slate-300">
              {pasos.map((paso) => <li key={paso}>{paso}</li>)}
            </ul>
            <p className="mt-4 text-sm text-slate-400"><b className="text-amber-300">Debes ver:</b> {resultado}</p>
          </li>
        ))}
      </ol>
      <p className="mb-6 text-sm text-slate-400">
        Los casos de ejemplo responden al instante con el análisis que la IA dio a esas fotos. También puedes subir una foto propia:
        se analiza en vivo y la primera puede tardar hasta 1 minuto.
      </p>
      {APK_URL && (
        <div className="mb-6 flex flex-wrap items-center gap-5 rounded-3xl bg-white p-6 text-slate-900">
          {/* qr-apk.png apunta a https://sismotriaje-landing.onrender.com/sismotriaje.apk */}
          <img src="/qr-apk.png" alt="Código QR para descargar el APK de Android" className="h-32 w-32 rounded-2xl ring-1 ring-slate-200 p-1.5"
            onError={(ev) => { ev.currentTarget.style.display = 'none' }} />
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-blue-700">
              <Smartphone className="h-5 w-5" aria-hidden="true" /> Prueba en el celular
            </p>
            <h3 className="text-2xl font-bold">Instala la app de Android (APK)</h3>
            <p className="text-slate-600">Escanea el QR con la cámara o descárgala aquí. Al instalar, permite "orígenes desconocidos".</p>
            <a href={APK_URL} download className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 font-semibold text-white">
              <Download className="h-5 w-5" aria-hidden="true" /> Descargar APK
            </a>
          </div>
        </div>
      )}
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-300">
        <Monitor className="h-5 w-5" aria-hidden="true" /> Prueba en la PC (versión de navegador)
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <a href={`${APP_URL}/`} className="group rounded-3xl bg-white/5 p-7 ring-1 ring-white/15 transition hover:-translate-y-0.5">
          <Monitor className="h-10 w-10 text-blue-300" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-bold">Soy ciudadano</h3>
          <p className="mt-1 text-slate-300">Elige un caso real o sube la foto de un muro o fachada. Sin cuenta.</p>
          <span className="mt-4 inline-flex items-center gap-2 font-semibold text-blue-300">
            Abrir en el navegador <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </a>
        <a href={`${APP_URL}/panel`} className="group rounded-3xl bg-white/5 p-7 ring-1 ring-white/15 transition hover:-translate-y-0.5">
          <HardHat className="h-10 w-10 text-amber-300" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-bold">Soy ingeniero</h3>
          {DEMO_USUARIO
            ? <p className="mt-1 text-slate-300">Panel en el navegador. Cuenta de prueba: <b className="text-white">{DEMO_USUARIO}</b> · clave <b className="text-white">{DEMO_CLAVE}</b></p>
            : <p className="mt-1 text-slate-300">Cola por prioridad, mapa y validación de casos. {DEMO && 'Sin cuenta ni contraseña.'}</p>}
          <span className="mt-4 inline-flex items-center gap-2 font-semibold text-amber-300">
            Abrir el panel <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </a>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        {VIDEO_URL && (
          <a href={VIDEO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-amber-300 underline">
            <PlayCircle className="h-5 w-5" aria-hidden="true" /> Ver el video (2 minutos)
          </a>
        )}
      </div>
    </SeccionOscura>
  )
}

function Equipo() {
  const equipo = [
    ['Jherson', 'Backend, agentes de IA e infraestructura'],
    ['Nicole', 'App del ciudadano'],
    ['José', 'Panel del ingeniero y despliegue'],
  ]
  return (
    <SeccionClara id="equipo" etiqueta="Equipo CT-097" titulo="Quiénes lo hicimos">
      <div className="grid gap-4 md:grid-cols-3">
        {equipo.map(([nombre, rol]) => (
          <div key={nombre} className="flex items-center gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-slate-900 text-lg font-bold text-white">{nombre[0]}</span>
            <span><b className="block">{nombre}</b><span className="text-sm text-slate-600">{rol}</span></span>
          </div>
        ))}
      </div>
    </SeccionClara>
  )
}

function Limites() {
  return (
    <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-20 md:grid-cols-2">
      <div className="rounded-3xl bg-amber-50 p-6 ring-1 ring-amber-200">
        <h2 className="flex items-center gap-2 font-bold text-amber-900"><AlertTriangle className="h-5 w-5" aria-hidden="true" /> Límites</h2>
        <p className="mt-2 text-sm text-amber-900">
          Es una evaluación preliminar, no un dictamen: una foto no muestra el acero interno ni el suelo.
          Siempre recomienda la inspección de un ingeniero colegiado.
        </p>
      </div>
      <div className="rounded-3xl border border-stone-200 bg-white p-6">
        <h2 className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5 text-green-700" aria-hidden="true" /> Privacidad</h2>
        <p className="mt-2 text-sm text-slate-600">
          {DEMO
            ? 'La demo no pide cuenta: tus casos quedan en tu navegador. Si subes una foto propia, se envía al servidor y a un proveedor de IA (Groq o Google Gemini) para analizarla; no subas fotos con personas ni documentos.'
            : 'El ciudadano puede usarla sin cuenta; si crea una, solo se pide su correo. Ubicación opcional y redondeada a ~100 m, fotos sin metadatos y visibles solo para el ingeniero.'}
        </p>
      </div>
    </section>
  )
}

function SeccionOscura({ id, etiqueta, titulo, children }) {
  return (
    <section id={id} className="relative scroll-mt-20 overflow-clip bg-slate-950 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-0 h-[30rem] w-[30rem] rounded-full bg-amber-500/15 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-5 py-20">
        <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">{etiqueta}</p>
        <h2 className="mb-10 mt-2 text-3xl font-bold md:text-5xl">{titulo}</h2>
        {children}
      </div>
    </section>
  )
}

function SeccionClara({ id, etiqueta, titulo, children }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <p className="text-sm font-semibold uppercase tracking-wider text-amber-600">{etiqueta}</p>
      <h2 className="mb-10 mt-2 text-3xl font-bold md:text-5xl">{titulo}</h2>
      {children}
    </section>
  )
}
