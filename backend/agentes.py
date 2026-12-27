"""Los dos agentes de IA y las reglas fijas, para los dos modos.

DESPUÉS del sismo: ¿qué tan dañada está la casa?   nivel leve / moderado / severo
ANTES del sismo:   ¿qué tan vulnerable es la casa?  nivel baja / media / alta

Agente 1 (visión) describe lo que se ve, sin clasificar.
Agente 2 (texto) clasifica, justifica y elige normas del catálogo.
La prioridad 0–100 NO la decide la IA: es una fórmula fija y explicable.
"""

import json
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from normas import catalogo_para_prompt, filtrar

SiNo = Literal["si", "no", "no_se"]


# ---------- Preguntas al ciudadano (el frontend usa las mismas claves y valores) ----------

class RespuestasDespues(BaseModel):
    model_config = ConfigDict(extra="forbid")
    personas: SiNo = "no_se"     # ¿Hay personas dentro?
    inclinacion: SiNo = "no_se"  # ¿Algún muro, columna o techo está inclinado o hundido?
    puertas: SiNo = "no_se"      # ¿Las puertas o ventanas se traban?
    gas: SiNo = "no_se"          # ¿Huele a gas o hay cables caídos?
    grietas_x: SiNo = "no_se"    # ¿Grietas diagonales en X o en escalera?
    objetos: SiNo = "no_se"      # ¿Parapetos, vidrios o ladrillos sueltos por caer?


class RespuestasAntes(BaseModel):
    model_config = ConfigDict(extra="forbid")
    pisos: Literal["1", "2", "3_o_mas", "no_se"] = "no_se"                       # ¿Cuántos pisos tiene?
    antiguedad: Literal["menos_10", "10_a_30", "mas_30", "no_se"] = "no_se"      # ¿Hace cuántos años se construyó?
    construyo: Literal["ingeniero", "maestro_obra", "familia", "no_se"] = "no_se"  # ¿Quién la construyó?
    ampliaciones: SiNo = "no_se"  # ¿Se agregaron pisos o ampliaciones sin ingeniero?
    ladrillo: Literal["kingkong", "pandereta", "adobe", "no_se"] = "no_se"  # Material de los muros del 1er piso
    suelo_blando: SiNo = "no_se"  # ¿Terreno arenoso, de relleno o en ladera?
    planos: SiNo = "no_se"        # ¿El ciudadano subió planos? (el ingeniero los ve; la IA no)


RESPUESTAS = {"despues": RespuestasDespues, "antes": RespuestasAntes}


# ---------- Salidas de los agentes ----------

class Descripcion(BaseModel):
    es_edificacion: bool
    material_observado: str = ""
    elementos: list[str] = []
    hallazgos: list[str] = []   # daños (después) o vulnerabilidades (antes) visibles
    descripcion: str


class ClasificacionDespues(BaseModel):
    nivel: Literal["leve", "moderado", "severo"]
    por_que: str
    norma_ids: list[str] = []
    confianza: float = Field(ge=0, le=1)
    foto_adicional_sugerida: str = ""


class Recomendacion(BaseModel):
    problema: str
    que_hacer: str
    costo: Literal["bajo", "medio", "alto"]


class ClasificacionAntes(BaseModel):
    nivel: Literal["baja", "media", "alta"]
    por_que: str
    norma_ids: list[str] = []
    confianza: float = Field(ge=0, le=1)
    recomendaciones: list[Recomendacion] = []
    foto_adicional_sugerida: str = ""


CLASIFICACION = {"despues": ClasificacionDespues, "antes": ClasificacionAntes}


# ---------- Prompts ----------

FORMATO_DESCRIPCION = (
    'Responde SOLO con JSON: {"es_edificacion": bool, "material_observado": str, '
    '"elementos": [str], "hallazgos": [str], "descripcion": str}. '
    "hallazgos: máximo 6, concretos (qué, dónde, tamaño aproximado). descripcion: 2 o 3 frases. "
    "Si las fotos no muestran una edificación, es_edificacion=false. Escribe en español."
)

PROMPT_DESCRIBIR = {
    "despues": (
        "Eres un ingeniero civil peruano haciendo una inspección visual tras un sismo. "
        "Describe SOLO lo que se ve en las fotos, sin clasificar el daño. Material declarado: {estructura}. "
        "Busca: grietas (diagonales, horizontales, en X, en esquinas; si atraviesan columnas o vigas), "
        "desprendimientos de tarrajeo o ladrillos, columnas o vigas con concreto triturado o acero expuesto o pandeado, "
        "muros inclinados o desplomados, tabiques o parapetos caídos, colapsos parciales. " + FORMATO_DESCRIPCION
    ),
    "antes": (
        "Eres un ingeniero civil peruano evaluando la vulnerabilidad sísmica de una vivienda ANTES de un sismo. "
        "Describe SOLO lo que se ve en las fotos, sin clasificar. Material declarado: {estructura}. "
        "Busca: columnas y vigas de confinamiento (si están o faltan), ladrillo pandereta (tubular, huecos horizontales) "
        "en muros portantes, piso blando (primer piso con cochera o tienda y pocos muros), voladizos, pisos agregados "
        "con otro material, acero expuesto u oxidado, cangrejeras, humedad o salitre en la base de los muros, "
        "adobe sin refuerzo, tanques o parapetos sin anclar. " + FORMATO_DESCRIPCION
    ),
}

PROMPT_CLASIFICAR = {
    "despues": (
        "Eres un ingeniero estructural peruano. Clasifica el daño de esta edificación tras un sismo.\n"
        "Criterios:\n"
        "- severo (NO entrar): colapso parcial, inclinación o desplome, columnas o vigas con concreto triturado "
        "o acero pandeado, grietas diagonales que atraviesan columnas, adobe con grietas en esquinas o muros desplomados.\n"
        "- moderado (uso restringido hasta inspección): grietas diagonales en muros portantes sin afectar columnas, "
        "desprendimientos importantes, tabiques dañados, puertas que se traban.\n"
        "- leve (habitable con precaución): fisuras finas en tarrajeo o tabiques, daño estético.\n"
        "Ante la duda entre dos niveles, elige el más grave.\n\n"
        "Material declarado: {estructura}\nLo que vio el agente de visión: {descripcion}\n"
        "Respuestas del ciudadano: {respuestas}\n\n"
        "Normas que puedes citar (usa SOLO estos ids):\n{catalogo}\n\n"
        'Responde SOLO con JSON: {{"nivel": "leve|moderado|severo", "por_que": str (2-3 frases), '
        '"norma_ids": [1 a 3 ids], "confianza": número 0-1, "foto_adicional_sugerida": str}}. Escribe en español.'
    ),
    "antes": (
        "Eres un ingeniero estructural peruano. Evalúa la vulnerabilidad sísmica de esta vivienda ANTES de un sismo.\n"
        "Criterios:\n"
        "- alta: sin columnas ni vigas de confinamiento, ladrillo pandereta en muros portantes, adobe sin refuerzo "
        "de 2 o más pisos, piso blando evidente, pisos agregados sin diseño, acero muy corroído.\n"
        "- media: confinamiento presente pero con problemas (acero expuesto, humedad, voladizos, tabiques o parapetos "
        "sin arriostrar) o construida sin ingeniero.\n"
        "- baja: albañilería confinada o concreto armado sin problemas visibles, construida con ingeniero.\n"
        "Ante la duda entre dos niveles, elige el más alto.\n\n"
        "Material declarado: {estructura}\nLo que vio el agente de visión: {descripcion}\n"
        "Respuestas del propietario: {respuestas}\n\n"
        "Normas que puedes citar (usa SOLO estos ids):\n{catalogo}\n\n"
        'Responde SOLO con JSON: {{"nivel": "baja|media|alta", "por_que": str (2-3 frases), '
        '"norma_ids": [1 a 3 ids], "confianza": número 0-1, '
        '"recomendaciones": [2 a 4 objetos {{"problema": str, "que_hacer": str, "costo": "bajo|medio|alto"}}], '
        '"foto_adicional_sugerida": str}}. Recomendaciones prácticas y concretas. Escribe en español.'
    ),
}

# Respuesta más larga en ANTES (recomendaciones); en Groq gratis la suma por minuto no debe pasar de 1000
MAX_TOKENS = {"describir": 400, "despues": 400, "antes": 550}


# ---------- Prioridad: fórmula fija ----------

BASE_NIVEL = {"severo": 60, "moderado": 35, "leve": 10, "alta": 50, "media": 30, "baja": 10}


def calcular_prioridad(modo: str, nivel: str, r: BaseModel, tipo_estructura: str) -> tuple[int, list[str]]:
    puntos, motivos = BASE_NIVEL[nivel], [f"Nivel {nivel} (+{BASE_NIVEL[nivel]})"]

    def sumar(condicion: bool, valor: int, motivo: str):
        nonlocal puntos
        if condicion:
            puntos += valor
            motivos.append(f"{motivo} (+{valor})")

    if modo == "despues":
        sumar(r.personas == "si", 20, "Hay personas dentro")
        sumar(r.gas == "si", 15, "Olor a gas o cables caídos")
        sumar(r.inclinacion == "si", 10, "Elementos inclinados o hundidos")
        sumar(r.grietas_x == "si", 10, "Grietas diagonales o en X")
        sumar(r.objetos == "si", 5, "Objetos sueltos por caer")
        sumar(r.puertas == "si", 5, "Puertas o ventanas trabadas")
        sumar(tipo_estructura == "adobe", 5, "Construcción de adobe")
    else:
        sumar(r.pisos == "3_o_mas", 10, "Tres o más pisos")
        sumar(r.pisos == "2", 5, "Dos pisos")
        sumar(r.construyo in ("maestro_obra", "familia"), 10, "Construida sin ingeniero")
        sumar(r.ampliaciones == "si", 10, "Ampliaciones sin ingeniero")
        sumar(r.antiguedad == "mas_30", 5, "Más de 30 años")
        sumar(r.ladrillo == "pandereta", 10, "Muros de ladrillo pandereta")  # E.070 no lo admite en muros portantes
        sumar(r.suelo_blando == "si", 10, "Suelo blando, relleno o ladera")
        sumar(tipo_estructura == "adobe", 10, "Construcción de adobe")
    return min(puntos, 100), motivos


# ---------- Flujo completo ----------

class NoEsEdificacion(Exception):
    pass


def triaje(proveedor, modo: str, imagenes: list[bytes], tipo_estructura: str,
           estructura_texto: str, respuestas: BaseModel) -> dict:
    estructura = estructura_texto or "no lo sabe (dedúcelo de las fotos)"

    desc, p1 = proveedor.pedir_json(PROMPT_DESCRIBIR[modo].replace("{estructura}", estructura), Descripcion,
                                    imagenes, MAX_TOKENS["describir"], etiqueta=f"agente 1 ({modo})")
    if not desc.es_edificacion:
        raise NoEsEdificacion("Las fotos no muestran una edificación. Toma la foto de un muro, columna o fachada.")

    prompt = PROMPT_CLASIFICAR[modo].format(
        estructura=estructura,
        descripcion=json.dumps(desc.model_dump(exclude={"es_edificacion"}), ensure_ascii=False),
        respuestas=json.dumps(respuestas.model_dump(), ensure_ascii=False),
        catalogo=catalogo_para_prompt(modo),
    )
    cls, p2 = proveedor.pedir_json(prompt, CLASIFICACION[modo], (), MAX_TOKENS[modo], etiqueta=f"agente 2 ({modo})")

    nivel, reglas = cls.nivel, []
    # Reglas de seguridad fijas: la IA no puede bajar el nivel en estos casos
    if modo == "despues" and respuestas.inclinacion == "si" and nivel == "leve":
        nivel = "moderado"
        reglas.append("Con inclinación reportada el nivel nunca es leve")
    if modo == "antes" and tipo_estructura == "adobe" and respuestas.pisos in ("2", "3_o_mas") and nivel == "baja":
        nivel = "media"
        reglas.append("Adobe de 2 o más pisos: la vulnerabilidad nunca es baja")

    prioridad, motivos = calcular_prioridad(modo, nivel, respuestas, tipo_estructura)
    return {
        "modo": modo,
        "nivel": nivel,
        "prioridad": prioridad,
        "motivos": reglas + motivos,
        "que_vi": desc.descripcion,
        "hallazgos": desc.hallazgos[:6],
        "material_observado": desc.material_observado,
        "por_que": cls.por_que,
        "normas": filtrar(cls.norma_ids, modo)[:3],
        "recomendaciones": [r.model_dump() for r in getattr(cls, "recomendaciones", [])][:4],
        "confianza": round(cls.confianza, 2),
        "foto_adicional_sugerida": cls.foto_adicional_sugerida,
        "alerta": modo == "despues" and respuestas.gas == "si",
        "proveedor": p1 if p1 == p2 else f"{p1}+{p2}",
    }
