// Modo demo: sin Supabase configurado, los casos viven en el navegador de cada visitante (localStorage).
// Los análisis de ejemplo son respuestas reales de la IA guardadas en ejemplos.json.
import EJEMPLOS from './ejemplos.json' with { type: 'json' }
import { aplicarReglas, aRespuestas } from './evaluacion.js'

export { EJEMPLOS }
const CLAVE = 'sismotriaje_demo_v1'
export const CLAVE_REPORTES = 'sismotriaje_reports_v2' // historial de la app del ciudadano

export const ejemploDeFotos = (modo, fotos) =>
  EJEMPLOS.find((e) => e.modo === modo && e.fotos.length === fotos.length && e.fotos.every((f, i) => f === fotos[i]))

/** Misma forma que la respuesta de POST /analizar. */
export function analizarEjemplo(ejemplo, respuestas, tipo) {
  return { ...ejemplo.ia, modo: ejemplo.modo, ...aplicarReglas(ejemplo.modo, ejemplo.ia.nivel, respuestas, tipo), ejemplo: true }
}

/** Respuesta del análisis -> fila de la tabla `reportes`, la que lee el panel. */
function aFila(id, r, { tipo, respuestas, fotos, planos = [], coords, creado_en = new Date().toISOString() }) {
  return {
    id, creado_en, modo: r.modo, tipo_estructura: tipo, respuestas, fotos, planos,
    lat: coords?.lat ?? null, lng: coords?.lng ?? null,
    nivel: r.nivel, prioridad: r.prioridad, que_vi: r.que_vi, por_que: r.por_que, normas: r.normas,
    detalle: {
      hallazgos: r.hallazgos, recomendaciones: r.recomendaciones, motivos: r.motivos,
      material_observado: r.material_observado, foto_adicional_sugerida: r.foto_adicional_sugerida, alerta: r.alerta,
    },
    confianza: r.confianza, proveedor: r.proveedor, estado: 'pendiente', nivel_ingeniero: null, nota: null,
  }
}

function casosIniciales() {
  // La grieta en X queda fuera de la cola: es el caso que se invita a enviar
  return EJEMPLOS.filter((e) => e.id !== 'grieta-x').map((e, i) => {
    const respuestas = aRespuestas(e.modo, e.form)
    return aFila(101 + i, analizarEjemplo(e, respuestas, e.tipo), {
      tipo: e.tipo, respuestas, fotos: e.fotos, coords: e.coords,
      creado_en: new Date(Date.now() - (i + 1) * 47 * 60000).toISOString(),
    })
  })
}

// Los casos de ejemplo ocupan 101..104; los del visitante empiezan después
export const ULTIMO_EJEMPLO = 100 + EJEMPLOS.length - 1

export function leerCasos() {
  try {
    const casos = JSON.parse(localStorage.getItem(CLAVE))
    if (Array.isArray(casos)) return casos
  } catch { /* dato dañado: se empieza de nuevo */ }
  const casos = casosIniciales()
  escribir(casos)
  return casos
}

function escribir(casos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(casos))
    return true
  } catch { // navegador sin espacio o en modo privado
    return false
  }
}

/** Devuelve el id del caso, o null si el navegador no pudo guardarlo. */
export function guardarCaso(r, datos) {
  const casos = leerCasos()
  const id = Math.max(100, ...casos.map((c) => c.id)) + 1
  return escribir([aFila(id, r, datos), ...casos]) ? id : null
}

/** Devuelve el caso con los cambios, o null si no se pudo guardar. */
export function revisarCaso(id, cambios) {
  const casos = leerCasos().map((c) => (c.id === id ? { ...c, ...cambios } : c))
  return escribir(casos) ? casos.find((c) => c.id === id) : null
}

export function reiniciarDemo() {
  localStorage.removeItem(CLAVE)
  localStorage.removeItem(CLAVE_REPORTES)
}
