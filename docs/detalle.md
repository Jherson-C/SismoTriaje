# SismoTriaje en detalle

Lo que no entra en el [README](../README.md): problema, funcionamiento de la IA, costos, límites, instalación y seguridad.

## Problema e impacto

En el Perú, 7 de cada 10 viviendas urbanas son autoconstruidas (GRADE para ADI Perú, 2024) y la costa, incluida Lima,
está en la zona de mayor peligro sísmico de la Norma E.030. Cuando ocurre un sismo fuerte, miles de familias reportan
daños al mismo tiempo y hay muy pocos ingenieros para revisarlas. Nadie sabe qué casas atender primero, y mientras tanto
la familia no sabe si puede dormir adentro. Antes del sismo el problema es otro, pero igual de serio: la mayoría no sabe
si su casa tiene columnas de confinamiento, si usaron ladrillo pandereta en muros portantes o si la ampliación del
segundo piso la hizo un maestro de obra sin planos.

SismoTriaje está pensado para dos personas. La primera es el ciudadano, que usa la app desde su celular sin necesidad
de crear cuenta (si la crea, guarda sus análisis y ve la revisión del ingeniero). La segunda es el ingeniero de la
municipalidad, de Defensa Civil o del Colegio de Ingenieros, que trabaja desde un panel con cuenta.

Lo que cambia es el tiempo y el orden. La familia recibe en menos de un minuto un semáforo con el porqué y la norma que
aplica, y sabe qué hacer ahora en lugar de esperar una visita que puede tardar días. El ingeniero deja de revisar casos
al azar: recibe una cola ordenada por urgencia, con las fotos, lo que vio la IA y los motivos de la prioridad, y atiende
primero los casos graves, como los que tienen personas adentro, olor a gas o muros inclinados. Cada validación queda
registrada, así que también se puede medir cuánto acierta la IA.

## Modo ANTES y ayudas de emergencia

El modo **ANTES** funciona igual, pero con tres fotos guiadas de la casa (más fotos extra si el ciudadano quiere) y una
ficha para el ingeniero: pisos, antigüedad, quién la construyó, ampliaciones sin ingeniero, tipo de ladrillo y si el
suelo es arenoso, de relleno o en ladera. Si la familia tiene planos, puede subir hasta tres imágenes de ellos; esas
las ve solo el ingeniero, no la IA. El resultado es una vulnerabilidad baja, media o alta con un plan de acción y su
costo relativo. La app también trae ayudas de emergencia que no usan IA: un modo pánico con silbato de 3 kHz, linterna y guía, un detector de
vibración con el acelerómetro, puntos de reunión de ejemplo y un aviso "Estoy a salvo" por WhatsApp o SMS.

## Uso de IA

| Herramienta o modelo | Para qué se usa | Dónde corre |
|---|---|---|
| Groq · `qwen/qwen3.8-27b` | Agente 1 (visión): describe lo que se ve en las fotos | Parte de la solución (backend) |
| Groq · `openai/gpt-oss-120b` | Agente 2 (texto): clasifica, justifica y elige normas del catálogo. Va en otro modelo porque en Groq cada modelo tiene su propio límite de tokens por minuto y las fotos del agente 1 casi lo agotan | Parte de la solución (backend) |
| Google Gemini · `gemini-3.5-flash-lite` | Respaldo automático de ambos agentes si Groq falla, se agota o tarda | Parte de la solución (backend) |
| Claude Code (Anthropic) | Asistente de programación del equipo | Apoyo para construirla |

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

No quisimos que la IA fuera una caja negra que devuelve un porcentaje, así que la dividimos en dos agentes con tareas
separadas y la rodeamos de controles que no dependen de ella.

Todo empieza cuando el ciudadano envía de una a diez fotos y responde las preguntas. Antes de que intervenga la IA, el
backend ([backend/main.py](../backend/main.py)) comprueba que cada archivo sea una imagen, la endereza, la reduce y la
guarda como JPEG sin metadatos, con lo que se borra el GPS que traen las fotos del celular. Si el ciudadano comparte su
ubicación, se redondea a unos 100 metros, y hay un límite de envíos por IP.

El primer agente solo mira. Recibe las fotos y devuelve en JSON si se trata de una edificación, el material, los
elementos que ve y los hallazgos concretos: grietas diagonales, acero expuesto, falta de columnas o vigas, ladrillo
pandereta. No clasifica nada. Si la foto no es de una edificación, el caso se rechaza y no se guarda.

El segundo agente solo razona. No ve las fotos: recibe la descripción del primero y las respuestas del ciudadano, y
devuelve el nivel (leve, moderado o severo después del sismo; vulnerabilidad baja, media o alta antes), el porqué, su
confianza y las normas que aplican. Esas normas solo puede elegirlas de un catálogo fijo del Reglamento Nacional de
Edificaciones con las normas E.030, E.060, E.070 y E.080 ([backend/normas.py](../backend/normas.py)). En el modo ANTES
también propone recomendaciones con su costo relativo.

Después vienen los controles. Cada respuesta se valida contra un esquema; si llega mal formada se reintenta y, si sigue
fallando, responde el modelo de respaldo. Las normas que no existen en el catálogo se descartan, así que nunca se muestra
una norma inventada. Hay reglas que la IA no puede saltarse: si el ciudadano reporta un elemento inclinado el daño nunca
es "leve", y una casa de adobe de dos o más pisos nunca tiene vulnerabilidad "baja". La prioridad de 0 a 100 tampoco la
decide la IA: la calcula una fórmula fija en [backend/agentes.py](../backend/agentes.py) que suma puntos por el nivel, las
personas dentro, el gas, la inclinación, las grietas en X, los objetos por caer, el adobe o la autoconstrucción, y guarda
cada motivo para mostrarlo. El modo demo usa la misma fórmula en [frontend/src/evaluacion.js](../frontend/src/evaluacion.js).

El ciudadano ve el semáforo, lo que vio la IA, por qué, las normas citadas, qué hacer ahora y qué modelo respondió, con
el aviso de que es un resultado preliminar que no reemplaza la inspección. La decisión final es del ingeniero: el caso
le llega en tiempo real al panel, ve las fotos y todo el razonamiento, y confirma o corrige el nivel con una nota. Se
guardan los dos niveles, el de la IA y el del ingeniero, y el endpoint `/metricas` publica el porcentaje de acuerdo entre
ambos sin datos personales.

Hay dos límites técnicos que conviene saber. El modelo de Groq acepta hasta tres imágenes por llamada, así que con cuatro
o más fotos, o si Groq falla o se queda sin cuota, responde Gemini. Y los textos del catálogo de normas son resúmenes
orientativos escritos por nosotros: antes de un piloto real hay que reemplazarlos por el texto oficial con su artículo.

## Viabilidad y límites

Hoy la demo corre completa en planes gratuitos de Groq, Gemini, Supabase y Render, así que cuesta US$ 0. A
escala, el costo variable son las dos llamadas de IA por caso, que con un modelo económico como Gemini Flash Lite o Groq
suman unos pocos miles de tokens: por precios públicos de lista estimamos menos de un centavo de dólar por caso. Lo fijo
es la infraestructura en planes pagos básicos (base de datos, backend y hosting), unos US$ 35 a 50 al mes. Una semana
crítica de 10 000 casos después de un sismo costaría alrededor de US$ 100 o menos en IA, más la infraestructura. Las
fotos se guardan reducidas, como máximo a 1568 píxeles, para que el almacenamiento no crezca sin control.

La solución tiene límites claros. Es una evaluación preliminar, no un dictamen: una foto no muestra el acero interno ni el
suelo. El plan gratis de Groq atiende pocos casos por minuto, y el límite de 10 reportes cada 10 minutos por IP vive en la
memoria de un solo servidor. Las zonas de suelo (factor S) y los puntos de reunión de la app son datos de ejemplo para
algunos distritos de Lima, no el mapa oficial de microzonificación ni la lista oficial de INDECI.

Los datos que necesita son las fotos y las respuestas del ciudadano, con la ubicación opcional y redondeada y las fotos
sin metadatos. El único dato personal es el correo de quien decide crear una cuenta. Para un piloto haría falta una
municipalidad dispuesta a usarla con sus ingenieros, reemplazar los resúmenes de normas por el texto oficial con su
artículo y medir el acuerdo entre la IA y los ingenieros con casos reales.

## Versión completa en local

Incluye cuentas, base de datos y análisis en vivo. El backend necesita Python 3.13 y se levanta desde
`backend/`, después de crear `backend/.env` a partir de `backend/.env.example`:

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python -m uvicorn main:app --reload
```

El frontend usa Supabase cuando existe `frontend/.env`, creado a partir de `frontend/.env.example`. En ese caso el panel
pide una cuenta de ingeniero.

Para probar la cámara en el celular conviene usar `npm run build` y `npm run preview`, porque con `npm run dev` la
página se recarga al abrir la cámara. El APK se genera con `npm run build:apk` y luego `cd android; .\gradlew.bat assembleDebug` (requiere JDK 21 y Android SDK).
Las reglas de prioridad del navegador se comprueban con `npm test`.

La web se publica en Render desde `main`: la app con `npm run build:web` (publica `dist`) y la landing con
`npm run build:landing` (publica `dist-landing`). El contrato de la API está en [docs/api.md](api.md) y el esquema de la base de datos en
[docs/supabase.sql](supabase.sql).

## Seguridad

Las claves viven solo en variables de entorno (ver `backend/.env.example` y `frontend/.env.example`) y los archivos `.env`
están en `.gitignore`. La clave secreta de Supabase solo la usa el backend; el frontend usa la clave publicable y las
reglas de seguridad por fila (RLS) de la base de datos. Sin sesión no se lee nada, el ciudadano con cuenta solo ve sus
propios casos, y el ingeniero, un rol que asigna un administrador en `app_metadata`, ve todos pero solo puede cambiar
`estado`, `nota` y `nivel_ingeniero`. Nadie puede borrar casos. Las fotos están en un bucket privado, el panel las abre
con enlaces firmados que vencen, y se guardan sin metadatos EXIF.
