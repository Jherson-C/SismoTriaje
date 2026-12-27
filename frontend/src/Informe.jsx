import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Capacitor } from '@capacitor/core'
import { ejemploDeFotos } from './demo.js'
import LogoSismo from './LogoSismo.jsx'

const COLOR = { ROJO: '#b91c1c', AMBAR: '#b45309', VERDE: '#15803d' }

/** Informe en PDF con la impresión del navegador: imprimir(reporte) abre "Guardar como PDF". */
export function useInforme(notify) {
  const [reporte, setReporte] = useState(null)

  useEffect(() => {
    if (!reporte) return
    let vigente = true
    const tituloPagina = document.title
    const restaurar = () => { document.title = tituloPagina }
    // Esperar las fotos: si no, el PDF sale con recuadros vacíos
    const fotos = [...document.querySelectorAll('.informe img')].map((img) => img.decode().catch(() => {}))
    Promise.all(fotos).then(() => {
      if (!vigente) return
      document.title = `SismoTriaje-${reporte.id}` // nombre sugerido del archivo
      window.addEventListener('afterprint', restaurar, { once: true })
      window.print()
    })
    return () => {
      vigente = false
      window.removeEventListener('afterprint', restaurar)
      restaurar()
    }
  }, [reporte])

  const imprimir = (r) => {
    // El WebView de Android no implementa window.print()
    if (Capacitor.isNativePlatform()) return notify('Para guardar el PDF abre la versión web de SismoTriaje')
    setReporte({ ...r }) // copia nueva: permite imprimir dos veces el mismo
  }
  return { imprimir, informe: reporte && createPortal(<Informe r={reporte} />, document.body) }
}

function Bloque({ titulo, children }) {
  return (
    <section style={{ breakInside: 'avoid' }} className="mt-5">
      <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-600">{titulo}</h2>
      <div className="mt-2 text-sm leading-relaxed text-slate-900">{children}</div>
    </section>
  )
}

function Informe({ r }) {
  const a = r.analisis || {}
  const fotos = r.type === 'ANTES' ? Object.values(r.preImagesSnapshot || {}).filter(Boolean) : [r.evidenceImg].filter(Boolean)
  const credito = ejemploDeFotos(r.type === 'ANTES' ? 'antes' : 'despues', fotos)?.credito
  const revision = r.revisionIngeniero
  return (
    <article className="informe bg-white text-slate-900">
      <header className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
        <div className="flex items-center gap-3">
          <LogoSismo className="h-11 w-11" />
          <div>
            <p className="text-xl font-black">SismoTriaje</p>
            <p className="text-xs text-slate-600">Informe preliminar de evaluación sísmica de vivienda</p>
          </div>
        </div>
        <div className="text-right text-xs text-slate-600">
          <p className="text-sm font-bold text-slate-900">{r.id}</p>
          <p>{r.date}</p>
          <p>{r.district}</p>
        </div>
      </header>

      <div className="informe-nivel mt-4 flex items-center justify-between gap-4 rounded-lg p-4 text-white" style={{ background: COLOR[r.semaphore] }}>
        <div>
          <p className="text-xs">{r.type === 'ANTES' ? 'Evaluación antes de un sismo' : 'Evaluación después de un sismo'}</p>
          <p className="text-lg font-bold">{r.title}</p>
        </div>
        <p className="shrink-0 text-right text-xs">Prioridad<br /><b className="text-2xl">{r.score}</b>/100</p>
      </div>

      <div className="mt-4 flex gap-3">
        {fotos.map((f, i) => (
          <img key={i} src={f} alt={`Foto ${i + 1}`} className="h-52 min-w-0 flex-1 rounded border border-slate-300 bg-slate-100 object-contain" />
        ))}
      </div>
      {credito && <p className="mt-1 break-all text-xs text-slate-600">Foto: {credito.autor}, {credito.licencia}, recortada. {decodeURI(credito.url)}</p>}

      <Bloque titulo="Qué se observa">
        <p>{a.que_vi}</p>
        {a.hallazgos?.length > 0 && <ul className="mt-1 list-disc pl-5">{a.hallazgos.map((h) => <li key={h}>{h}</li>)}</ul>}
      </Bloque>
      <Bloque titulo="Por qué ese nivel">
        <p>{a.por_que}</p>
        <p className="mt-1 text-xs text-slate-600">Confianza declarada por la IA: {Math.round((a.confianza || 0) * 100)} %. Modelo: {a.proveedor}.</p>
      </Bloque>
      <Bloque titulo="Cálculo de la prioridad (fórmula fija)">
        <ul>
          {(r.scoreBreakdown || []).map((b) => (
            <li key={b.label} className="flex justify-between border-b border-slate-100 py-0.5"><span>{b.label}</span><b>{b.pts}</b></li>
          ))}
        </ul>
      </Bloque>
      {a.recomendaciones?.length > 0 && (
        <Bloque titulo="Recomendaciones">
          <ul className="list-disc space-y-1 pl-5">
            {a.recomendaciones.map((x) => <li key={x.problema}><b>{x.problema}</b> {x.que_hacer} (costo {x.costo})</li>)}
          </ul>
        </Bloque>
      )}
      {a.normas?.length > 0 && (
        <Bloque titulo="Normas de referencia">
          <ul className="list-disc space-y-1 pl-5">
            {a.normas.map((n) => <li key={n.id}><b>{n.norma} · {n.tema}.</b> {n.resumen}</li>)}
          </ul>
          <p className="mt-1 text-xs text-slate-600">Los textos son resúmenes orientativos, no la redacción oficial de la norma.</p>
        </Bloque>
      )}
      <Bloque titulo="Revisión del ingeniero">
        {revision
          ? <><p>Nivel asignado: <b>{revision.nivel || a.nivel}</b></p>{revision.nota && <p>{revision.nota}</p>}</>
          : <p>Pendiente de revisión.</p>}
      </Bloque>
      <footer className="mt-6 border-t border-slate-300 pt-2 text-xs text-slate-600">
        Resultado preliminar a partir de fotografías. No es un dictamen estructural ni reemplaza la inspección de un ingeniero colegiado.
      </footer>
    </article>
  )
}
