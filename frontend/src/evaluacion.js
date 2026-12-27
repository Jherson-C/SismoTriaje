// Respuestas del formulario y reglas fijas. Debe dar lo mismo que calcular_prioridad() y triaje() en
// backend/agentes.py: la demo las usa sin servidor. evaluacion.test.js lo comprueba.

const sn = (v) => (v ? 'si' : 'no')

/** Formulario de la app -> claves que espera el backend. */
export function aRespuestas(modo, f) {
  return modo === 'despues'
    ? {
        personas: sn(f.peopleInside),
        inclinacion: sn(f.wallTiltedOrColumnFailed),
        puertas: sn(f.doorsJammed),
        gas: sn(f.gasLeak),
        grietas_x: sn(f.diagonalCracks),
        objetos: sn(f.looseFallingDebris),
      }
    : {
        pisos: f.floors === '1' || f.floors === '2' ? f.floors : '3_o_mas',
        construyo: f.selfBuilt ? 'familia' : 'ingeniero',
        antiguedad: f.antiguedad,
        ampliaciones: f.ampliaciones,
        ladrillo: f.brickType,
        suelo_blando: sn(f.softSoil),
      }
}

const BASE_NIVEL = { severo: 60, moderado: 35, leve: 10, alta: 50, media: 30, baja: 10 }

export function aplicarReglas(modo, nivelIA, r, tipo) {
  let nivel = nivelIA
  const motivos = []
  if (modo === 'despues' && r.inclinacion === 'si' && nivel === 'leve') {
    nivel = 'moderado'
    motivos.push('Con inclinación reportada el nivel nunca es leve')
  }
  if (modo === 'antes' && tipo === 'adobe' && ['2', '3_o_mas'].includes(r.pisos) && nivel === 'baja') {
    nivel = 'media'
    motivos.push('Adobe de 2 o más pisos: la vulnerabilidad nunca es baja')
  }

  let puntos = BASE_NIVEL[nivel]
  motivos.push(`Nivel ${nivel} (+${puntos})`)
  const sumar = (condicion, valor, motivo) => {
    if (!condicion) return
    puntos += valor
    motivos.push(`${motivo} (+${valor})`)
  }
  if (modo === 'despues') {
    sumar(r.personas === 'si', 20, 'Hay personas dentro')
    sumar(r.gas === 'si', 15, 'Olor a gas o cables caídos')
    sumar(r.inclinacion === 'si', 10, 'Elementos inclinados o hundidos')
    sumar(r.grietas_x === 'si', 10, 'Grietas diagonales o en X')
    sumar(r.objetos === 'si', 5, 'Objetos sueltos por caer')
    sumar(r.puertas === 'si', 5, 'Puertas o ventanas trabadas')
    sumar(tipo === 'adobe', 5, 'Construcción de adobe')
  } else {
    sumar(r.pisos === '3_o_mas', 10, 'Tres o más pisos')
    sumar(r.pisos === '2', 5, 'Dos pisos')
    sumar(['maestro_obra', 'familia'].includes(r.construyo), 10, 'Construida sin ingeniero')
    sumar(r.ampliaciones === 'si', 10, 'Ampliaciones sin ingeniero')
    sumar(r.antiguedad === 'mas_30', 5, 'Más de 30 años')
    sumar(r.ladrillo === 'pandereta', 10, 'Muros de ladrillo pandereta')
    sumar(r.suelo_blando === 'si', 10, 'Suelo blando, relleno o ladera')
    sumar(tipo === 'adobe', 10, 'Construcción de adobe')
  }
  return { nivel, motivos, prioridad: Math.min(puntos, 100), alerta: modo === 'despues' && r.gas === 'si' }
}
