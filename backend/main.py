"""API de SismoTriaje.

Ejecutar en local (desde backend/):  .venv\Scripts\python -m uvicorn main:app --reload
Documentación interactiva: http://localhost:8000/docs
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# Lee backend/.env en local; en Render las variables vienen del panel
load_dotenv(Path(__file__).with_name(".env"))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="SismoTriaje API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.get("/salud")
def salud():
    """Para Render (health check) y para el ping que evita que se duerma."""
    return {"ok": True}
