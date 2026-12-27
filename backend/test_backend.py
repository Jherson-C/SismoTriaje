"""Pruebas sin internet: la IA y Supabase se reemplazan por dobles."""

import io
import json

import pytest
from fastapi.testclient import TestClient
from PIL import Image

import main
from agentes import Descripcion, RespuestasAntes, RespuestasDespues, calcular_prioridad, triaje
from main import app, get_guardar, get_proveedor
from vision import ErrorVision, FallbackProvider, parsear_respuesta

DESC_OK = {"es_edificacion": True, "material_observado": "ladrillo", "elementos": ["muro"],
           "hallazgos": ["grieta diagonal en muro"], "descripcion": "Muro con grieta diagonal."}
CLS_DESPUES = {"nivel": "leve", "por_que": "Fisura.", "norma_ids": ["E070-agrietamiento", "INVENTADA"], "confianza": 0.8}
CLS_ANTES = {"nivel": "baja", "por_que": "Ok.", "norma_ids": ["E070-unidades"], "confianza": 0.7,
             "recomendaciones": [{"problema": "Pandereta", "que_hacer": "Consultar ingeniero", "costo": "medio"}]}


class ProveedorFalso:
    """Devuelve en orden las respuestas dadas, validadas con el esquema pedido."""

    def __init__(self, *respuestas, nombre="groq"):
        self.respuestas, self.nombre, self.llamadas = list(respuestas), nombre, []

    def pedir_json(self, prompt, esquema, imagenes=(), max_tokens=400, etiqueta=""):
        self.llamadas.append({"prompt": prompt, "imagenes": len(imagenes)})
        return esquema.model_validate(self.respuestas.pop(0)), self.nombre


def jpeg(color=(200, 100, 50)) -> bytes:
    b = io.BytesIO()
    Image.new("RGB", (64, 48), color).save(b, "JPEG")
    return b.getvalue()


# ---------- vision ----------
def test_parsear_respuesta_tolera_texto_alrededor():
    d = parsear_respuesta('Claro: {"es_edificacion": true, "descripcion": "x"} listo', Descripcion)
    assert d.es_edificacion and d.descripcion == "x"


def test_parsear_respuesta_invalida():
    with pytest.raises(ErrorVision):
        parsear_respuesta("sin json", Descripcion)


def test_respaldo_si_el_primero_da_429():
    class Agotado:
        nombre = "groq"
        llamadas = 0

        def pedir_json(self, *a):
            Agotado.llamadas += 1
            raise ErrorVision("429", reintentable=False)

    class Gemini:  # proveedor individual: devuelve solo el resultado, sin nombre
        nombre = "gemini"

        def pedir_json(self, prompt, esquema, *a):
            return esquema.model_validate(DESC_OK)

    fb = FallbackProvider([Agotado(), Gemini()])
    resultado, nombre = fb.pedir_json("p", Descripcion)
    assert nombre == "gemini" and resultado.es_edificacion and Agotado.llamadas == 1  # 429 no se reintenta


def test_con_mas_fotos_que_su_tope_se_salta_al_respaldo():
    class Groq:
        nombre, max_imagenes, llamadas = "groq", 3, 0

        def pedir_json(self, prompt, esquema, *a):
            Groq.llamadas += 1
            return esquema.model_validate(DESC_OK)

    class Gemini:
        nombre = "gemini"

        def pedir_json(self, prompt, esquema, *a):
            return esquema.model_validate(DESC_OK)

    fb = FallbackProvider([Groq(), Gemini()])
    assert fb.pedir_json("p", Descripcion, [b"x"] * 3)[1] == "groq"
    assert fb.pedir_json("p", Descripcion, [b"x"] * 4)[1] == "gemini" and Groq.llamadas == 1  # no gasta la llamada


# ---------- agentes ----------
def test_despues_inclinacion_nunca_leve_y_norma_inventada_descartada():
    p = ProveedorFalso(DESC_OK, CLS_DESPUES)
    r = triaje(p, "despues", [jpeg()], "albanileria", "albañilería", RespuestasDespues(inclinacion="si", gas="si"))
    assert r["nivel"] == "moderado"
    assert [n["id"] for n in r["normas"]] == ["E070-agrietamiento"]
    assert r["alerta"] is True and r["recomendaciones"] == []
    assert p.llamadas[0]["imagenes"] == 1 and p.llamadas[1]["imagenes"] == 0  # agente 2 solo texto


def test_antes_adobe_dos_pisos_nunca_baja_y_trae_recomendaciones():
    p = ProveedorFalso(DESC_OK, CLS_ANTES, nombre="gemini")
    r = triaje(p, "antes", [jpeg(), jpeg()], "adobe", "adobe", RespuestasAntes(pisos="2"))
    assert r["nivel"] == "media" and r["recomendaciones"][0]["costo"] == "medio"
    assert r["alerta"] is False and r["proveedor"] == "gemini"
    assert "E070-unidades" in [n["id"] for n in r["normas"]]


def test_prioridad_es_fija_y_explicable():
    puntos, motivos = calcular_prioridad("despues", "severo", RespuestasDespues(personas="si", gas="si"), "adobe")
    assert puntos == 100 and len(motivos) == 4
    puntos, motivos = calcular_prioridad("despues", "moderado", RespuestasDespues(grietas_x="si", objetos="si"), "no_se")
    assert puntos == 50 and motivos[1:] == ["Grietas diagonales o en X (+10)", "Objetos sueltos por caer (+5)"]
    puntos, _ = calcular_prioridad("antes", "baja", RespuestasAntes(), "concreto")
    assert puntos == 10


# ---------- API ----------
@pytest.fixture
def cliente():
    guardados = []

    def guardar(imagenes, fila, planos=()):
        guardados.append((imagenes, fila, planos))
        return 7

    app.dependency_overrides[get_guardar] = lambda: guardar
    main._uso.clear()
    c = TestClient(app)
    c.guardados = guardados
    yield c
    app.dependency_overrides.clear()


def usar_ia(*respuestas):
    app.dependency_overrides[get_proveedor] = lambda: ProveedorFalso(*respuestas)


def enviar(c, modo="despues", n_fotos=1, respuestas="{}", **extra):
    archivos = [("fotos", (f"f{i}.jpg", jpeg(), "image/jpeg")) for i in range(n_fotos)]
    return c.post("/analizar", files=archivos, data={"modo": modo, "respuestas": respuestas, **extra})


def test_salud(cliente):
    assert cliente.get("/salud").json() == {"ok": True}


def test_analizar_despues_guarda_todo(cliente):
    usar_ia(DESC_OK, CLS_DESPUES)
    r = enviar(cliente, respuestas=json.dumps({"personas": "si"}), lat="-12.04567", lng="-77.03123")
    assert r.status_code == 200, r.text
    cuerpo = r.json()
    assert cuerpo["id"] == 7 and cuerpo["guardado"] and cuerpo["nivel"] == "leve"
    imagenes, fila, _ = cliente.guardados[0]
    assert len(imagenes) == 1 and imagenes[0][:2] == b"\xff\xd8"  # JPEG normalizado
    assert fila["modo"] == "despues" and fila["lat"] == -12.046 and fila["lng"] == -77.031
    assert fila["normas"] == [{"id": "E070-agrietamiento", "norma": "E.070 Albañilería",
                               "tema": "Agrietamiento por corte en muros"}]
    assert fila["respuestas"]["personas"] == "si" and "motivos" in fila["detalle"]


def test_analizar_antes_acepta_4_fotos(cliente):
    usar_ia(DESC_OK, CLS_ANTES)
    r = enviar(cliente, modo="antes", n_fotos=4, respuestas=json.dumps({"pisos": "1", "construyo": "familia"}))
    assert r.status_code == 200, r.text
    assert len(cliente.guardados[0][0]) == 4 and r.json()["recomendaciones"]


def test_planos_van_al_ingeniero_no_a_la_ia(cliente):
    usar_ia(DESC_OK, CLS_ANTES)
    resp = json.dumps({"ladrillo": "pandereta", "suelo_blando": "si"})
    r = cliente.post("/analizar", data={"modo": "antes", "respuestas": resp}, files=[
        ("fotos", ("f.jpg", jpeg(), "image/jpeg")),
        ("planos", ("p.jpg", jpeg(), "image/jpeg")),
    ])
    assert r.status_code == 200, r.text
    imagenes, fila, planos = cliente.guardados[0]
    assert len(imagenes) == 1 and len(planos) == 1  # el plano no se mezcla con las fotos que ve la IA
    assert fila["respuestas"]["planos"] == "si"
    assert "Muros de ladrillo pandereta (+10)" in r.json()["motivos"]
    # en DESPUÉS no se aceptan planos
    r = cliente.post("/analizar", data={"modo": "despues"}, files=[
        ("fotos", ("f.jpg", jpeg(), "image/jpeg")), ("planos", ("p.jpg", jpeg(), "image/jpeg"))])
    assert r.status_code == 422


@pytest.mark.parametrize("modo,n,resp,codigo", [
    ("otro", 1, "{}", 422),                          # modo inválido
    ("despues", 11, "{}", 422),                      # demasiadas fotos
    ("despues", 1, json.dumps({"pisos": "1"}), 422),  # pregunta de ANTES en DESPUÉS
    ("despues", 1, "no es json", 422),
])
def test_validaciones(cliente, modo, n, resp, codigo):
    usar_ia(DESC_OK, CLS_DESPUES)
    assert enviar(cliente, modo=modo, n_fotos=n, respuestas=resp).status_code == codigo


def test_archivo_que_no_es_imagen(cliente):
    usar_ia(DESC_OK, CLS_DESPUES)
    r = cliente.post("/analizar", files=[("fotos", ("x.jpg", b"texto", "image/jpeg"))], data={"modo": "despues"})
    assert r.status_code == 400


def test_no_es_edificacion(cliente):
    usar_ia({**DESC_OK, "es_edificacion": False})
    r = enviar(cliente)
    assert r.status_code == 422 and "edificación" in r.json()["detail"] and not cliente.guardados


def test_si_falla_el_guardado_igual_responde(cliente):
    usar_ia(DESC_OK, CLS_DESPUES)

    def falla(*a):
        raise RuntimeError("supabase caído")

    app.dependency_overrides[get_guardar] = lambda: falla
    r = enviar(cliente)
    assert r.status_code == 200 and r.json()["guardado"] is False


def test_la_demo_no_guarda_nada(cliente):
    usar_ia(DESC_OK, CLS_DESPUES)
    r = enviar(cliente, guardar_caso="false")
    assert r.status_code == 200 and r.json()["guardado"] is False and not cliente.guardados


def test_reporte_sin_cuenta_queda_anonimo(cliente):
    usar_ia(DESC_OK, CLS_DESPUES)
    assert enviar(cliente).status_code == 200
    assert cliente.guardados[0][1]["usuario_id"] is None


def test_reporte_con_cuenta_queda_ligado_al_usuario(cliente):
    usar_ia(DESC_OK, CLS_DESPUES)
    app.dependency_overrides[main.get_leer_usuario] = lambda: lambda token: f"uid-de-{token}"
    r = cliente.post("/analizar", files=[("fotos", ("f.jpg", jpeg(), "image/jpeg"))],
                     data={"modo": "despues"}, headers={"Authorization": "Bearer abc"})
    assert r.status_code == 200, r.text
    assert cliente.guardados[0][1]["usuario_id"] == "uid-de-abc"


@pytest.mark.parametrize("cabecera", ["Bearer vencido", "Basic abc", "Bearer "])
def test_token_invalido_da_401_sin_gastar_ia(cliente, cabecera):
    falso = ProveedorFalso(DESC_OK, CLS_DESPUES)
    app.dependency_overrides[get_proveedor] = lambda: falso

    def rechaza(token):
        raise RuntimeError("token inválido")

    app.dependency_overrides[main.get_leer_usuario] = lambda: rechaza
    r = cliente.post("/analizar", files=[("fotos", ("f.jpg", jpeg(), "image/jpeg"))],
                     data={"modo": "despues"}, headers={"Authorization": cabecera})
    assert r.status_code == 401 and not falso.llamadas and not cliente.guardados


def test_limite_por_ip(cliente):
    for _ in range(main.LIMITE_POR_IP):
        usar_ia(DESC_OK, CLS_DESPUES)
        assert enviar(cliente).status_code == 200
    usar_ia(DESC_OK, CLS_DESPUES)
    assert enviar(cliente).status_code == 429


def test_metricas_solo_conteos(cliente):
    filas = [
        {"modo": "despues", "nivel": "severo", "estado": "revisado", "nivel_ingeniero": "severo"},
        {"modo": "despues", "nivel": "leve", "estado": "revisado", "nivel_ingeniero": "moderado"},
        {"modo": "antes", "nivel": "alta", "estado": "revisado", "nivel_ingeniero": None},
        {"modo": "antes", "nivel": "alta", "estado": "pendiente", "nivel_ingeniero": None},
    ]
    app.dependency_overrides[main.get_leer_resumen] = lambda: lambda: filas
    main._metricas["datos"] = None
    m = cliente.get("/metricas").json()
    assert m == {"casos": 4, "antes": 2, "despues": 2, "por_nivel": {"severo": 1, "leve": 1, "alta": 2},
                 "revisados": 3, "acuerdo_ia_ingeniero": 67}
