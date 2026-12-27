# API de SismoTriaje (contrato para el frontend)

Base: local `/api` (proxy de Vite a `localhost:8000`) · producción `https://TU-SERVICIO.onrender.com`.
Funciona sin cuenta. El backend limita a 10 reportes cada 10 min por IP (responde `429`).

## `POST /analizar` (multipart/form-data)

| Campo | Valor |
|---|---|
| `modo` | `despues` o `antes` |
| `fotos` | 1 a 10 archivos en cada modo (repetir el campo `fotos` por cada foto). Máx. 5 MB c/u |
| `tipo_estructura` | `adobe`, `albanileria`, `concreto`, `otro`, `no_se` (por defecto) |
| `respuestas` | JSON en texto, según el modo (abajo). Lo que falte vale `no_se` |
| `lat`, `lng` | Opcionales. El backend los redondea a ~100 m |
| `guardar_caso` | Opcional, por defecto `true`. Con `false` solo analiza: no guarda fotos ni caso (lo usa la demo) |
| Cabecera `Authorization` | Opcional: `Bearer <token de Supabase>` si el ciudadano inició sesión. El caso queda en "Mis reportes". Sin ella el reporte es anónimo |

Respuestas de **DESPUÉS** (`si` / `no` / `no_se`):
`personas` ¿Hay personas dentro? · `inclinacion` ¿Algún muro, columna o techo está inclinado o hundido? ·
`puertas` ¿Las puertas o ventanas se traban? · `gas` ¿Huele a gas o hay cables caídos? ·
`grietas_x` ¿Hay grietas diagonales, en X o en escalera? · `objetos` ¿Hay parapetos, vidrios o ladrillos por caer?

Respuestas de **ANTES**:
`pisos`: `1`, `2`, `3_o_mas`, `no_se` · `antiguedad`: `menos_10`, `10_a_30`, `mas_30`, `no_se` ·
`construyo`: `ingeniero`, `maestro_obra`, `familia`, `no_se` · `ampliaciones` (¿pisos o ampliaciones sin ingeniero?): `si`, `no`, `no_se`

```js
const datos = new FormData()
datos.append('modo', 'despues')
fotos.forEach((f) => datos.append('fotos', f, 'foto.jpg'))
datos.append('tipo_estructura', 'albanileria')
datos.append('respuestas', JSON.stringify({ personas: 'si', gas: 'no' }))
// cabeceraSesion() (src/supabase.js) agrega el token solo si hay sesión
const r = await fetch(`${API_URL}/analizar`, { method: 'POST', body: datos, headers: await cabeceraSesion() })
const json = await r.json()
if (!r.ok) throw new Error(json.detail) // texto listo para mostrar al usuario
```

### Respuesta 200
```json
{
  "id": 3, "guardado": true, "modo": "despues",
  "nivel": "moderado",
  "prioridad": 60,
  "motivos": ["Nivel moderado (+35)", "Hay personas dentro (+20)"],
  "que_vi": "Muro de ladrillo con una grieta diagonal…",
  "hallazgos": ["grieta diagonal de 2 mm en muro portante"],
  "material_observado": "albañilería",
  "por_que": "La grieta diagonal indica…",
  "normas": [{ "id": "E070-agrietamiento", "norma": "E.070 Albañilería", "tema": "…", "resumen": "…" }],
  "recomendaciones": [],
  "confianza": 0.8,
  "foto_adicional_sugerida": "Foto de la columna más cercana",
  "alerta": false,
  "proveedor": "groq"
}
```
- `nivel`: DESPUÉS `leve` / `moderado` / `severo`; ANTES `baja` / `media` / `alta`.
- `recomendaciones` (solo ANTES): `[{ "problema", "que_hacer", "costo": "bajo|medio|alto" }]`.
- `alerta: true` = olor a gas o cables caídos: mostrar aviso de salir y llamar al 116.
- `guardado: false` = el ciudadano igual ve su resultado, pero no llegó al panel.

### Errores (`detail` trae el mensaje para el usuario)
`400` archivo que no es imagen · `401` sesión vencida o token inválido (no se gastó IA; reintentar sin cuenta o tras volver a entrar) · `413` foto de más de 5 MB · `422` datos inválidos o la foto no muestra una edificación ·
`429` demasiados reportes seguidos · `502` la IA no respondió · `503` falta configurar la IA.

## `GET /salud`
`{"ok": true}`. Render lo usa como health check y sirve para el ping que evita que se duerma.

## `GET /metricas`
Conteos para la landing `/demo` (caché de 30 s). Nunca devuelve fotos, ubicaciones ni textos de los casos.
```json
{"casos": 3, "antes": 1, "despues": 2, "por_nivel": {"moderado": 2, "alta": 1}, "revisados": 0, "acuerdo_ia_ingeniero": null}
```
`acuerdo_ia_ingeniero`: % de casos revisados donde el ingeniero dejó el mismo nivel que la IA
(`nivel_ingeniero` vacío o igual a `nivel`); `null` si aún no hay revisados.

## Cuentas y roles (Supabase Auth)
- **Ciudadano (cuenta opcional):** se registra solo con correo y contraseña (`src/CuentaCiudadano.jsx`). RLS le deja
  **leer solo sus casos** (`usuario_id = auth.uid()`) y no puede modificar nada.
- **Ingeniero:** cuenta creada por un admin con `app_metadata.rol = 'ingeniero'` (ver `docs/supabase.sql`). Lee todos los
  casos y solo cambia `estado`, `nota` y `nivel_ingeniero`. Una cuenta de ciudadano no entra a `/panel`.

## Panel (Supabase directo, con sesión de ingeniero)
Tabla `reportes` (ver `docs/supabase.sql`): el panel lee con la clave publicable **después de iniciar sesión**
y solo puede cambiar `estado` (`pendiente` / `revisado`), `nota` y `nivel_ingeniero`.
`fotos` guarda rutas del bucket privado: mostrarlas con
`supabase.storage.from('fotos').createSignedUrls(fila.fotos, 3600)`.
`detalle` trae `hallazgos`, `recomendaciones`, `motivos`, `material_observado`, `foto_adicional_sugerida` y `alerta`.
