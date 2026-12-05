# SismoTriaje

> ConstruThon (AECODE) · 5 de diciembre de 2026

Revisa tu casa **antes** de un sismo (¿qué tan vulnerable es?) y **después** (¿es seguro entrar?).
El ciudadano envía fotos desde su celular, la IA las analiza y cita la norma técnica peruana,
y un ingeniero valida los casos en un panel ordenado por prioridad.

## Pruébalo
_(completar al desplegar)_
- 📱 App ciudadano: `https://TU-APP.vercel.app`
- 👷 Panel ingeniero: `https://TU-APP.vercel.app/panel` · usuario demo: `...` · contraseña: `...`
- 🎥 Video (≤ 3 min): `...`

## Problema
_(completar)_

## Cómo correrlo en local (Windows, PowerShell)
Backend, desde `backend/`:
```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env   # y llenar las claves
.venv\Scripts\python -m pytest -q
.venv\Scripts\python -m uvicorn main:app --reload
```
Frontend, desde `frontend/`:
```powershell
npm install
copy .env.example .env   # y llenar
npm run dev
```
Abrir http://localhost:5173 (ciudadano) y http://localhost:5173/panel (ingeniero).
Para probar en el celular usar `npm run build` y `npm run preview` (con `npm run dev` la página se recarga al abrir la cámara).

## Arquitectura
_(completar)_

| Carpeta / archivo | Contenido | Responsable |
|---|---|---|
| `backend/` | API FastAPI, agentes de IA, normas, prioridad | Jherson |
| `frontend/src/Ciudadano.jsx`, `comun.jsx` | App del ciudadano (ANTES / DESPUÉS) | Nicole |
| `frontend/src/Panel.jsx` | Panel del ingeniero | José |
| `docs/` | Esquema de Supabase y despliegue | Jherson |

## IA usada y en qué parte
_(completar: modelo, para qué y cómo se verifica cada resultado)_

## Límites
_(completar)_

## Costos estimados
_(completar)_

## Componentes reutilizados
_(declarar aquí lo preparado antes del evento, o "Ninguno")_

## Equipo
- Jherson: backend, IA e infraestructura
- Nicole: app del ciudadano
- José: panel del ingeniero, despliegue en Vercel y entrega

## Seguridad
- Claves solo en variables de entorno (`backend/.env.example`, `frontend/.env.example`); `.env` está en `.gitignore`.
- La clave secreta de Supabase vive solo en el backend; el frontend usa la clave publicable con RLS.
- Sin datos personales.
