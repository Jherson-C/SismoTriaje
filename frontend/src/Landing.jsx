// Landing para el jurado (/demo): qué es, cómo probarlo y métricas en vivo.
// Datos de prueba por variables de entorno (Vercel), no en el código: VITE_DEMO_USUARIO, VITE_DEMO_CLAVE, VITE_VIDEO_URL.
import { useEffect, useState } from 'react'
import {
  Activity, AlertTriangle, BrainCircuit, Camera, CheckCircle2, ClipboardCheck, HardHat, Home,
  PlayCircle, ShieldCheck, Siren, Smartphone, UserCheck,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL
const DEMO_USUARIO = import.meta.env.VITE_DEMO_USUARIO
const DEMO_CLAVE = import.meta.env.VITE_DEMO_CLAVE
const VIDEO_URL = import.meta.env.VITE_VIDEO_URL

export default function Landing() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <Portada />
      <main className="mx-auto max-w-5xl space-y-16 px-5 py-14">
        <Metricas />
        <ComoFunciona />
        <TresMomentos />
        <IaVerificable />
        <Limites />
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        SismoTriaje · ConstruThon 2026 · Equipo CT-097
      </footer>
    </div>
  )
}

function Portada() {
  return (
    <header className="bg-gradient-to-br from-slate-900 to-blue-950 text-white">
      <div className="mx-auto max-w-5xl px-5 py-12 md:py-16">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-blue-300">
          <Activity className="h-4 w-4" aria-hidden="true" /> CONSTRUTHON 2026 · CT-097
        </p>
        <h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">SismoTriaje</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-300 md:text-xl">
          Revisa tu casa <b className="text-white">antes</b> y <b className="text-white">después</b> de un sismo.
          La IA analiza tus fotos y cita la norma peruana; un ingeniero valida y decide.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <a href="/" className="flex items-center gap-4 rounded-2xl bg-white p-5 text-slate-900 shadow-lg transition active:scale-[0.98]">
            <Smartphone className="h-10 w-10 shrink-0 text-blue-700" aria-hidden="true" />
            <span>
              <span className="block text-lg font-bold">Probar como ciudadano</span>
              <span className="text-sm text-slate-600">Sin cuenta. Mejor desde el celular.</span>
            </span>
          </a>
          <a href="/panel" className="flex items-center gap-4 rounded-2xl bg-white/10 p-5 ring-1 ring-white/30 transition active:scale-[0.98]">
            <HardHat className="h-10 w-10 shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              <span className="block text-lg font-bold">Panel del ingeniero</span>
              {DEMO_USUARIO
                ? <span className="text-sm text-slate-300">Usuario de prueba: <b className="text-white">{DEMO_USUARIO}</b> · Clave: <b className="text-white">{DEMO_CLAVE}</b></span>
                : <span className="text-sm text-slate-300">Usuario de prueba en el README.</span>}
            </span>
          </a>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-6">
          {/* qr.png se agrega al final con la URL pública; si no existe, no se muestra */}
          <img src="/qr.png" alt="Código QR para abrir la app en el celular" className="h-28 w-28 rounded-xl bg-white p-2"
            onError={(e) => { e.currentTarget.style.display = 'none' }} />
          {VIDEO_URL && (
            <a href={VIDEO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold text-blue-200 underline">
              <PlayCircle className="h-5 w-5" aria-hidden="true" /> Ver el video de 3 minutos
            </a>
          )}
        </div>
      </div>
    </header>
  )
}

function Metricas() {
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
    <section aria-labelledby="t-metricas">
      <Titulo id="t-metricas" etiqueta="En vivo">Lo que va pasando en la demo</Titulo>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tarjetas.map(([texto, valor]) => (
          <div key={texto} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-3xl font-black">{valor ?? '—'}</p>
            <p className="mt-1 text-sm text-slate-600">{texto}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {error ? 'Métricas no disponibles en este momento (el servidor puede estar despertando).'
          : 'Solo conteos: no se muestran fotos, ubicaciones ni datos de los casos. Se actualiza cada 30 s.'}
      </p>
    </section>
  )
}

function ComoFunciona() {
  const pasos = [
    [Camera, 'El ciudadano envía fotos', 'Desde el celular, sin cuenta: fotos del daño o de su casa y unas preguntas rápidas.'],
    [BrainCircuit, 'Dos agentes de IA analizan', 'Uno describe lo que se ve; otro clasifica, explica y elige la norma de un catálogo fijo.'],
    [UserCheck, 'El ingeniero valida', 'Recibe los casos ordenados por prioridad en un panel con mapa, y confirma o corrige.'],
  ]
  return (
    <section aria-labelledby="t-como">
      <Titulo id="t-como" etiqueta="Cómo funciona">De la foto a la decisión del ingeniero</Titulo>
      <ol className="grid gap-4 md:grid-cols-3">
        {pasos.map(([Icono, titulo, texto], i) => (
          <li key={titulo} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span>
              <Icono className="h-6 w-6 text-blue-700" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-bold">{titulo}</h3>
            <p className="mt-1 text-sm text-slate-600">{texto}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function TresMomentos() {
  const momentos = [
    [Home, 'Antes', 'bg-blue-50 ring-blue-200 text-blue-900',
      'Vulnerabilidad baja, media o alta de tu casa y un plan de acción con lo que conviene reforzar y su costo relativo.'],
    [Siren, 'Durante', 'bg-amber-50 ring-amber-200 text-amber-900',
      'Qué hacer mientras tiembla y números de emergencia a un toque.'],
    [ClipboardCheck, 'Después', 'bg-red-50 ring-red-200 text-red-900',
      'Semáforo leve, moderado o severo: si puedes volver a entrar, la prioridad de tu caso y la norma que lo respalda.'],
  ]
  return (
    <section aria-labelledby="t-momentos">
      <Titulo id="t-momentos" etiqueta="Ciclo completo">Te acompaña en los tres momentos</Titulo>
      <div className="grid gap-4 md:grid-cols-3">
        {momentos.map(([Icono, titulo, color, texto]) => (
          <div key={titulo} className={`rounded-2xl p-5 ring-1 ${color}`}>
            <Icono className="h-7 w-7" aria-hidden="true" />
            <h3 className="mt-2 text-xl font-bold">{titulo}</h3>
            <p className="mt-1 text-sm">{texto}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function IaVerificable() {
  const puntos = [
    'La norma citada sale de un catálogo del Reglamento Nacional de Edificaciones (E.030, E.060, E.070, E.080): la IA no puede inventarla.',
    'La prioridad 0–100 la calcula una fórmula fija que muestra cada motivo, no la IA.',
    'Reglas de seguridad que la IA no puede saltarse: con inclinación reportada el daño nunca es leve.',
    'Groq (qwen) responde primero y Gemini entra de respaldo si falla o tarda.',
    'El ingeniero confirma o corrige cada caso, y se mide el acuerdo entre la IA y el ingeniero.',
  ]
  return (
    <section aria-labelledby="t-ia">
      <Titulo id="t-ia" etiqueta="Uso de IA">IA que explica, ingeniero que decide</Titulo>
      <ul className="space-y-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        {puntos.map((p) => (
          <li key={p} className="flex gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Limites() {
  return (
    <section aria-labelledby="t-limites" className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl bg-amber-50 p-6 ring-1 ring-amber-200">
        <h2 id="t-limites" className="flex items-center gap-2 font-bold text-amber-900">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" /> Límites
        </h2>
        <p className="mt-2 text-sm text-amber-900">
          Es un triaje preliminar, no un dictamen: una foto no muestra el acero interno ni el suelo.
          Siempre recomienda la inspección de un ingeniero colegiado.
        </p>
      </div>
      <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
        <h2 className="flex items-center gap-2 font-bold">
          <ShieldCheck className="h-5 w-5 text-green-700" aria-hidden="true" /> Privacidad
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Sin cuentas para el ciudadano ni datos personales. Ubicación opcional y redondeada a ~100 m,
          fotos sin metadatos y visibles solo para el ingeniero.
        </p>
      </div>
    </section>
  )
}

function Titulo({ id, etiqueta, children }) {
  return (
    <div className="mb-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">{etiqueta}</p>
      <h2 id={id} className="text-2xl font-bold md:text-3xl">{children}</h2>
    </div>
  )
}
