import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useOfflineIngeniero } from "./offlineSync";
import { supabase } from "./supabaseClient";

const MODO_DEMO_LOCAL =
  import.meta.env.DEV &&
  (import.meta.env.VITE_MODO_DEMO === "true" || !supabase);

const REPORTES_DEMO = [
  {
    id: 102,
    modo: "despues",
    estado: "pendiente",
    nivel: "moderado",
    nivel_ingeniero: null,
    prioridad: 88,
    creado_en: new Date(Date.now() - 28 * 60000).toISOString(),
    tipo_estructura: "albanileria",
    lat: -12.068,
    lng: -77.048,
    que_vi: "Desprendimiento de tarrajeo en fachada y fisura diagonal en antepecho.",
    por_que: "Presencia de fisura inclinada en zona expuesta a vía peatonal.",
    confianza: 0.84,
    proveedor: "demo-local",
    fotos: [],
    detalle: {},
    respuestas: {
      personas: "no",
      inclinacion: "no",
      puertas: "no",
      gas: "no",
      pisos: 3,
    },
    normas: [],
    nota: "",
  },
];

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

const COLOR_MAPA = {
  severo: "#dc2626",
  alta: "#dc2626",
  moderado: "#d97706",
  media: "#d97706",
  leve: "#059669",
  baja: "#059669",
};

const PREGUNTAS = {
  personas: "¿Hay personas dentro?",
  inclinacion: "¿Muro, columna o techo inclinado o hundido?",
  puertas: "¿Puertas o ventanas se traban?",
  gas: "¿Huele a gas o hay cables caídos?",
  pisos: "Pisos",
  antiguedad: "Antigüedad (años)",
  construyo: "¿Quién construyó?",
  ampliaciones: "¿Ampliaciones sin ingeniero?",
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
  if (!fecha) return "";
  const min = Math.round((Date.now() - new Date(fecha).getTime()) / 60000);
  if (min < 1) return "Ahora";
  if (min < 60) return `Hace ${min} min`;
  if (min < 1440) return `Hace ${Math.round(min / 60)} h`;
  return `Hace ${Math.round(min / 1440)} d`;
}

function Etiqueta({ clase, children }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${clase}`}>
      {children}
    </span>
  );
}

function Selector({ opciones, valor, onCambiar }) {
  return (
    <div className="inline-flex rounded-lg bg-slate-100 p-1">
      {opciones.map(([id, texto]) => (
        <button
          key={id}
          type="button"
          onClick={() => onCambiar(id)}
          className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
            valor === id
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

function PantallaAuthIngeniero({ onAutenticado, enLinea }) {
  const [modoAuth, setModoAuth] = useState("login"); // "login" | "registro"
  const [correo, setCorreo] = useState(import.meta.env.VITE_DEMO_USUARIO || "");
  const [clave, setClave] = useState(import.meta.env.VITE_DEMO_CLAVE || "");
  const [nombre, setNombre] = useState("");
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const manejarSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return;

    if (!enLinea || !navigator.onLine) {
      setErrorMsg(
        "Necesitas conexión a internet para iniciar sesión o crear tu cuenta por primera vez."
      );
      return;
    }

    setCargando(true);
    setErrorMsg("");
    setMensaje("");

    try {
      if (modoAuth === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: correo.trim(),
          password: clave,
        });
        if (error) throw error;
        if (data?.user) onAutenticado(data.user);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: correo.trim(),
          password: clave,
          options: {
            data: {
              nombre: nombre.trim() || "Ingeniero",
              rol: "ingeniero",
            },
          },
        });
        if (error) throw error;

        if (data?.session && data?.user) {
          onAutenticado(data.user);
        } else {
          setMensaje(
            "Cuenta registrada. Revisa tu correo para confirmar el acceso o inicia sesión si ya está activa."
          );
          setModoAuth("login");
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || "No se pudo completar la operación.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Panel de Ingeniero · SismoTriaje</h1>
          <p className="text-xs text-slate-500">Acceso seguro · Supabase Auth</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <a href="/demo" className="text-slate-600 hover:underline">
            Ver landing
          </a>
          <a href="/" className="text-slate-600 hover:underline">
            Vista Ciudadano
          </a>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {!enLinea && (
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-4 font-medium">
              Estás sin conexión. Conéctate a internet para iniciar sesión o registrarte (si ya habías iniciado sesión antes en este navegador, no cierres sesión al desconectarte).
            </p>
          )}

          <div className="flex rounded-lg bg-slate-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setModoAuth("login");
                setErrorMsg("");
                setMensaje("");
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                modoAuth === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setModoAuth("registro");
                setErrorMsg("");
                setMensaje("");
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                modoAuth === "registro"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Registrarse
            </button>
          </div>

          <h2 className="text-base font-bold mb-1">
            {modoAuth === "login"
              ? "Ingresa con tu cuenta de ingeniero"
              : "Crear cuenta de ingeniero"}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            {modoAuth === "login"
              ? "Conéctate para revisar y validar incidencias en tiempo real."
              : "Registra tu correo y contraseña para acceder al panel en línea."}
          </p>

          <form onSubmit={manejarSubmit} className="space-y-3">
            {modoAuth === "registro" && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="nombre">
                  Nombre completo
                </label>
                <input
                  id="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej.: Ing. José Pérez"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="correo">
                Correo electrónico
              </label>
              <input
                id="correo"
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="ingeniero@ejemplo.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="clave">
                Contraseña
              </label>
              <input
                id="clave"
                type="password"
                required
                minLength={6}
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {errorMsg}
              </p>
            )}

            {mensaje && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                {mensaje}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando || !enLinea}
              className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-xs font-semibold hover:bg-slate-800 disabled:bg-slate-300 cursor-pointer"
            >
              {cargando
                ? "Procesando..."
                : modoAuth === "login"
                ? "Entrar al panel"
                : "Registrar cuenta"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function ListaColaPrioridad({
  cola,
  casoActivo,
  onSeleccionar,
  filtros,
  cargando,
  idsPendientes,
}) {
  return (
    <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-sm">Cola por prioridad ({cola.length})</h2>
        <span className="text-xs text-slate-500">Mayor urgencia primero</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <Selector
          opciones={[
            ["todos", "Todos"],
            ["despues", "DESPUÉS"],
            ["antes", "ANTES"],
          ]}
          valor={filtros.modo}
          onCambiar={filtros.setModo}
        />
        <Selector
          opciones={[
            ["pendiente", "Pendientes"],
            ["revisado", "Revisados"],
          ]}
          valor={filtros.estado}
          onCambiar={filtros.setEstado}
        />
      </div>

      {cola.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-10">
          {cargando ? "Cargando casos..." : "No hay casos en esta vista."}
        </div>
      ) : (
        <div className="space-y-2.5 overflow-y-auto lg:max-h-[calc(100dvh-14rem)]">
          {cola.map((rep) => {
            const seleccionado = casoActivo?.id === rep.id;
            const enColaLocal = idsPendientes.has(rep.id);
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => onSeleccionar(rep.id)}
                className={`w-full text-left rounded-lg border p-3 cursor-pointer ${
                  seleccionado
                    ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-mono font-semibold text-slate-600">
                      #{rep.id} · {rep.modo === "antes" ? "ANTES" : "DESPUÉS"}
                    </span>
                    {enColaLocal && (
                      <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.5 rounded-full">
                        En cola offline
                      </span>
                    )}
                  </div>
                  <Etiqueta clase={ESTILOS_NIVEL[rep.nivel_ingeniero || rep.nivel]}>
                    {etiquetaNivel(rep.modo, rep.nivel_ingeniero || rep.nivel)}
                  </Etiqueta>
                </div>
                <p className="text-sm text-slate-900 line-clamp-2">{rep.que_vi}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                  <span className="font-semibold text-slate-700">
                    Prioridad {rep.prioridad ?? 50}/100
                  </span>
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

function MapaIncidencias({ cola, casoActivo, onSeleccionar }) {
  const mapaRef = useRef(null);
  const mapa = useRef(null);
  const capa = useRef(null);
  const conUbicacion = useMemo(
    () => cola.filter((r) => r.lat != null && r.lng != null),
    [cola]
  );

  useEffect(() => {
    const m = L.map(mapaRef.current).setView([-12.06, -77.04], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(m);
    capa.current = L.layerGroup().addTo(m);
    mapa.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    if (!capa.current || !mapa.current) return;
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
        .bindTooltip(`#${rep.id} · Prioridad ${rep.prioridad ?? 50}`)
        .on("click", () => onSeleccionar(rep.id))
        .addTo(capa.current);
    });
    if (casoActivo?.lat != null && casoActivo?.lng != null) {
      mapa.current.setView([casoActivo.lat, casoActivo.lng], 15);
    }
  }, [conUbicacion, casoActivo, onSeleccionar]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-semibold text-sm">Mapa de incidencias</h2>
        <span className="text-xs text-slate-500">
          {conUbicacion.length} de {cola.length} con ubicación (aprox. 100 m)
        </span>
      </div>
      <div ref={mapaRef} className="w-full h-56 rounded-lg border border-slate-200 z-0" />
    </div>
  );
}

function Seccion({ titulo, children }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
        {titulo}
      </h4>
      {children}
    </div>
  );
}

function DetalleCaso({ caso, onGuardado, enLinea, encolarAccion }) {
  const [nivel, setNivel] = useState(caso.nivel_ingeniero || caso.nivel);
  const [nota, setNota] = useState(caso.nota || "");
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState("");

  const validar = async () => {
    setGuardando(true);
    setAviso("");
    const notaLimpia = nota.trim() || null;
    const payloadActualizacion = {
      estado: "revisado",
      nivel_ingeniero: nivel,
      nota: notaLimpia,
    };

    const sinRed = !enLinea || !navigator.onLine || MODO_DEMO_LOCAL || !supabase;

    if (sinRed) {
      encolarAccion({
        tipo: "VALIDAR_REPORTE",
        incidenciaId: caso.id,
        payload: payloadActualizacion,
      });
      setAviso(
        MODO_DEMO_LOCAL
          ? "Guardado en cola local (modo demo)."
          : "Sin conexión: guardado en cola y se sincronizará al volver el internet."
      );
      onGuardado({ ...caso, ...payloadActualizacion });
      setGuardando(false);
      return;
    }

    try {
      const { error } = await supabase
        .from("reportes")
        .update(payloadActualizacion)
        .eq("id", caso.id);

      if (error) throw error;

      setAviso("Validación guardada en Supabase.");
      onGuardado({ ...caso, ...payloadActualizacion });
    } catch (err) {
      console.error("Error guardando online, pasando a cola offline:", err);
      encolarAccion({
        tipo: "VALIDAR_REPORTE",
        incidenciaId: caso.id,
        payload: payloadActualizacion,
      });
      setAviso("Fallo de red: guardado en cola offline.");
      onGuardado({ ...caso, ...payloadActualizacion });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <span className="text-xs font-mono text-slate-500">
            #{caso.id} · {caso.modo === "antes" ? "ANTES del sismo" : "DESPUÉS del sismo"} ·{" "}
            {hace(caso.creado_en)}
          </span>
          <h3 className="font-bold text-base">
            {ESTRUCTURAS[caso.tipo_estructura] || caso.tipo_estructura}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Etiqueta clase={ESTILOS_NIVEL[caso.nivel]}>
            IA: {etiquetaNivel(caso.modo, caso.nivel)}
          </Etiqueta>
          <Etiqueta clase="bg-slate-900 text-white border-slate-900">
            Prioridad {caso.prioridad ?? 50}/100
          </Etiqueta>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {Array.isArray(caso.fotos) && caso.fotos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {caso.fotos.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={`Evidencia ${idx + 1}`}
                className="w-full h-32 object-cover rounded-lg border border-slate-200"
              />
            ))}
          </div>
        ) : (
          <div className="h-28 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
            Sin fotos adjuntas.
          </div>
        )}

        <Seccion titulo="Qué vio la IA">
          <p className="text-sm text-slate-800">{caso.que_vi}</p>
        </Seccion>

        <Seccion titulo="Por qué ese nivel">
          <p className="text-sm text-slate-800">{caso.por_que}</p>
          {caso.confianza != null && (
            <p className="text-xs text-slate-500 mt-1">
              Confianza {Math.round(caso.confianza * 100)} % · respondió{" "}
              {caso.proveedor || "sistema"}
            </p>
          )}
        </Seccion>

        <Seccion titulo="Respuestas del ciudadano">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {Object.entries(caso.respuestas || {}).map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between gap-2 border-b border-slate-100 py-0.5"
              >
                <dt className="text-slate-600">{PREGUNTAS[k] || legible(k)}</dt>
                <dd className="font-medium">{legible(v)}</dd>
              </div>
            ))}
          </dl>
        </Seccion>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200 space-y-3">
        <Seccion titulo="Tu dictamen (decide el ingeniero)">
          <div className="flex flex-wrap gap-2">
            {(NIVELES[caso.modo] || NIVELES.despues).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNivel(n)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  nivel === n
                    ? ESTILOS_NIVEL[n] + " ring-1 ring-slate-900"
                    : "border-slate-300 text-slate-700 hover:bg-slate-50"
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
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {aviso && (
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2 font-medium">
            {aviso}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {caso.estado === "revisado"
              ? "Caso marcado como revisado."
              : "Pendiente de validación."}
          </span>
          <button
            type="button"
            disabled={guardando}
            onClick={validar}
            className="rounded-lg bg-emerald-600 text-white px-4 py-2 text-xs font-semibold hover:bg-emerald-700 disabled:bg-slate-300 cursor-pointer"
          >
            {guardando
              ? "Guardando..."
              : !enLinea
              ? "Guardar en cola offline"
              : "Validar caso"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Panel() {
  const [usuario, setUsuario] = useState(null);
  const [verificandoSesion, setVerificandoSesion] = useState(
    !MODO_DEMO_LOCAL && !!supabase
  );
  const [reportes, setReportes] = useState(() =>
    MODO_DEMO_LOCAL ? REPORTES_DEMO : []
  );
  const [cargando, setCargando] = useState(!MODO_DEMO_LOCAL);
  const [modo, setModo] = useState("todos");
  const [estado, setEstado] = useState("pendiente");
  const [casoIdSeleccionado, setCasoIdSeleccionado] = useState(null);

  const {
    enLinea,
    pendientes,
    sincronizando,
    encolarAccion,
    sincronizarCola,
  } = useOfflineIngeniero(MODO_DEMO_LOCAL ? null : supabase, null);

  useEffect(() => {
    if (MODO_DEMO_LOCAL || !supabase) {
      setVerificandoSesion(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUsuario(data?.session?.user || null);
      setVerificandoSesion(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUsuario(session?.user || null);
        setVerificandoSesion(false);
      }
    );

    return () => listener?.subscription?.unsubscribe();
  }, []);

  const recargar = useCallback(async () => {
    if (MODO_DEMO_LOCAL || !supabase) {
      setReportes(REPORTES_DEMO);
      setCargando(false);
      return;
    }

    if (!usuario || !navigator.onLine) {
      setCargando(false);
      return;
    }

    setCargando(true);
    try {
      const { data, error } = await supabase
        .from("reportes")
        .select("*")
        .order("prioridad", { ascending: false });

      if (error) throw error;
      setReportes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error cargando reportes desde Supabase:", err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  useEffect(() => {
    if (enLinea && usuario && pendientes.length === 0) {
      recargar();
    }
  }, [enLinea, usuario, pendientes.length, recargar]);

  const reemplazar = useCallback((fila) => {
    setReportes((prev) => prev.map((r) => (r.id === fila.id ? fila : r)));
  }, []);

  const cerrarSesion = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUsuario(null);
    setReportes([]);
  };

  const idsPendientes = useMemo(
    () => new Set(pendientes.map((p) => p.incidenciaId)),
    [pendientes]
  );

  const cola = useMemo(
    () =>
      reportes
        .filter((r) => r.estado === estado && (modo === "todos" || r.modo === modo))
        .sort(
          (a, b) =>
            (b.prioridad ?? 0) - (a.prioridad ?? 0) ||
            new Date(b.creado_en || 0) - new Date(a.creado_en || 0)
        ),
    [reportes, modo, estado]
  );

  const casoActivo =
    cola.find((r) => r.id === casoIdSeleccionado) || cola[0] || null;

  if (verificandoSesion) {
    return (
      <main className="min-h-dvh bg-slate-100 text-slate-900 flex items-center justify-center p-4">
        <p className="text-sm text-slate-600">Verificando sesión...</p>
      </main>
    );
  }

  // Exige sesión activa siempre en modo real: si ya iniciaste sesión antes, funciona también offline
  if (!MODO_DEMO_LOCAL && supabase && !usuario) {
    return (
      <PantallaAuthIngeniero
        onAutenticado={(u) => setUsuario(u)}
        enLinea={enLinea}
      />
    );
  }

  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold">Panel de Ingeniero · SismoTriaje</h1>
          <p className="text-xs text-slate-500">
            {MODO_DEMO_LOCAL
              ? "Modo prueba frontend (sin backend)"
              : usuario
              ? `Conectado a Supabase (${usuario.email}) · Cola offline activa`
              : "Conectado a Supabase · Cola offline activa"}
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {!enLinea && (
            <span className="text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-1 rounded-full">
              Sin conexión · {pendientes.length} en cola
            </span>
          )}

          {enLinea && sincronizando && (
            <span className="text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300 px-2.5 py-1 rounded-full">
              Sincronizando ({pendientes.length})...
            </span>
          )}

          {enLinea && !sincronizando && pendientes.length > 0 && (
            <button
              type="button"
              onClick={sincronizarCola}
              className="text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-1 rounded-full hover:bg-amber-200 cursor-pointer"
            >
              Sincronizar {pendientes.length} pendientes
            </button>
          )}

          <button
            type="button"
            onClick={recargar}
            className="text-xs font-medium text-slate-700 border border-slate-300 px-2.5 py-1 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Actualizar
          </button>

          {!MODO_DEMO_LOCAL && usuario && (
            <button
              type="button"
              onClick={cerrarSesion}
              className="text-xs font-medium text-red-700 border border-red-200 bg-red-50 px-2.5 py-1 rounded-lg hover:bg-red-100 cursor-pointer"
            >
              Cerrar sesión
            </button>
          )}

          <a href="/" className="text-xs text-slate-600 hover:underline">
            Vista Ciudadano
          </a>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
        <ListaColaPrioridad
          cola={cola}
          casoActivo={casoActivo}
          onSeleccionar={setCasoIdSeleccionado}
          filtros={{ modo, setModo, estado, setEstado }}
          cargando={cargando}
          idsPendientes={idsPendientes}
        />

        <section className="lg:col-span-7 space-y-4">
          <MapaIncidencias
            cola={cola}
            casoActivo={casoActivo}
            onSeleccionar={setCasoIdSeleccionado}
          />
          {casoActivo ? (
            <DetalleCaso
              key={casoActivo.id}
              caso={casoActivo}
              onGuardado={reemplazar}
              enLinea={enLinea}
              encolarAccion={encolarAccion}
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-sm text-slate-500">
              Selecciona un caso de la cola.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}