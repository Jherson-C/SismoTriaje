// node --test src/   (sin dependencias)
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { beforeEach, test } from 'node:test'
import { analizarEjemplo, ejemploDeFotos, EJEMPLOS, guardarCaso, leerCasos, reiniciarDemo, revisarCaso } from './demo.js'
import { aplicarReglas, aRespuestas } from './evaluacion.js'

let lleno = false
const datos = new Map()
globalThis.localStorage = {
  getItem: (k) => datos.get(k) ?? null,
  setItem: (k, v) => { if (lleno) throw new Error('QuotaExceededError'); datos.set(k, v) },
  removeItem: (k) => datos.delete(k),
}
beforeEach(() => { lleno = false; datos.clear() })

const ejemplo = (id) => EJEMPLOS.find((e) => e.id === id)

test('las seis respuestas de seguridad llegan al análisis', () => {
  const r = aRespuestas('despues', { peopleInside: true, wallTiltedOrColumnFailed: true, doorsJammed: true, gasLeak: true, diagonalCracks: true, looseFallingDebris: true })
  assert.deepEqual(Object.keys(r).sort(), ['gas', 'grietas_x', 'inclinacion', 'objetos', 'personas', 'puertas'])
  assert.ok(Object.values(r).every((v) => v === 'si'))
})

test('misma prioridad que el backend', () => {
  // valores de backend/test_backend.py y de la API en vivo
  const p = aplicarReglas('despues', 'moderado', { grietas_x: 'si', objetos: 'si' }, 'no_se')
  assert.equal(p.prioridad, 50)
  assert.deepEqual(p.motivos.slice(1), ['Grietas diagonales o en X (+10)', 'Objetos sueltos por caer (+5)'])
  assert.equal(aplicarReglas('despues', 'severo', { personas: 'si', gas: 'si' }, 'adobe').prioridad, 100)
  for (const id of ['lima', 'lamas']) {
    const e = ejemplo(id)
    assert.equal(analizarEjemplo(e, aRespuestas('antes', e.form), e.tipo).prioridad, 85)
  }
})

test('reglas que la IA no puede saltarse', () => {
  assert.equal(aplicarReglas('despues', 'leve', { inclinacion: 'si' }, 'no_se').nivel, 'moderado')
  assert.equal(aplicarReglas('antes', 'baja', { pisos: '2' }, 'adobe').nivel, 'media')
})

test('los ejemplos tienen sus fotos y su crédito', () => {
  for (const e of EJEMPLOS) {
    assert.equal(ejemploDeFotos(e.modo, e.fotos), e)
    assert.ok(e.credito.autor && e.credito.licencia && e.credito.url)
    for (const f of e.fotos) assert.ok(existsSync(new URL(`../public${f}`, import.meta.url)), f)
  }
})

test('recorrido: enviar, revisar y reiniciar', () => {
  const e = ejemplo('grieta-x')
  const respuestas = aRespuestas('despues', e.form)
  const id = guardarCaso(analizarEjemplo(e, respuestas, e.tipo), { tipo: e.tipo, respuestas, fotos: e.fotos })
  assert.equal(id, 105)
  assert.equal(leerCasos().find((c) => c.id === id).estado, 'pendiente')
  assert.equal(revisarCaso(id, { estado: 'revisado', nivel_ingeniero: 'moderado' }).nivel_ingeniero, 'moderado')
  assert.equal(leerCasos().find((c) => c.id === id).nivel, 'severo') // el nivel de la IA se conserva
  reiniciarDemo()
  assert.equal(leerCasos().length, 4)
})

test('sin espacio en el navegador se avisa, no se finge que guardó', () => {
  leerCasos()
  lleno = true
  const e = ejemplo('callao')
  assert.equal(guardarCaso(analizarEjemplo(e, {}, 'no_se'), { fotos: e.fotos }), null)
  assert.equal(revisarCaso(101, { estado: 'revisado' }), null)
})
