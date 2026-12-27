# SismoTriaje

Asistente de evaluación sísmica de viviendas. Una familia fotografía su casa: **antes** de un sismo sabe qué reforzar y
**después** sabe si es seguro volver a entrar. La IA describe el daño y cita la norma peruana; un ingeniero revisa y decide.

**[Probar la app](https://sismotriaje-app.onrender.com)** ·
[Panel del ingeniero](https://sismotriaje-app.onrender.com/panel) ·
[Presentación](https://sismotriaje-landing.onrender.com) ·
[Video, 1:14](https://sismotriaje-landing.onrender.com/demo.mp4)

No pide cuenta, ni instalar nada, ni claves. Quedó entre los 5 primeros de ConstruThon 2026 (equipo CT-097).

![Recorrido: el ciudadano envía un caso, ve el resultado y el ingeniero lo revisa](docs/img/recorrido.gif)

| Resultado para la familia | Panel del ingeniero |
|---|---|
| <img src="docs/img/resultado.jpg" width="260" alt="Semáforo rojo, riesgo severo, prioridad 75 de 100"> | <img src="docs/img/panel.jpg" width="560" alt="Cola de casos ordenada por prioridad, mapa y detalle del caso"> |

## 1. Problema

En el Perú, 7 de cada 10 viviendas urbanas son autoconstruidas (GRADE para ADI Perú, 2024). Tras un sismo fuerte, miles de
familias reportan daños a la vez y hay pocos ingenieros. SismoTriaje da a la familia una orientación inmediata y al
ingeniero una cola ordenada por urgencia.

## 2. Cómo probarla

1. Abre la [app](https://sismotriaje-app.onrender.com) y elige "Grieta en X" en **Prueba con un caso real**.
2. Revisa las preguntas de seguridad y toca **Obtener resultado**.
3. Toca **Revisar este caso como ingeniero**, confirma o corrige el nivel y valida.
4. Vuelve a "Mis reportes" para ver la respuesta y descargar el **Informe PDF**.

Los cinco ejemplos usan fotos reales y el análisis que la IA dio a cada una. La demo guarda los casos solo en tu navegador.
Si subes una foto propia, se envía al servidor y a un proveedor de IA (Groq o Google Gemini) para analizarla, y el servidor
no la guarda. Evita fotos con personas o documentos. La primera puede tardar cerca de un minuto.

En local, con Node 22 o superior:

```powershell
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173. Para el backend y la versión con cuentas y base de datos, ver
[docs/detalle.md](docs/detalle.md#versión-completa-en-local).

## 3. Uso de IA

```mermaid
flowchart LR
  A[Fotos y respuestas] --> B[Agente 1 · visión: describe]
  B --> C[Agente 2 · texto: clasifica y elige normas]
  C --> D[Reglas fijas y prioridad 0–100]
  D --> E[Resultado para la familia]
  D --> F[El ingeniero confirma o corrige]
```

- **Modelos:** Groq (`qwen/qwen3.8-27b` y `openai/gpt-oss-120b`) con Google Gemini (`gemini-3.5-flash-lite`) de respaldo.
- **La prioridad no la decide la IA:** sale de una [fórmula fija](backend/agentes.py) que muestra cada motivo.
- **Las normas salen de un [catálogo cerrado](backend/normas.py)** (E.030, E.060, E.070 y E.080): no puede inventarlas.
- **Desarrollo:** el equipo usó Claude Code como asistente de programación.

## 4. Viabilidad y límites

La demo corre en planes gratuitos. A escala, el costo variable estimado es menor a un centavo de dólar por caso.

Es una evaluación preliminar, no un dictamen: una foto no muestra el acero interno ni el suelo. Los textos de las normas son
resúmenes propios, y las zonas de suelo y los puntos de reunión son datos de ejemplo.

Tecnología: React, Vite, Tailwind y Leaflet; FastAPI; Supabase opcional. Más en [docs/detalle.md](docs/detalle.md) y en el
[contrato de la API](docs/api.md).

## 5. Componentes y licencias

| Componente | Origen y licencia | ¿Existía antes del 5 de diciembre? |
|---|---|---|
| FastAPI, Uvicorn, python-multipart, httpx, python-dotenv, Pillow, supabase-py, pytest | Librerías abiertas de PyPI (MIT, BSD, HPND, Apache-2.0 según cada una) | Sí |
| React, Vite, Tailwind CSS, vite-plugin-pwa, @supabase/supabase-js, Leaflet, lucide-react | Librerías abiertas de npm (MIT, BSD-2-Clause, ISC según cada una) | Sí |
| Capacitor (@capacitor/core, cli, android) y Gradle | Capacitor (MIT), Gradle (Apache-2.0): empaquetan la app web dentro del APK de Android | Sí |
| Mapas de OpenStreetMap | © colaboradores de OpenStreetMap (ODbL) | Sí |
| Catálogo de sismos del USGS (API FDSN), usado en la landing | Datos públicos del Servicio Geológico de EE. UU. (dominio público) | Sí |
| Cifras de la landing | GRADE para ADI Perú (2024), INDECI vía Andina y Norma E.030; cada cifra enlaza su fuente | Sí |
| Fotos `grieta-x.jpg` (recortadas) | [Gobierno de la Ciudad de Nuevo Taipéi, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E4%B8%AD%E5%92%8C%E9%80%A3%E5%9F%8E%E8%B7%AF222%E5%B7%B76%E5%BC%842-10%E8%99%9F%EF%BC%8C34%E5%B9%B4%E5%B1%8B%E9%BD%A1%E3%80%81%E5%9C%B0%E4%B8%8A4%E5%B1%A4%E5%BB%BA%E7%AF%89%E7%89%A9%EF%BC%8C%E5%9B%A0%E5%89%AA%E5%8A%9B%E7%89%86%E5%8F%8A2%E6%94%AF%E6%A8%93%E6%A2%AF%E9%96%93%E6%9F%B1%E5%8F%97%E6%90%8D%EF%BC%8C%E6%96%B0%E5%8C%97%E5%B8%82%E6%94%BF%E5%BA%9C%E6%8E%A1%E5%8F%96%E9%A0%90%E9%98%B2%E6%80%A7%E7%96%8F%E6%95%A3%E4%BD%8F%E6%88%B6%EF%BC%8C%E7%9B%AE%E5%89%8D%E6%9C%8912%E6%88%B6%E8%A2%AB%E5%AE%89%E7%BD%AE.jpg), Attribution | Sí |
| Fotos `pisco.jpg` (recortadas) | [Martin St-Amant, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:38_-_Tremblement_de_terre_-_Ao%C3%BBt_2007.JPG), CC BY-SA 3.0 | Sí |
| Fotos `callao.jpg` (recortadas) | [Zyxo123, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vivienda_da%C3%B1ada_por_sismo_en_el_Callao_de_junio_de_2025.jpg), CC0 | Sí |
| Fotos `lima-fachada.jpg, lima-muro.jpg, lima-techo.jpg` (recortadas) | [Dianasalazarr, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Casa_del_AAHH_Medalla_Milagrosa.jpg), CC0 | Sí |
| Fotos `lamas-fachada.jpg, lamas-muro.jpg, lamas-techo.jpg` (recortadas) | [Pitxiquin, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Casa_de_tova_a_Lamas,_San_Mart%C3%ADn.jpg), CC BY-SA 4.0. El techo sale de [otra foto suya](https://commons.wikimedia.org/wiki/File:Casa_de_tova_a_Lamas,_San_Mart%C3%ADn02.jpg) | Sí |
| Zonas de suelo y puntos de reunión de la app ciudadano | Datos de ejemplo escritos por el equipo a partir de la Norma E.030 y referencias públicas de INDECI (ver sección 4) | No |
| Ensayo del equipo (demo de práctica) | Propio. Sirvió para practicar el stack; el código de este repo se escribió el 5 de diciembre | Sí |
| Video de demostración | Propio. Grabado con Playwright y editado con ffmpeg; música sintetizada por el equipo | No |

Este repositorio todavía no tiene una licencia abierta: para reutilizar el código, pide permiso al equipo.

## 6. Equipo

| Nombre | Rol |
|---|---|
| Jherson Cahuana | Backend, agentes de IA e infraestructura |
| Nicole Morales | App del ciudadano |
| José Corcuera | Panel del ingeniero y entrega |
