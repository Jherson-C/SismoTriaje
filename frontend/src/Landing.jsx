// Landing para el jurado (/demo): qué es, ejemplo de resultado, cómo funciona, tecnología, métricas en vivo y cómo probarla.
// Datos de prueba por variables de entorno (Vercel), no en el código: VITE_DEMO_USUARIO, VITE_DEMO_CLAVE, VITE_VIDEO_URL.
import { useEffect, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BrainCircuit, Camera, CheckCircle2, ClipboardCheck, HardHat, Home,
  PlayCircle, ShieldCheck, Siren, Smartphone, UserCheck,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL
const DEMO_USUARIO = import.meta.env.VITE_DEMO_USUARIO
const DEMO_CLAVE = import.meta.env.VITE_DEMO_CLAVE
const VIDEO_URL = import.meta.env.VITE_VIDEO_URL

const SECCIONES = [['como', 'Cómo funciona'], ['momentos', 'Antes y después'], ['tecnologia', 'Tecnología'],
  ['en-vivo', 'En vivo'], ['equipo', 'Equipo']]

export default function Landing() {
  return (
    <div className="min-h-dvh bg-stone-50 text-slate-900">
      <Navegacion />
      <main>
        <Portada />
        <ComoFunciona />
        <Momentos />
        <Tecnologia />
        <EnVivo />
        <Pruebalo />
        <Equipo />
        <Limites />
      </main>
      <footer className="border-t border-stone-200 py-8 text-center text-sm text-slate-500">
        SismoTriaje · ConstruThon 2026 · Equipo CT-097 · Triaje preliminar: no reemplaza la inspección de un ingeniero.
      </footer>
    </div>
  )
}

export function LogoSismo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#0f172a" />
      <path d="M116 250 L256 128 L396 250 V392 H116 Z" fill="none" stroke="#fff" strokeWidth="30" strokeLinejoin="round" />
      <path d="M86 318 H186 L216 262 L250 368 L284 230 L316 318 H426" fill="none" stroke="#f59e0b" strokeWidth="28"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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

function Portada() {
  return (
    <section id="inicio" className="relative overflow-clip">
      {/* Brillos de fondo: solo CSS, sin imágenes */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-amber-200/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-40 h-[28rem] w-[28rem] rounded-full bg-blue-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 md:pt-24 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-medium text-slate-500">ConstruThon 2026 · Equipo CT-097</p>
          <h1 className="mt-3 text-6xl font-black tracking-tight md:text-8xl">SismoTriaje</h1>
          <p className="mt-5 text-2xl font-semibold leading-snug md:text-3xl">
            Triaje sísmico con IA<br />para las viviendas del Perú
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
        <TarjetaEjemplo />
      </div>
    </section>
  )
}

// Resultados reales de la IA durante las pruebas (resumidos), para que el jurado vea qué devuelve sin probar aún
const EJEMPLOS = {
  despues: {
    etiqueta: 'Después del sismo', nivel: 'Moderado', color: 'bg-amber-400 text-slate-900', prioridad: 60,
    accion: 'Uso restringido hasta que un ingeniero lo revise.',
    vio: 'Muro de ladrillo con una grieta diagonal que lo atraviesa de arriba abajo; sin colapso ni inclinación.',
    motivos: ['Nivel moderado (+35)', 'Hay personas dentro (+20)', 'Puertas que se traban (+5)'],
    norma: 'E.070 Albañilería · Agrietamiento por corte en muros',
  },
  antes: {
    etiqueta: 'Antes del sismo', nivel: 'Vulnerabilidad alta', color: 'bg-red-500 text-white', prioridad: 80,
    accion: 'Consulta a un ingeniero colegiado antes de ampliar o reforzar.',
    vio: 'Muros portantes sin columnas ni vigas de confinamiento visibles, en una vivienda de 3 pisos.',
    motivos: ['Vulnerabilidad alta (+50)', 'Tres o más pisos (+10)', 'Construida sin ingeniero (+10)', 'Ampliaciones sin ingeniero (+10)'],
    norma: 'E.070 Albañilería · Albañilería confinada',
  },
}

function TarjetaEjemplo() {
  const [modo, setModo] = useState('despues')
  const e = EJEMPLOS[modo]
  return (
    <div className="min-w-0 rounded-3xl bg-slate-900 p-5 text-white shadow-2xl ring-1 ring-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Ejemplo de resultado real
        </span>
        <div className="flex rounded-full bg-white/10 p-1 text-xs" role="group" aria-label="Elegir ejemplo">
          {Object.entries(EJEMPLOS).map(([clave, ej]) => (
            <button key={clave} type="button" onClick={() => setModo(clave)} aria-pressed={modo === clave}
              className={`rounded-full px-3 py-1 font-semibold transition ${modo === clave ? 'bg-white text-slate-900' : 'text-slate-300'}`}>
              {ej.etiqueta}
            </button>
          ))}
        </div>
      </div>

      <div className={`mt-4 rounded-2xl p-4 ${e.color}`}>
        <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Triaje preliminar</p>
        <p className="text-3xl font-black">{e.nivel}</p>
        <p className="mt-1 text-sm font-semibold">{e.accion}</p>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-sm"><span className="text-slate-300">Prioridad de atención</span><b>{e.prioridad}/100</b></div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-amber-400" style={{ width: `${e.prioridad}%` }} />
        </div>
        <ul className="mt-2 space-y-0.5 text-xs text-slate-400">{e.motivos.map((m) => <li key={m}>• {m}</li>)}</ul>
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Qué vio la IA</p>
      <p className="mt-1 text-sm text-slate-200">{e.vio}</p>

      <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs text-amber-300 ring-1 ring-white/10">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {e.norma}
      </p>
    </div>
  )
}

function ComoFunciona() {
  const pasos = [
    [Camera, 'El ciudadano envía fotos', 'Desde el celular y sin cuenta: fotos del daño o de su casa y 4 preguntas rápidas.'],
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
    [Siren, 'Durante', 'Protegerse', 'Qué hacer mientras tiembla y los números de emergencia a un toque.'],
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

function Tecnologia() {
  const piezas = [
    ['Groq · qwen3.8-27b', 'Agentes de IA', 'Agente 1 describe las fotos; agente 2 clasifica y justifica.'],
    ['Gemini 3.5 Flash Lite', 'Respaldo de IA', 'Entra solo si Groq falla, se agota o tarda.'],
    ['Catálogo del RNE', 'Normas E.030 · E.060 · E.070 · E.080', 'La IA solo elige de esta lista: no puede inventar una norma.'],
    ['Fórmula de prioridad', 'Reglas fijas', 'Prioridad 0–100 con cada motivo a la vista. No la decide la IA.'],
    ['FastAPI en Render', 'Backend', 'Valida las fotos, les quita los metadatos y limita los envíos por IP.'],
    ['Supabase', 'Base de datos y tiempo real', 'Los casos llegan al instante al panel; fotos en un bucket privado.'],
    ['React + PWA en Vercel', 'App web instalable', 'Funciona en cualquier celular; también como APK de Android.'],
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

function Pruebalo() {
  return (
    <SeccionOscura id="pruebalo" etiqueta="Pruébalo" titulo="Dos entradas, una sola app">
      <div className="grid gap-4 md:grid-cols-2">
        <a href="/" className="group rounded-3xl bg-white p-7 text-slate-900 transition hover:-translate-y-0.5">
          <Smartphone className="h-10 w-10 text-blue-700" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-bold">Soy ciudadano</h3>
          <p className="mt-1 text-slate-600">Sin cuenta. Mejor desde el celular: toma una foto de un muro o fachada.</p>
          <span className="mt-4 inline-flex items-center gap-2 font-semibold text-blue-700">
            Abrir la app <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </a>
        <a href="/panel" className="group rounded-3xl bg-white/5 p-7 ring-1 ring-white/15 transition hover:-translate-y-0.5">
          <HardHat className="h-10 w-10 text-amber-300" aria-hidden="true" />
          <h3 className="mt-4 text-2xl font-bold">Soy ingeniero</h3>
          {DEMO_USUARIO
            ? <p className="mt-1 text-slate-300">Cuenta de prueba: <b className="text-white">{DEMO_USUARIO}</b> · clave <b className="text-white">{DEMO_CLAVE}</b></p>
            : <p className="mt-1 text-slate-300">La cuenta de prueba está en el README del repositorio.</p>}
          <span className="mt-4 inline-flex items-center gap-2 font-semibold text-amber-300">
            Abrir el panel <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </a>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        {/* qr.png se agrega al final con la URL pública; si no existe, no se muestra */}
        <img src="/qr.png" alt="Código QR para abrir la app en el celular" className="h-28 w-28 rounded-2xl bg-white p-2"
          onError={(ev) => { ev.currentTarget.style.display = 'none' }} />
        {VIDEO_URL && (
          <a href={VIDEO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-amber-300 underline">
            <PlayCircle className="h-5 w-5" aria-hidden="true" /> Ver el video de 3 minutos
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
          Es un triaje preliminar, no un dictamen: una foto no muestra el acero interno ni el suelo.
          Siempre recomienda la inspección de un ingeniero colegiado.
        </p>
      </div>
      <div className="rounded-3xl border border-stone-200 bg-white p-6">
        <h2 className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5 text-green-700" aria-hidden="true" /> Privacidad</h2>
        <p className="mt-2 text-sm text-slate-600">
          Sin cuentas para el ciudadano ni datos personales. Ubicación opcional y redondeada a ~100 m,
          fotos sin metadatos y visibles solo para el ingeniero.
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
