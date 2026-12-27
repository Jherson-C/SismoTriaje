import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DEMO, esIngeniero, supabase, useSesion } from "./supabase.js";
import { leerCasos, reiniciarDemo, ULTIMO_EJEMPLO, revisarCaso } from "./demo.js";
import { useOfflineIngeniero } from "./offlineSync.js";
import LogoSismo from "./LogoSismo.jsx";

// ==========================================
// CONFIGURACIÓN
// ==========================================

// Cuenta de prueba: viene de frontend/.env, nunca escrita en el código
const DEMO_USUARIO = import.meta.env.VITE_DEMO_USUARIO || "";
const DEMO_CLAVE = import.meta.env.VITE_DEMO_CLAVE || "";

const NIVELES = {
  despues: ["leve", "moderado", "severo"],
  antes: ["baja", "media", "alta"],
};

const ESTILOS_NIVEL = {
  severo: "bg-red-100 text-red-800 border-red-300",
  alta: "bg-red-100 text-red-800 border-red-300",
  moderado: "bg-amber-100 text-amber-800 border-amber-300",
  media: "bg-amber-100 text-amber-800 border-amber-300",
  leve: "bg-emerald-100 text-emerald-800 border-emerald-300",
  baja: "bg-emerald-100 text-emerald-800 border-emerald-300",
};

const BORDE_NIVEL = {
  severo: "border-l-red-500", alta: "border-l-red-500",
  moderado: "border-l-amber-500", media: "border-l-amber-500",
  leve: "border-l-emerald-500", baja: "border-l-emerald-500",
};

const COLOR_MAPA = {
  severo: "#dc2626", alta: "#dc2626",
  moderado: "#d97706", media: "#d97706",
  leve: "#059669", baja: "#059669",
};

const PREGUNTAS = {
  personas: "¿Hay personas dentro?",
  inclinacion: "¿Muro, columna o techo inclinado o hundido?",
  puertas: "¿Puertas o ventanas se traban?",
  gas: "¿Huele a gas o hay cables caídos?",
  grietas_x: "¿Grietas diagonales, en X o en escalera?",
  objetos: "¿Parapetos, vidrios o ladrillos por caer?",
  pisos: "Pisos",
  antiguedad: "Antigüedad (años)",
  construyo: "¿Quién construyó?",
  ampliaciones: "¿Ampliaciones sin ingeniero?",
  ladrillo: "Ladrillo en muros del 1er piso",
  suelo_blando: "¿Suelo arenoso, relleno o ladera?",
  planos: "¿Subió planos?",
};

const ESTRUCTURAS = {
  adobe: "Adobe o tapial",
  albanileria: "Albañilería (ladrillo)",
  concreto: "Concreto armado",
  otro: "Otro material",
  no_se: "No sabe",
};

const etiquetaNivel = (modo, nivel) =>
  modo === "antes" ? `Vulnerabilidad ${nivel}` : `Daño ${nivel}`;

const legible = (valor) => String(valor).replaceAll("_", " ");

function hace(fecha) {
  const min = Math.round((Date.now() - new Date(fecha).getTime()) / 60000);
  if (min < 1) return "Ahora";
  if (min < 60) return `Hace ${min} min`;
  if (min < 1440) return `Hace ${Math.round(min / 60)} h`;
  return `Hace ${Math.round(min / 1440)} d`;
}

function Etiqueta({ clase, children }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${clase}`}>{children}</span>
  );
}

// ==========================================
// BLOQUE A: LOGIN OBLIGATORIO (SUPABASE AUTH, SOLO ROL INGENIERO)
// ==========================================
function VistaLoginIngeniero() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const entrar = async (correo, clave) => {
    setCargando(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    setCargando(false);
    if (error) setError("Correo o contraseña incorrectos.");
  };

  return (
    <main className="relative min-h-dvh overflow-clip bg-stone-50 flex items-center justify-center p-4">
      {/* Mismos brillos de fondo que la portada de la landing */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-amber-200/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-40 h-[28rem] w-[28rem] rounded-full bg-blue-200/40 blur-3xl" />
      <div className="relative w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <LogoSismo className="h-11 w-11" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Panel de ingeniero</p>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">SismoTriaje</h1>
            </div>
          </div>
          <a href="/" className="text-sm text-slate-600 hover:text-slate-900">
            Ir a la app
          </a>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          Acceso restringido. Inicia sesión para revisar la cola por prioridad, el mapa y validar casos.
          Las cuentas las crea un administrador.
        </p>

        {!supabase ? (
          <p className="text-sm text-red-600">
            Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en frontend/.env.
          </p>
        ) : (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                entrar(email, password);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="correo">Correo</label>
                <input
                  id="correo"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="clave">Contraseña</label>
                <input
                  id="clave"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
              </div>

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={cargando}
                className="w-full rounded-full bg-slate-900 text-white py-3 text-sm font-semibold transition hover:bg-slate-700 disabled:bg-slate-400 cursor-pointer"
              >
                {cargando ? "Entrando..." : "Iniciar sesión"}
              </button>
            </form>

            {DEMO_USUARIO && DEMO_CLAVE && (
              <div className="mt-4 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  disabled={cargando}
                  onClick={() => {
                    setEmail(DEMO_USUARIO);
                    setPassword(DEMO_CLAVE);
                    entrar(DEMO_USUARIO, DEMO_CLAVE);
                  }}
                  className="w-full rounded-full border border-slate-300 bg-white py-3 text-sm font-semibold transition hover:border-slate-500 cursor-pointer"
                >
                  Entrar con la cuenta de prueba
                </button>
                <p className="text-[11px] text-slate-500 mt-2 text-center">
                  Cuenta de prueba: <span className="font-mono">{DEMO_USUARIO}</span>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

// ==========================================
// DATOS: REPORTES DE SUPABASE + TIEMPO REAL
// ==========================================
function useReportes(usuarioId) {
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (DEMO) {
      const traer = () => setReportes(leerCasos());
      traer();
      setCargando(false);
      window.addEventListener("storage", traer); // casos enviados desde otra pestaña
      return () => window.removeEventListener("storage", traer);
    }
    if (!usuarioId) return;
    let vigente = true;

    // shortcut: trae los 300 más urgentes; con más casos, paginar o filtrar en la consulta
    supabase
      .from("reportes")
      .select("*")
      .order("prioridad", { ascending: false })
      .order("creado_en", { ascending: false })
      .limit(300)
      .then(({ data, error }) => {
        if (!vigente) return;
        if (error) setError("No se pudieron cargar los casos. Recarga la página.");
        else setReportes(data);
        setCargando(false);
      });

    // Cada caso nuevo o revisado llega al instante (Realtime respeta RLS)
    const canal = supabase
      .channel("reportes-panel")
      .on("postgres_changes", { event: "*", schema: "public", table: "reportes" }, ({ new: fila }) => {
        if (fila?.id) setReportes((prev) => [fila, ...prev.filter((r) => r.id !== fila.id)]);
      })
      .subscribe();

    return () => {
      vigente = false;
      supabase.removeChannel(canal);
    };
  }, [usuarioId]);

  const reemplazar = (fila) => setReportes((prev) => prev.map((r) => (r.id === fila.id ? fila : r)));

  return { reportes, cargando, error, reemplazar };
}

// ==========================================
// BLOQUE B: COLA POR PRIORIDAD
// ==========================================
function Selector({ opciones, valor, onCambiar }) {
  return (
    <div className="inline-flex rounded-full bg-stone-100 p-1">
      {opciones.map(([id, texto]) => (
        <button
          key={id}
          type="button"
          onClick={() => onCambiar(id)}
          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
            valor === id ? "bg-[#0f1f3d] text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

function ListaColaPrioridad({ cola, casoActivo, onSeleccionar, filtros, cargando }) {
  return (
    <section className="lg:col-span-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold">Cola por prioridad ({cola.length})</h2>
        <span className="text-xs text-slate-500">Mayor urgencia primero</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <Selector
          opciones={[["todos", "Todos"], ["despues", "DESPUÉS"], ["antes", "ANTES"]]}
          valor={filtros.modo}
          onCambiar={filtros.setModo}
        />
        <Selector
          opciones={[["pendiente", "Pendientes"], ["revisado", "Revisados"]]}
          valor={filtros.estado}
          onCambiar={filtros.setEstado}
        />
      </div>

      {cola.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-10">
          {cargando ? "Cargando casos..." : "No hay casos en esta vista."}
        </div>
      ) : (
        <div className="space-y-2.5 overflow-y-auto lg:max-h-[calc(100dvh-20rem)]">
          {cola.map((rep) => {
            const seleccionado = casoActivo?.id === rep.id;
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => onSeleccionar(rep.id)}
                className={`w-full text-left rounded-2xl border border-l-4 p-3.5 cursor-pointer transition ${BORDE_NIVEL[rep.nivel_ingeniero || rep.nivel] || ""} ${
                  seleccionado
                    ? "border-slate-900 bg-stone-50 ring-1 ring-slate-900"
                    : "border-stone-200 hover:border-stone-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono font-semibold text-slate-600">
                    #{rep.id} · {rep.modo === "antes" ? "ANTES" : "DESPUÉS"}
                  </span>
                  <Etiqueta clase={ESTILOS_NIVEL[rep.nivel_ingeniero || rep.nivel]}>
                    {etiquetaNivel(rep.modo, rep.nivel_ingeniero || rep.nivel)}
                  </Etiqueta>
                </div>
                <p className="text-sm text-slate-900 line-clamp-2">{rep.que_vi}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                  <span className="font-semibold text-slate-700">Prioridad {rep.prioridad}/100</span>
                  <span>{hace(rep.creado_en)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ==========================================
// BLOQUE C: MAPA, DETALLE DEL CASO Y VALIDAR
// ==========================================
function MapaIncidencias({ cola, casoActivo, onSeleccionar }) {
  const mapaRef = useRef(null);
  const mapa = useRef(null);
  const capa = useRef(null);
  const conUbicacion = useMemo(() => cola.filter((r) => r.lat != null && r.lng != null), [cola]);

  useEffect(() => {
    const m = L.map(mapaRef.current).setView([-12.06, -77.04], 11); // Lima por defecto
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(m);
    capa.current = L.layerGroup().addTo(m);
    mapa.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    capa.current.clearLayers();
    conUbicacion.forEach((rep) => {
      const activo = casoActivo?.id === rep.id;
      L.circleMarker([rep.lat, rep.lng], {
        radius: activo ? 10 : 7,
        weight: 2,
        color: activo ? "#0f172a" : "#ffffff",
        fillColor: COLOR_MAPA[rep.nivel_ingeniero || rep.nivel] || "#64748b",
        fillOpacity: 0.9,
      })
        .bindTooltip(`#${rep.id} · Prioridad ${rep.prioridad}`)
        .on("click", () => onSeleccionar(rep.id))
        .addTo(capa.current);
    });
    if (casoActivo?.lat != null && casoActivo?.lng != null) {
      mapa.current.setView([casoActivo.lat, casoActivo.lng], 15);
    }
  }, [conUbicacion, casoActivo, onSeleccionar]);

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold">Mapa de incidencias</h2>
        <span className="text-xs text-slate-500">
          {conUbicacion.length} de {cola.length} con ubicación (aprox. 100 m)
        </span>
      </div>
      <div ref={mapaRef} className="w-full h-60 rounded-2xl border border-stone-200 z-0" />
    </div>
  );
}

function Seccion({ titulo, children }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1.5">{titulo}</h4>
      {children}
    </div>
  );
}

// El bucket es privado: enlaces firmados que vencen en 1 hora. En la demo la ruta ya es la foto.
async function enlaces(rutas) {
  if (DEMO) return rutas;
  const { data } = await supabase.storage.from("fotos").createSignedUrls(rutas, 3600);
  return (data || []).map((f) => f.signedUrl).filter(Boolean);
}

function DetalleCaso({ caso, onGuardado, encolarAccion }) {
  const detalle = caso.detalle || {};
  const [fotos, setFotos] = useState(null); // null = cargando
  const [nivel, setNivel] = useState(caso.nivel_ingeniero || caso.nivel);
  const [nota, setNota] = useState(caso.nota || "");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    enlaces(caso.fotos).then(setFotos);
  }, [caso.fotos]);

  const [planos, setPlanos] = useState([]);
  useEffect(() => {
    if (!caso.planos?.length) return setPlanos([]);
    enlaces(caso.planos).then(setPlanos);
  }, [caso.planos]);

  const validar = async () => {
    const cambios = { estado: "revisado", nivel_ingeniero: nivel, nota: nota.trim() || null };
    if (DEMO) {
      const fila = revisarCaso(caso.id, cambios);
      if (fila) onGuardado(fila);
      else setError("Este navegador no tiene espacio para guardar la revisión.");
      return;
    }
    if (!navigator.onLine) {
      // Sin red (zona del sismo): se guarda en la cola y se envía al volver la conexión
      encolarAccion({ tipo: "VALIDAR_REPORTE", incidenciaId: caso.id, payload: cambios });
      onGuardado({ ...caso, ...cambios });
      return;
    }
    setGuardando(true);
    setError("");
    const { data, error } = await supabase
      .from("reportes")
      .update(cambios)
      .eq("id", caso.id)
      .select()
      .single();
    setGuardando(false);
    if (error) setError("No se pudo guardar la revisión. Intenta de nuevo.");
    else onGuardado(data);
  };

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="-mx-5 -mt-5 flex flex-wrap items-center justify-between gap-2 rounded-t-3xl bg-[#0f1f3d] px-5 pt-5 pb-4 text-white">
        <div>
          <span className="text-xs font-mono text-amber-300">
            #{caso.id} · {caso.modo === "antes" ? "ANTES del sismo" : "DESPUÉS del sismo"} · {hace(caso.creado_en)}
          </span>
          <h3 className="text-xl font-bold">{caso.tipo_estructura === "no_se" ? "Material sin indicar" : ESTRUCTURAS[caso.tipo_estructura]}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Etiqueta clase={ESTILOS_NIVEL[caso.nivel]}>IA: {etiquetaNivel(caso.modo, caso.nivel)}</Etiqueta>
          <Etiqueta clase="bg-amber-400 text-slate-900 border-amber-400">Prioridad {caso.prioridad}/100</Etiqueta>
        </div>
      </div>

      {detalle.alerta && (
        <p className="mt-4 rounded-2xl bg-red-50 ring-1 ring-red-200 p-3.5 text-sm text-red-800 font-medium">
          El ciudadano reportó olor a gas o cables caídos: se le indicó salir y llamar al 116.
        </p>
      )}

      <div className="mt-4 space-y-4">
        {fotos?.length > 0 ? (
          <div className={`grid gap-2 ${fotos.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
            {fotos.map((url, i) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                <img
                  src={url}
                  alt={`Foto ${i + 1} del caso ${caso.id}`}
                  className="w-full h-52 object-cover rounded-2xl border border-stone-200"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="h-40 rounded-2xl border border-dashed border-stone-300 flex items-center justify-center text-xs text-slate-500">
            {fotos === null ? "Cargando fotos..." : "No se pudieron cargar las fotos."}
          </div>
        )}

        {planos.length > 0 && (
          <Seccion titulo="Planos que subió el ciudadano (la IA no los vio)">
            <div className="grid grid-cols-3 gap-2">
              {planos.map((url, i) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  <img
                    src={url}
                    alt={`Plano ${i + 1} del caso ${caso.id}`}
                    className="w-full h-32 object-cover rounded-2xl border border-stone-200 bg-white"
                  />
                </a>
              ))}
            </div>
          </Seccion>
        )}

        <Seccion titulo="Qué vio la IA">
          <p className="text-sm text-slate-800">{caso.que_vi}</p>
          {detalle.hallazgos?.length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-sm text-slate-700 space-y-0.5">
              {detalle.hallazgos.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
        </Seccion>

        <Seccion titulo="Por qué ese nivel">
          <p className="text-sm text-slate-800">{caso.por_que}</p>
          <p className="text-xs text-slate-500 mt-1">
            Confianza {Math.round(caso.confianza * 100)} % · respondió {caso.proveedor}
          </p>
        </Seccion>

        {detalle.motivos?.length > 0 && (
          <Seccion titulo="Cómo se calculó la prioridad (fórmula fija, no la IA)">
            <ul className="text-sm text-slate-700 space-y-0.5">
              {detalle.motivos.map((m) => (
                <li key={m}>· {m}</li>
              ))}
            </ul>
          </Seccion>
        )}

        {caso.normas?.length > 0 && (
          <Seccion titulo="Normas citadas">
            <div className="flex flex-wrap gap-1.5">
              {caso.normas.map((n) => (
                <span key={n.id} className="text-xs rounded-full bg-stone-100 border border-stone-200 px-2.5 py-1">
                  <b>{n.norma}</b> · {n.tema}
                </span>
              ))}
            </div>
          </Seccion>
        )}

        {detalle.recomendaciones?.length > 0 && (
          <Seccion titulo="Plan de acción sugerido">
            <ul className="space-y-2">
              {detalle.recomendaciones.map((r) => (
                <li key={r.problema} className="rounded-2xl bg-stone-50 border border-stone-200 p-3 text-sm">
                  <span className="font-semibold">{r.problema}</span> — {r.que_hacer}
                  <span className="ml-1 text-xs text-slate-500">(costo {r.costo})</span>
                </li>
              ))}
            </ul>
          </Seccion>
        )}

        <Seccion titulo="Respuestas del ciudadano">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {Object.entries(caso.respuestas || {}).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2 border-b border-stone-100 py-1">
                <dt className="text-slate-600">{PREGUNTAS[k] || legible(k)}</dt>
                <dd className="font-medium">{legible(v)}</dd>
              </div>
            ))}
          </dl>
          {detalle.foto_adicional_sugerida && (
            <p className="text-xs text-slate-500 mt-2">Foto adicional sugerida: {detalle.foto_adicional_sugerida}</p>
          )}
        </Seccion>
      </div>

      <div className="mt-5 rounded-2xl bg-amber-50 ring-1 ring-amber-200 p-4 space-y-3">
        <Seccion titulo="Tu dictamen (decide el ingeniero)">
          <div className="flex flex-wrap gap-2">
            {NIVELES[caso.modo].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNivel(n)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold capitalize cursor-pointer ${
                  nivel === n ? ESTILOS_NIVEL[n] + " ring-1 ring-slate-900" : "border-stone-300 bg-white text-slate-700 hover:border-stone-500"
                }`}
              >
                {n}
                {n === caso.nivel && " (IA)"}
              </button>
            ))}
          </div>
        </Seccion>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="nota">
            Nota técnica (opcional)
          </label>
          <textarea
            id="nota"
            rows={2}
            maxLength={1000}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Ej.: se programa inspección presencial; reforzar muro del 2.º piso..."
            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {caso.estado === "revisado"
              ? "Caso ya revisado: puedes corregir tu dictamen."
              : nivel === caso.nivel
                ? "Confirmas el nivel de la IA."
                : "Corriges el nivel de la IA."}
          </span>
          <button
            type="button"
            disabled={guardando}
            onClick={validar}
            className="rounded-full bg-[#0f1f3d] text-white px-6 py-2.5 text-sm font-semibold transition hover:bg-slate-700 disabled:bg-slate-300 cursor-pointer"
          >
            {guardando ? "Guardando..." : caso.estado === "revisado" ? "Actualizar revisión" : "Validar caso"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Cifras grandes como las de la landing: lo que el ingeniero debe atender de un vistazo
function Resumen({ reportes }) {
  const pendientes = reportes.filter((r) => r.estado === "pendiente");
  const cifras = [
    [pendientes.length, "casos pendientes", "bg-[#0f1f3d] text-white", "text-slate-300"],
    [pendientes.filter((r) => ["severo", "alta"].includes(r.nivel)).length, "pendientes en rojo (IA)", "bg-red-50 ring-1 ring-red-200 text-red-700", "text-red-900"],
    [pendientes.filter((r) => r.detalle?.alerta).length, "con alerta de gas o cables", "bg-amber-50 ring-1 ring-amber-200 text-amber-700", "text-amber-900"],
    [reportes.filter((r) => r.estado === "revisado").length, "revisados", "bg-emerald-50 ring-1 ring-emerald-200 text-emerald-700", "text-emerald-900"],
  ];
  return (
    <div className="mx-4 mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
      {cifras.map(([valor, texto, tarjeta, subtitulo]) => (
        <div key={texto} className={`rounded-3xl p-5 shadow-sm ${tarjeta}`}>
          <p className="text-4xl font-black">{valor}</p>
          <p className={`mt-1 text-sm ${subtitulo}`}>{texto}</p>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL (EXPORT DEFAULT PARA main.jsx)
// ==========================================
export default function Panel() {
  const sesion = useSesion();
  const ingeniero = esIngeniero(sesion);
  const { reportes, cargando, error, reemplazar } = useReportes(ingeniero ? sesion.user.id : null);
  const [modo, setModo] = useState("todos");
  const [estado, setEstado] = useState("pendiente");
  // /panel?caso=105 abre ese caso (enlace desde el resultado del ciudadano)
  const [casoIdSeleccionado, setCasoIdSeleccionado] = useState(
    () => Number(new URLSearchParams(window.location.search).get("caso")) || null
  );
  const [recienRevisado, setRecienRevisado] = useState(null);

  const cola = useMemo(
    () =>
      reportes
        .filter((r) => r.estado === estado && (modo === "todos" || r.modo === modo))
        .sort((a, b) => b.prioridad - a.prioridad || new Date(b.creado_en) - new Date(a.creado_en)),
    [reportes, modo, estado]
  );
  const casoActivo = cola.find((r) => r.id === casoIdSeleccionado) || cola[0] || null;
  const { enLinea, pendientes, sincronizando, encolarAccion } = useOfflineIngeniero(ingeniero ? supabase : null);

  const alGuardar = (fila) => {
    reemplazar(fila);
    setRecienRevisado(fila.id);
  };

  if (!DEMO && sesion === undefined) {
    return <main className="min-h-dvh bg-stone-50" />;
  }
  if (!DEMO && !sesion) {
    return <VistaLoginIngeniero />;
  }
  if (!DEMO && !ingeniero) {
    // Una cuenta de ciudadano no entra al panel (RLS tampoco le dejaría ver casos ajenos)
    return (
      <main className="min-h-dvh bg-stone-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-sm space-y-3">
          <LogoSismo className="h-11 w-11" />
          <h1 className="text-xl font-bold text-slate-900">Esta cuenta no es de ingeniero</h1>
          <p className="text-sm text-slate-600">
            {sesion.user.email} es una cuenta de ciudadano. Tus reportes están en la app, en "Mis reportes".
          </p>
          <div className="flex gap-2">
            <a href="/" className="rounded-full bg-slate-900 text-white px-5 py-2 text-sm font-semibold hover:bg-slate-700">
              Ir a la app
            </a>
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold hover:border-slate-500 cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-stone-100 text-slate-900 flex flex-col">
      <header className="sticky top-3 z-50 mx-4 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-full
        bg-[#0f1f3d] px-4 py-2 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <LogoSismo className="h-8 w-8" />
          <span className="font-bold">SismoTriaje</span>
          <span className="hidden sm:inline text-sm text-amber-300">· Panel de ingeniero</span>
        </div>
        <div className="flex items-center gap-3">
          {!DEMO && <span className="hidden md:inline text-sm text-slate-300">{sesion.user.email}</span>}
          <a href="/" className="text-sm text-slate-300 hover:text-white">Ir a la app</a>
          <button
            type="button"
            onClick={() => {
              if (!DEMO) return supabase.auth.signOut();
              if (window.confirm("¿Borrar los casos que probaste y volver a los ejemplos iniciales?")) {
                reiniciarDemo();
                window.location.assign("/panel");
              }
            }}
            className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-amber-300 cursor-pointer"
          >
            {DEMO ? "Reiniciar demo" : "Cerrar sesión"}
          </button>
        </div>
      </header>

      {DEMO && (
        <p className="mx-4 mt-4 text-sm text-slate-600">
          Demostración: los casos se guardan solo en este navegador. Las ubicaciones son referenciales.
        </p>
      )}

      <Resumen reportes={reportes} />

      {recienRevisado && (
        <div role="status" className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 ring-1 ring-emerald-200 p-3.5 text-sm text-emerald-900">
          <span>Caso #{recienRevisado} revisado. El ciudadano ya puede ver tu dictamen.</span>
          {DEMO && recienRevisado > ULTIMO_EJEMPLO && (
            <a href="/?ver=reportes" className="font-semibold underline">Ver la respuesta como ciudadano</a>
          )}
        </div>
      )}

      {(!enLinea || pendientes.length > 0) && (
        <p className="mx-4 mt-4 rounded-2xl bg-amber-50 ring-1 ring-amber-200 p-3.5 text-sm text-amber-900">
          {!enLinea ? "Sin conexión: tus validaciones se guardan en este equipo. " : ""}
          {pendientes.length > 0 &&
            (sincronizando
              ? "Enviando validaciones pendientes..."
              : `${pendientes.length} validación(es) por enviar cuando vuelva la conexión.`)}
        </p>
      )}

      {error && <p className="mx-4 mt-4 rounded-2xl bg-red-50 ring-1 ring-red-200 p-3.5 text-sm text-red-800">{error}</p>}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
        <ListaColaPrioridad
          cola={cola}
          casoActivo={casoActivo}
          onSeleccionar={setCasoIdSeleccionado}
          filtros={{ modo, setModo, estado, setEstado }}
          cargando={cargando}
        />

        <section className="lg:col-span-7 space-y-4">
          <MapaIncidencias cola={cola} casoActivo={casoActivo} onSeleccionar={setCasoIdSeleccionado} />
          {casoActivo ? (
            <DetalleCaso key={casoActivo.id} caso={casoActivo} onGuardado={alGuardar} encolarAccion={encolarAccion} />
          ) : (
            <div className="rounded-3xl border border-stone-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
              Selecciona un caso de la cola.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
