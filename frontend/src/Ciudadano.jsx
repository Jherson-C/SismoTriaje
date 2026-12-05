// App del ciudadano (pensada para celular): inicio ANTES / DESPUÉS, fotos, preguntas y resultado.
import CuentaCiudadano from './CuentaCiudadano.jsx'

export default function Ciudadano() {
  return (
    <main className="min-h-dvh bg-slate-900 p-6 text-white">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">SismoTriaje</h1>
        <CuentaCiudadano />
      </div>
      <p className="mt-2 text-slate-300">App del ciudadano: en construcción.</p>
      <a href="/panel" className="mt-8 inline-block text-sm text-slate-400 underline">Soy ingeniero →</a>
    </main>
  )
}
