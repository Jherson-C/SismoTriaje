"""Proveedores de IA: Groq primero y Gemini de respaldo, ambos con la API compatible con OpenAI.

Cada llamada pide JSON y lo valida con un modelo pydantic; si la respuesta es inválida o el
proveedor falla, se reintenta y luego se pasa al siguiente proveedor.
"""

import base64
import json
import logging
import os

import httpx
from pydantic import BaseModel, ValidationError

log = logging.getLogger("vision")


class ErrorVision(Exception):
    def __init__(self, mensaje: str, reintentable: bool = True):
        super().__init__(mensaje)
        self.reintentable = reintentable


def parsear_respuesta(texto: str, modelo: type[BaseModel]) -> BaseModel:
    """Toma el JSON entre la primera '{' y la última '}' (algunos modelos agregan texto alrededor)."""
    inicio, fin = texto.find("{"), texto.rfind("}")
    if inicio == -1 or fin <= inicio:
        raise ErrorVision("La IA no devolvió JSON")
    try:
        return modelo.model_validate(json.loads(texto[inicio : fin + 1]))
    except (json.JSONDecodeError, ValidationError) as e:
        raise ErrorVision(f"JSON inválido de la IA: {e}") from e


class ChatProvider:
    """Proveedor con endpoint /chat/completions estilo OpenAI (Groq y Gemini lo ofrecen)."""

    nombre = "chat"
    url = ""
    max_imagenes = None  # None = sin límite conocido

    def __init__(self, api_key: str, modelo: str, timeout: float = 20, modelo_texto: str | None = None):
        self.api_key, self.modelo, self.timeout = api_key, modelo, timeout
        # Llamadas sin fotos (agente 2) van a otro modelo: en Groq cada modelo tiene su propio límite
        # de tokens por minuto y las 3 fotos del agente 1 casi lo agotan (~1800 tokens por foto).
        self.modelo_texto = modelo_texto

    def pedir_json(self, prompt: str, esquema: type[BaseModel], imagenes: list[bytes] = (), max_tokens: int = 400):
        contenido = [{"type": "text", "text": prompt}]
        for img in imagenes:  # el backend ya las convirtió a JPEG
            datos = base64.b64encode(img).decode()
            contenido.append({"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{datos}"}})
        cuerpo = {
            "model": self.modelo_texto if self.modelo_texto and not imagenes else self.modelo,
            "messages": [{"role": "user", "content": contenido}],
            "response_format": {"type": "json_object"},
            "temperature": 0.2,
            # Groq gratis reserva max_tokens contra su límite de 1000 tokens de salida por minuto
            "max_tokens": max_tokens,
        }
        if cuerpo["model"].startswith("openai/gpt-oss"):  # razona poco: el razonamiento gasta max_tokens
            cuerpo["reasoning_effort"] = "low"
        try:
            r = httpx.post(self.url, json=cuerpo, timeout=self.timeout,
                           headers={"Authorization": f"Bearer {self.api_key}"})
        except httpx.HTTPError as e:  # timeout o red
            raise ErrorVision(f"{self.nombre}: {type(e).__name__}") from e
        if r.status_code == 429:  # cuota agotada: reintentar aquí no sirve, pasar al respaldo
            raise ErrorVision(f"{self.nombre}: 429 {r.text[:200]}", reintentable=False)
        if r.status_code >= 400:
            raise ErrorVision(f"{self.nombre}: {r.status_code} {r.text[:200]}", reintentable=r.status_code >= 500)
        try:
            texto = r.json()["choices"][0]["message"]["content"] or ""
        except (ValueError, KeyError, IndexError) as e:
            raise ErrorVision(f"{self.nombre}: respuesta inesperada") from e
        return parsear_respuesta(texto, esquema)


class GroqProvider(ChatProvider):
    nombre = "groq"
    url = "https://api.groq.com/openai/v1/chat/completions"
    max_imagenes = 3  # Groq responde 400 "Too many images" con más de 3 por llamada


class GeminiProvider(ChatProvider):
    nombre = "gemini"
    url = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"


class FallbackProvider:
    """Prueba cada proveedor en orden; devuelve (resultado, nombre del que respondió)."""

    def __init__(self, proveedores: list[ChatProvider], intentos: int = 2):
        if not proveedores:
            raise ValueError("Configura al menos un proveedor de IA (GROQ_API_KEY o GEMINI_API_KEY)")
        self.proveedores, self.intentos = proveedores, intentos

    def pedir_json(self, prompt, esquema, imagenes=(), max_tokens=400, etiqueta=""):
        errores = []
        for p in self.proveedores:
            tope = getattr(p, "max_imagenes", None)
            if tope is not None and len(imagenes) > tope:
                log.info("Se salta %s para %s: %d fotos (máx. %d)", p.nombre, etiqueta, len(imagenes), tope)
                errores.append(f"{p.nombre}: más de {tope} fotos")
                continue
            for intento in range(1, self.intentos + 1):
                try:
                    resultado = p.pedir_json(prompt, esquema, imagenes, max_tokens)
                    log.info("Respondió %s (intento %d) para %s", p.nombre, intento, etiqueta)
                    return resultado, p.nombre
                except ErrorVision as e:
                    log.warning("Falló %s (intento %d) para %s: %s", p.nombre, intento, etiqueta, e)
                    errores.append(str(e))
                    if not e.reintentable:
                        break
        raise ErrorVision("Ningún proveedor de IA respondió: " + " | ".join(errores))


def crear_proveedor_desde_env() -> FallbackProvider:
    timeout = float(os.getenv("VISION_TIMEOUT", "20"))
    proveedores = []
    if os.getenv("GROQ_API_KEY"):
        proveedores.append(GroqProvider(os.environ["GROQ_API_KEY"], os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b"), timeout,
                                        os.getenv("GROQ_MODEL_TEXTO", "openai/gpt-oss-120b") or None))
    if os.getenv("GEMINI_API_KEY"):
        proveedores.append(GeminiProvider(os.environ["GEMINI_API_KEY"], os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite"), timeout))
    return FallbackProvider(proveedores)
