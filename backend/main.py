r"""API de SismoTriaje.

Ejecutar en local (desde backend/):  .venv\Scripts\python -m uvicorn main:app --reload
Documentación interactiva: http://localhost:8000/docs
"""

import io
import json
import logging
import os
import threading
import time
import uuid
from collections import defaultdict, deque
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

# Lee backend/.env en local; en Render las variables vienen del panel
load_dotenv(Path(__file__).with_name(".env"))

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
from pydantic import ValidationError

from agentes import RESPUESTAS, NoEsEdificacion, triaje
from vision import ErrorVision, FallbackProvider, crear_proveedor_desde_env

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")
log = logging.getLogger("api")

MAX_BYTES = 5 * 1024 * 1024  # por foto, igual al límite del bucket
MAX_FOTOS = {"despues": 10, "antes": 10}
MAX_PLANOS = 3
ESTRUCTURAS = {
    "adobe": "adobe o tapial",
    "albanileria": "albañilería (ladrillo)",
    "concreto": "concreto armado",
    "otro": "otro material",
    "no_se": "",  # el ciudadano no sabe: la IA lo deduce de las fotos
}

app = FastAPI(title="SismoTriaje API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


# ---------- Límite por IP (reemplaza al token: nada secreto en el frontend) ----------
LIMITE_POR_IP = int(os.getenv("LIMITE_POR_IP", "10"))
VENTANA_S = 600
_uso: dict[str, deque] = defaultdict(deque)
_candado = threading.Lock()


def limitar_por_ip(request: Request):
    # shortcut: memoria de un solo proceso y X-Forwarded-For se puede falsear; con varias instancias usar Redis
    ip = (request.headers.get("x-forwarded-for") or (request.client.host if request.client else "?")).split(",")[0].strip()
    ahora = time.monotonic()
    with _candado:
        usos = _uso[ip]
        while usos and ahora - usos[0] > VENTANA_S:
            usos.popleft()
        if len(usos) >= LIMITE_POR_IP:
            raise HTTPException(429, "Enviaste muchos reportes seguidos. Espera unos minutos e intenta de nuevo.")
        usos.append(ahora)


# ---------- Dependencias (se reemplazan en las pruebas) ----------
@lru_cache
def crear_proveedor() -> FallbackProvider:
    return crear_proveedor_desde_env()


def get_proveedor() -> FallbackProvider:
    try:
        return crear_proveedor()
    except ValueError as e:
        raise HTTPException(503, str(e)) from e


@lru_cache
def get_supabase():
    from supabase import create_client
    return create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_ROLE_KEY"])


def guardar_reporte(imagenes: list[bytes], fila: dict, planos: list[bytes] = ()) -> int:
    """Sube fotos y planos al bucket privado e inserta el reporte. Devuelve el id."""
    sb = get_supabase()
    bucket = os.getenv("SUPABASE_BUCKET", "fotos")
    base = f"{fila['modo']}/{uuid.uuid4().hex}"

    def subir(lista, prefijo):
        rutas = []
        for i, img in enumerate(lista):
            ruta = f"{base}-{prefijo}{i}.jpg"
            sb.storage.from_(bucket).upload(ruta, img, {"content-type": "image/jpeg"})
            rutas.append(ruta)
        return rutas

    extra = {"planos": subir(planos, "plano-")} if planos else {}
    return sb.table("reportes").insert({**fila, "fotos": subir(imagenes, ""), **extra}).execute().data[0]["id"]


def get_guardar():
    return guardar_reporte


def leer_usuario(token: str) -> str:
    """Pregunta a Supabase Auth de quién es el token (lanza si no es válido). Devuelve el id."""
    return get_supabase().auth.get_user(token).user.id


def get_leer_usuario():
    return leer_usuario


def usuario_actual(authorization: str | None = Header(None), leer=Depends(get_leer_usuario)) -> str | None:
    """Cuenta opcional del ciudadano: sin cabecera el reporte es anónimo; con token inválido se avisa."""
    if not authorization:
        return None
    esquema, _, token = authorization.partition(" ")
    try:
        if esquema.lower() != "bearer" or not token:
            raise ValueError("cabecera Authorization mal formada")
        return leer(token)
    except Exception as e:  # token vencido, falsificado o Supabase caído
        raise HTTPException(401, "Tu sesión venció. Vuelve a iniciar sesión o envía el reporte sin cuenta.") from e


def leer_resumen() -> list[dict]:
    """Solo las columnas necesarias para contar: nunca fotos, ubicaciones ni textos."""
    return get_supabase().table("reportes").select("modo,nivel,estado,nivel_ingeniero").limit(10000).execute().data


def get_leer_resumen():
    return leer_resumen


# ---------- Utilidades ----------
def normalizar_foto(datos: bytes, lado_max: int) -> bytes:
    """Verifica que sea una imagen, la endereza, la achica y la pasa a JPEG sin metadatos (quita el GPS del EXIF)."""
    try:
        img = ImageOps.exif_transpose(Image.open(io.BytesIO(datos)))
        img = img.convert("RGB")
    except Exception as e:  # Pillow lanza varios tipos según el archivo
        raise HTTPException(400, "Uno de los archivos no es una imagen válida") from e
    img.thumbnail((lado_max, lado_max))
    salida = io.BytesIO()
    img.save(salida, "JPEG", quality=85)
    return salida.getvalue()


def ubicacion_aproximada(lat: float | None, lng: float | None) -> tuple[float | None, float | None]:
    if lat is None or lng is None:
        return None, None
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):
        raise HTTPException(422, "Ubicación fuera de rango")
    return round(lat, 3), round(lng, 3)  # ~100 m: suficiente para el mapa, no identifica la casa exacta


# ---------- Endpoints ----------
@app.get("/salud")
def salud():
    """Para Render (health check) y para el ping que evita que se duerma."""
    return {"ok": True}


_metricas = {"t": 0.0, "datos": None}  # caché de 30 s: la landing puede tener muchas visitas


@app.get("/metricas")
def metricas(leer=Depends(get_leer_resumen)):
    """Conteos agregados para la landing (/demo). No expone fotos, ubicaciones ni textos de los casos."""
    if _metricas["datos"] is None or time.monotonic() - _metricas["t"] > 30:
        try:
            filas = leer()
        except Exception as e:
            log.exception("No se pudieron leer las métricas")
            raise HTTPException(503, "Métricas no disponibles por ahora") from e
        revisados = [f for f in filas if f["estado"] == "revisado"]
        # Revisado sin nivel_ingeniero = el ingeniero no cambió el nivel de la IA
        de_acuerdo = sum(1 for f in revisados if f["nivel_ingeniero"] in (None, f["nivel"]))
        por_nivel: dict[str, int] = defaultdict(int)
        for f in filas:
            por_nivel[f["nivel"]] += 1
        _metricas["datos"] = {
            "casos": len(filas),
            "antes": sum(1 for f in filas if f["modo"] == "antes"),
            "despues": sum(1 for f in filas if f["modo"] == "despues"),
            "por_nivel": dict(por_nivel),
            "revisados": len(revisados),
            "acuerdo_ia_ingeniero": round(100 * de_acuerdo / len(revisados)) if revisados else None,
        }
        _metricas["t"] = time.monotonic()
    return _metricas["datos"]


@app.post("/analizar", dependencies=[Depends(limitar_por_ip)])
def analizar(
    modo: str = Form(...),
    fotos: list[UploadFile] = File(...),
    planos: list[UploadFile] = File([]),
    tipo_estructura: str = Form("no_se"),
    respuestas: str = Form("{}", max_length=500),
    lat: float | None = Form(None),
    lng: float | None = Form(None),
    guardar_caso: bool = Form(True),  # la demo manda false: las fotos del visitante no se guardan
    proveedor: FallbackProvider = Depends(get_proveedor),
    guardar=Depends(get_guardar),
    usuario_id: str | None = Depends(usuario_actual),
):
    if modo not in MAX_FOTOS:
        raise HTTPException(422, "modo debe ser 'antes' o 'despues'")
    if not 1 <= len(fotos) <= MAX_FOTOS[modo]:
        raise HTTPException(422, f"Envía entre 1 y {MAX_FOTOS[modo]} fotos en el modo {modo}")
    if tipo_estructura not in ESTRUCTURAS:
        raise HTTPException(422, "tipo_estructura no válido")
    try:
        r_ciudadano = RESPUESTAS[modo].model_validate(json.loads(respuestas))
    except (json.JSONDecodeError, ValidationError) as e:
        raise HTTPException(422, "Respuestas no válidas para este modo") from e
    lat, lng = ubicacion_aproximada(lat, lng)

    # más fotos = más chicas, para no pasar el límite de tokens ni de tamaño de la petición a la IA
    lado = 1568 if len(fotos) == 1 else 1024 if len(fotos) <= 4 else 768
    imagenes = []
    for f in fotos:
        datos = f.file.read(MAX_BYTES + 1)
        if len(datos) > MAX_BYTES:
            raise HTTPException(413, "Cada foto debe pesar menos de 5 MB")
        imagenes.append(normalizar_foto(datos, lado))

    # Planos (opcional, solo ANTES): van al ingeniero en alta resolución; no se mandan a la IA
    if planos and modo != "antes":
        raise HTTPException(422, "Los planos solo se envían en el modo antes")
    if len(planos) > MAX_PLANOS:
        raise HTTPException(422, f"Envía hasta {MAX_PLANOS} imágenes de planos")
    img_planos = []
    for f in planos:
        datos = f.file.read(MAX_BYTES + 1)
        if len(datos) > MAX_BYTES:
            raise HTTPException(413, "Cada plano debe pesar menos de 5 MB")
        img_planos.append(normalizar_foto(datos, 2400))
    if modo == "antes":
        r_ciudadano.planos = "si" if img_planos else "no"

    try:
        r = triaje(proveedor, modo, imagenes, tipo_estructura, ESTRUCTURAS[tipo_estructura], r_ciudadano)
    except NoEsEdificacion as e:
        raise HTTPException(422, str(e)) from e
    except ErrorVision as e:
        log.error("IA no disponible: %s", e)
        raise HTTPException(502, "La IA no respondió. Intenta de nuevo en unos segundos.") from e

    fila = {
        "modo": modo, "tipo_estructura": tipo_estructura, "respuestas": r_ciudadano.model_dump(),
        "lat": lat, "lng": lng, "nivel": r["nivel"], "prioridad": r["prioridad"],
        "que_vi": r["que_vi"], "por_que": r["por_que"],
        "normas": [{k: n[k] for k in ("id", "norma", "tema")} for n in r["normas"]],
        "detalle": {k: r[k] for k in ("hallazgos", "recomendaciones", "motivos", "material_observado",
                                       "foto_adicional_sugerida", "alerta")},
        "confianza": r["confianza"], "proveedor": r["proveedor"],
        "usuario_id": usuario_id,  # None = reporte sin cuenta
    }
    try:
        caso_id = guardar(imagenes, fila, img_planos) if guardar_caso else None
    except Exception:  # el ciudadano igual recibe su resultado aunque falle el guardado
        log.exception("No se pudo guardar el reporte")
        caso_id = None
    return {**r, "id": caso_id, "guardado": caso_id is not None}
