<p align="center"><img src="https://raw.githubusercontent.com/AECODE-ConstruThon/correo-assets/main/encabezado-construthon.jpg" alt="ConstruThon: un edificio dibujado con letras y símbolos de código" width="100%"></p>

# SismoTriaje

> **ConstruThon 2026** · Equipo **CT-097** · _SismoTriaje_
> El ciudadano fotografía su casa **antes** de un sismo (¿qué tan vulnerable es?) o **después** (¿es seguro entrar?);
> dos agentes de IA analizan las fotos y citan la norma técnica peruana, y un ingeniero valida los casos en un panel ordenado por prioridad.

## Antes de entregar

- [ ] La solución abre y completa su caso de uso principal **sin errores** (bases, art. 6.5).
- [ ] Hay un enlace o canal para probarla (enlace, bot de Telegram o WhatsApp, formulario u otro) y **seguirá disponible hasta el final del Demo Day** (6.2 y 6.4).
- [ ] Agregué como miembro de este repositorio la cuenta de AECODE que indica el correo de habilitación (6.3).
- [ ] No hay claves, contraseñas ni datos personales en el repositorio **ni en su historial** (7.5).
- [ ] Usé solo datos de prueba o públicos (2.7).
- [ ] Declaré la IA que usé y los componentes reutilizados (secciones 3 y 5).
- [ ] Envié el formulario de entrega con el enlace de este repositorio.

## 1. Problema e impacto — criterio A (25 puntos)

- **El problema real:** tras un sismo en el Perú, miles de viviendas reportan daños a la vez y hay pocos
  ingenieros para inspeccionarlas: no se sabe cuáles revisar primero ni si la familia puede volver a entrar.
  Antes del sismo, la mayoría no sabe si su casa —7 de cada 10 viviendas urbanas son autoconstruidas (GRADE, 2024)— es vulnerable.
- **Para quién es:** el ciudadano o propietario (desde el celular; la cuenta es opcional y le guarda sus análisis
  y la revisión del ingeniero) y el ingeniero de la municipalidad,
  Defensa Civil o el Colegio de Ingenieros (panel con cuenta).
- **Qué cambia con ella:** la familia sabe en menos de un minuto si puede volver a entrar (semáforo con el porqué y la
  norma que aplica) o qué reforzar antes del sismo, sin esperar la visita. El ingeniero deja de revisar casos al azar:
  recibe una cola ordenada por urgencia, con fotos, hallazgos y motivos de la prioridad, y decide primero sobre los casos
  graves (personas dentro, gas, elementos inclinados). Cada validación queda registrada y mide cuánto acierta la IA.

## 2. Cómo probar la solución — criterio B (25 puntos)

- **Enlace o canal de prueba:** empezar por la landing https://sismotriaje.netlify.app (guía de prueba y QR).
  - Celular Android: APK https://sismotriaje.netlify.app/sismotriaje.apk (permitir "orígenes desconocidos" al instalar).
  - PC (versión de navegador): app del ciudadano https://sismotriaje-app.netlify.app y panel del ingeniero
    https://sismotriaje-app.netlify.app/panel.
  - API https://sismotriaje-api.onrender.com/docs (plan gratis: la primera llamada puede tardar ~1 min si estaba dormida).
- **Acceso:** el ciudadano no necesita cuenta (puede crear una con su correo para ver "Mis reportes"). Panel: la cuenta de prueba del ingeniero está en la landing, sección "Guía de prueba" (no se escribe en el repositorio:
  bases, art. 7.5). En el APK se entra por el ícono de persona → "¿Eres ingeniero? Entra al panel de ingeniero".
- **Caso de uso principal, paso a paso (DESPUÉS de un sismo):**
  1. Abrir la app y tocar **DESPUÉS**. Elegir una zona de ejemplo (p. ej. Villa El Salvador) o activar el GPS.
  2. Subir una foto de un muro o fachada con grietas (o tocar la muestra "Grieta en X") y **Continuar**.
  3. Responder las 6 preguntas de seguridad y tocar **Obtener dictamen IA inmediato** (tarda ~10–20 s).
  4. Resultado esperado: semáforo (p. ej. "NO INGRESAR — RIESGO SEVERO"), qué vio la IA, por qué, normas citadas
     (E.030/E.070…), prioridad 0–100 con sus motivos y qué hacer ahora.
  5. En el panel del ingeniero el caso aparece arriba de la cola en tiempo real: abrirlo, **confirmar o corregir** el
     nivel, escribir una nota y **Validar caso**. Con cuenta de ciudadano, la revisión se ve en "Mis reportes".
  - Variante ANTES: tocar **ANTES**, subir 3 fotos de la casa y responder pisos, antigüedad y quién construyó:
    se obtiene la vulnerabilidad (baja/media/alta) y un plan de acción con costo relativo.
- **Qué hace la solución con la información:** clasifica el caso con un semáforo, calcula una prioridad 0–100 con
  motivos explicados, dice qué hacer ahora (DESPUÉS) o qué reforzar con un plan de acción y su costo relativo (ANTES),
  y ordena la cola del ingeniero para que inspeccione primero los casos más graves.
  La app del ciudadano suma ayudas de emergencia que no usan IA: modo pánico (silbato, linterna, guía), detector de
  movimiento con el acelerómetro, mapa de puntos de reunión, aviso "Estoy a salvo" por WhatsApp/SMS y ficha QR del reporte.
- **Ejecución local (opcional):** Python 3.13 y Node 22+.
  Backend, desde `backend/` (completar `backend/.env` a partir de `backend/.env.example`):
  ```powershell
  python -m venv .venv
  .venv\Scripts\pip install -r requirements.txt
  .venv\Scripts\python -m pytest -q
  .venv\Scripts\python -m uvicorn main:app --reload
  ```
  Frontend, desde `frontend/` (completar `frontend/.env` a partir de `frontend/.env.example`):
  ```powershell
  npm install
  npm run dev
  ```
  Abrir http://localhost:5173 (ciudadano) y http://localhost:5173/panel (ingeniero). Para probar en el celular usar
  `npm run build` y `npm run preview` (con `npm run dev` la página se recarga al abrir la cámara).
  APK de Android (requiere JDK 21 y Android SDK), desde `frontend/`: `npm run build:apk` y luego
  `cd android; .\gradlew.bat assembleDebug` -> `android/app/build/outputs/apk/debug/app-debug.apk`.
  Contrato de la API: [docs/api.md](docs/api.md) · Esquema de base de datos: [docs/supabase.sql](docs/supabase.sql).

## 3. Uso de IA — criterio C (15 puntos)

| Herramienta o modelo | Para qué se usa | Dónde corre |
|---|---|---|
| Groq · `qwen/qwen3.8-27b` | Agente 1 (visión): describe lo que se ve en las fotos. Agente 2 (texto): clasifica, justifica y elige normas del catálogo | Parte de la solución (backend) |
| Google Gemini · `gemini-3.5-flash-lite` | Respaldo automático de ambos agentes si Groq falla, se agota o tarda | Parte de la solución (backend) |
| Claude Code (Anthropic) | Asistente de programación del equipo | Apoyo para construirla |

- **Flujos de automatización o agentes:** dos agentes en cadena. El agente 1 recibe las fotos y solo describe
  (material, elementos, daños o vulnerabilidades visibles), sin clasificar. El agente 2 recibe esa descripción y las
  respuestas del ciudadano, y devuelve el nivel, la justificación, los ids de norma y, en el modo ANTES, recomendaciones.
  Cada respuesta se valida contra un esquema; si es inválida se reintenta y luego entra el respaldo.
- **Cómo se verifica el resultado:** se muestra qué vio la IA y por qué eligió el nivel; la norma sale de un
  **catálogo fijo** ([backend/normas.py](backend/normas.py)) y los ids inventados se descartan; la **prioridad no la decide
  la IA** sino una fórmula fija que muestra cada motivo; hay reglas de seguridad que la IA no puede saltarse
  (con inclinación reportada nunca es "leve"; adobe de 2 o más pisos nunca es vulnerabilidad "baja").
- **Quién decide al final:** el ingeniero. En el panel confirma o corrige el nivel y deja una nota; el sistema mide el
  acuerdo IA–ingeniero. Al ciudadano se le indica que el resultado es preliminar y no reemplaza la inspección.

### Proceso de uso de la IA, paso a paso

```mermaid
flowchart LR
  A[Ciudadano: fotos + preguntas] --> B[Backend: valida y limpia fotos]
  B --> C[Agente 1 · visión: describe]
  C -->|no es edificación| X[Se rechaza sin guardar]
  C --> D[Agente 2 · texto: clasifica y elige normas del catálogo]
  D --> E[Reglas de seguridad + filtro de normas]
  E --> F[Fórmula fija de prioridad 0–100]
  F --> G[Resultado al ciudadano + caso guardado]
  G --> H[Panel: el ingeniero confirma o corrige]
  H --> I[Métrica de acuerdo IA–ingeniero]
```

1. **Entrada.** El ciudadano envía de 1 a 10 fotos y responde preguntas cortas (DESPUÉS: personas dentro, gas,
   elementos inclinados, puertas trabadas; ANTES: pisos, antigüedad, quién construyó, ampliaciones).
2. **Preparación (sin IA).** El backend ([backend/main.py](backend/main.py)) comprueba que cada archivo sea una imagen,
   la endereza, la achica y la pasa a JPEG **sin metadatos** (se borra el GPS de la foto). La ubicación, si la comparte,
   se redondea a ~100 m. Hay un límite de envíos por IP.
3. **Agente 1 · describe (visión).** Recibe solo las fotos y devuelve en JSON: si es una edificación, el material,
   los elementos y los hallazgos visibles (grietas, acero expuesto, falta de columnas o vigas, pandereta, etc.).
   **No clasifica.** Si no es una edificación, el caso se rechaza y no se guarda.
4. **Agente 2 · clasifica (texto).** Recibe la descripción del agente 1 y las respuestas del ciudadano, **no las fotos**.
   Devuelve el nivel (leve/moderado/severo o vulnerabilidad baja/media/alta), el porqué, su confianza y los ids de norma
   elegidos de un **catálogo fijo del RNE** (E.030, E.060, E.070, E.080, en [backend/normas.py](backend/normas.py)).
   En ANTES también da recomendaciones con costo relativo.
5. **Controles sobre la IA (sin IA).** Cada respuesta se valida con un esquema; si es inválida se reintenta y luego
   responde el modelo de respaldo. Los ids de norma que no existen en el catálogo se descartan. Reglas que la IA no puede
   saltarse: con un elemento inclinado nunca es "leve"; adobe de 2 o más pisos nunca es vulnerabilidad "baja".
6. **Prioridad (sin IA).** Una fórmula fija suma puntos por nivel, personas dentro, gas, inclinación, adobe,
   autoconstrucción, etc. ([backend/agentes.py](backend/agentes.py)) y guarda cada motivo para mostrarlo.
7. **Resultado.** El ciudadano ve el semáforo, qué vio la IA, por qué, las normas citadas, qué hacer ahora y qué modelo
   respondió. Se le indica que es un **resultado preliminar** que no reemplaza la inspección.
8. **Decisión humana.** El caso llega en tiempo real al panel del ingeniero, ordenado por prioridad. El ingeniero ve las
   fotos y todo lo anterior, **confirma o corrige el nivel** y deja una nota. Se guardan los dos niveles (IA e ingeniero).
9. **Mejora continua.** `/metricas` publica el porcentaje de acuerdo entre la IA y el ingeniero, sin datos personales.

**Respaldo y límites técnicos.** Groq acepta hasta 3 imágenes por llamada: con 4 o más fotos, o si Groq falla, se agota
o tarda, responde Gemini. Las normas del catálogo son resúmenes orientativos: antes de un piloto real se reemplazan por
el texto oficial con su artículo.

## 4. Viabilidad — criterio D (10 puntos)

- **Costo de operación:** demo en planes gratuitos (Groq, Gemini, Supabase, Render, Netlify): **US$ 0**.
  A escala (estimado, precios públicos de lista): el costo variable son las 2 llamadas de IA por caso, unos pocos miles
  de tokens con un modelo económico (Gemini Flash Lite / Groq), del orden de **menos de US$ 0.01 por caso**. Lo fijo es
  la infraestructura en planes pagos básicos (Supabase, Render y hosting): **~US$ 35–50 al mes**. Ejemplo: 10 000 casos
  en un mes tras un sismo ≈ US$ 100 o menos de IA + la infraestructura. Las fotos se guardan reducidas (JPEG ≤ 1568 px).
- **Límites:** triaje preliminar, no dictamen: una foto no muestra el acero interno ni el suelo. Los resúmenes de
  normas son paráfrasis orientativas. Groq gratis atiende pocos casos por minuto y acepta hasta 3 fotos por llamada (con más fotos o sin cuota, responde Gemini). Cada caso admite hasta 10 fotos.
  El límite de 10 reportes cada 10 minutos por IP es en memoria de un solo servidor.
  Las zonas de suelo (factor S) y los puntos de reunión de la app son datos de ejemplo para algunos distritos de
  Lima: no son el mapa oficial de microzonificación ni la lista oficial de INDECI.
- **Datos necesarios:** fotos y respuestas del ciudadano (ubicación opcional redondeada a ~100 m y fotos sin metadatos).
  El único dato personal es el correo de quien crea cuenta, y es opcional. Para un piloto: casos validados por ingenieros para medir la precisión.
- **Qué falta para un piloto:** 1. Una municipalidad y sus ingenieros. 2. Normas con texto oficial y artículo.
  3. Medir el acuerdo IA–ingeniero con casos reales.

## 5. Componentes reutilizados y licencias

| Componente | Origen y licencia | ¿Existía antes del 5 de diciembre? |
|---|---|---|
| FastAPI, Uvicorn, python-multipart, httpx, python-dotenv, Pillow, supabase-py, pytest | Librerías abiertas de PyPI (MIT, BSD, HPND, Apache-2.0 según cada una) | Sí |
| React, Vite, Tailwind CSS, vite-plugin-pwa, @supabase/supabase-js, Leaflet, lucide-react | Librerías abiertas de npm (MIT, BSD-2-Clause, ISC según cada una) | Sí |
| Capacitor (@capacitor/core, cli, android) y Gradle | Capacitor (MIT), Gradle (Apache-2.0): empaquetan la app web dentro del APK de Android | Sí |
| Mapas de OpenStreetMap | © colaboradores de OpenStreetMap (ODbL) | Sí |
| Catálogo de sismos del USGS (API FDSN), usado en la landing | Datos públicos del Servicio Geológico de EE. UU. (dominio público) | Sí |
| Cifras de la landing | GRADE para ADI Perú (2024), INDECI vía Andina y Norma E.030; cada cifra enlaza su fuente | Sí |
| Zonas de suelo y puntos de reunión de la app ciudadano | Datos de ejemplo escritos por el equipo a partir de la Norma E.030 y referencias públicas de INDECI (ver sección 4, Límites) | No |
| Ensayo del equipo (demo de práctica) | Propio. Sirvió para practicar el stack; el código de este repo se escribió el 5 de diciembre | Sí |
| Script de grabación del video (Playwright + ffmpeg) | Propio, fuera de este repo; no forma parte de la solución | Sí |

## 6. Equipo

| Nombre | Rol |
|---|---|
| Jherson | Backend, agentes de IA e infraestructura (Supabase, Render) |
| Nicole Morales | App del ciudadano |
| José | Panel del ingeniero (validación sin conexión) y entrega |

## 7. Demo (opcional)

Video de 85 s: recorrido DESPUÉS → modo pánico → panel del ingeniero. El enlace se agrega al publicarlo.

## Seguridad

- Claves solo en variables de entorno (`backend/.env.example`, `frontend/.env.example`); `.env` está en `.gitignore`.
- La clave secreta de Supabase vive solo en el backend; el frontend usa la clave publicable y RLS:
  sin sesión no se lee nada, el ciudadano con cuenta solo ve sus propios casos, el ingeniero (rol que asigna un admin
  en `app_metadata`) ve todos y solo cambia `estado`, `nota` y `nivel_ingeniero`, y nadie borra.
- Fotos en un bucket privado (el panel usa enlaces firmados) y sin metadatos EXIF.
