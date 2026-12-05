"""Catálogo de referencias del Reglamento Nacional de Edificaciones (Perú) que la IA puede citar.

La IA solo elige ids de esta lista; los ids que no existan se descartan, así la norma mostrada
nunca es inventada.
shortcut: los resúmenes son paráfrasis orientativas, reemplazarlos por el texto oficial con su artículo
antes de un piloto real.
"""

NORMAS = {
    "E030-objetivos": {
        "norma": "E.030 Diseño Sismorresistente",
        "tema": "Filosofía del diseño sismorresistente",
        "resumen": "Las edificaciones deben evitar pérdidas de vidas: ante un sismo severo pueden dañarse, pero no colapsar.",
    },
    "E030-zonificacion": {
        "norma": "E.030 Diseño Sismorresistente",
        "tema": "Zonificación sísmica",
        "resumen": "El Perú se divide en 4 zonas sísmicas; la zona 4 (gran parte de la costa) es la de mayor peligro.",
    },
    "E030-irregularidad": {
        "norma": "E.030 Diseño Sismorresistente",
        "tema": "Irregularidades estructurales",
        "resumen": "Irregularidades como el piso blando (primer piso con pocos muros, p. ej. cochera), "
                   "las discontinuidades o los voladizos concentran el daño y deben evitarse o diseñarse.",
    },
    "E030-no-estructurales": {
        "norma": "E.030 Diseño Sismorresistente",
        "tema": "Elementos no estructurales",
        "resumen": "Tabiques, parapetos, cercos y tanques deben estar anclados o aislados: su caída es un peligro.",
    },
    "E070-confinamiento": {
        "norma": "E.070 Albañilería",
        "tema": "Albañilería confinada",
        "resumen": "Los muros portantes deben estar enmarcados por columnas y vigas de concreto armado que los mantengan unidos.",
    },
    "E070-unidades": {
        "norma": "E.070 Albañilería",
        "tema": "Ladrillo pandereta en muros portantes",
        "resumen": "Los ladrillos tubulares (pandereta) no deben usarse en muros portantes en las zonas sísmicas 2, 3 y 4; "
                   "solo en tabiques.",
    },
    "E070-densidad": {
        "norma": "E.070 Albañilería",
        "tema": "Densidad de muros",
        "resumen": "Cada dirección de la vivienda necesita una cantidad mínima de muros portantes confinados.",
    },
    "E070-agrietamiento": {
        "norma": "E.070 Albañilería",
        "tema": "Agrietamiento por corte en muros",
        "resumen": "Las grietas diagonales en muros portantes indican esfuerzo cortante; si atraviesan las columnas "
                   "de confinamiento el daño es grave.",
    },
    "E060-refuerzo": {
        "norma": "E.060 Concreto Armado",
        "tema": "Recubrimiento y estado del acero",
        "resumen": "El acero debe estar cubierto de concreto; acero expuesto, oxidado o pandeado y concreto triturado "
                   "reducen la resistencia del elemento.",
    },
    "E080-tierra": {
        "norma": "E.080 Diseño y Construcción con Tierra Reforzada",
        "tema": "Adobe y tapial",
        "resumen": "Las construcciones de tierra son frágiles ante sismos: requieren refuerzos (mallas, viga collar) "
                   "y altura limitada; las grietas en esquinas y encuentros de muros indican pérdida de estabilidad.",
    },
}

# Qué normas puede citar cada modo
POR_MODO = {
    "despues": ["E030-objetivos", "E030-irregularidad", "E030-no-estructurales", "E070-confinamiento",
                "E070-agrietamiento", "E060-refuerzo", "E080-tierra"],
    "antes": ["E030-zonificacion", "E030-irregularidad", "E030-no-estructurales", "E070-confinamiento",
              "E070-unidades", "E070-densidad", "E060-refuerzo", "E080-tierra"],
}


def catalogo_para_prompt(modo: str) -> str:
    return "\n".join(f"- {i}: {NORMAS[i]['norma']} — {NORMAS[i]['tema']}" for i in POR_MODO[modo])


def filtrar(ids: list[str], modo: str) -> list[dict]:
    """Deja solo ids válidos para el modo, sin repetir y en el orden dado."""
    vistos, salida = set(), []
    for i in ids:
        if i in POR_MODO[modo] and i not in vistos:
            vistos.add(i)
            salida.append({"id": i, **NORMAS[i]})
    return salida
