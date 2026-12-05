import { useEffect, useMemo, useRef, useState } from "react";

// ==========================================
// DATOS DE PRUEBA Y CONFIGURACIÓN
// ==========================================
// Credenciales de la cuenta de prueba: vienen de frontend/.env, nunca escritas en el código
const DEMO_USER = {
  email: import.meta.env.VITE_DEMO_USUARIO || "",
  password: import.meta.env.VITE_DEMO_CLAVE || "",
  nombre: "Ing. Demo Supervisor",
};

const PESO_PRIORIDAD = {
  Crítica: 4,
  Critica: 4,
  Alta: 3,
  Media: 2,
  Baja: 1,
};

const ESTILOS_PRIORIDAD = {
  Crítica: "bg-red-100 text-red-800 border-red-300",
  Critica: "bg-red-100 text-red-800 border-red-300",
  Alta: "bg-orange-100 text-orange-800 border-orange-300",
  Media: "bg-amber-100 text-amber-800 border-amber-300",
  Baja: "bg-emerald-100 text-emerald-800 border-emerald-300",
};

const REPORTES_INICIALES = [
  {
    id: "INC-104",
    titulo: "Fisura estructural en muro perimetral",
    prioridad: "Crítica",
    distrito: "Jesús María, Lima",
    lat: -12.0719,
    lng: -77.0501,
    hora: "Hace 12 min",
    validado: false,
    diagnosticoIA: "Posible falla cortante tras movimiento sísmico. Requiere inspección urgente.",
    fotoAntes:
      "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=800&q=60",
    fotoDespues: "",
    observacionDespues: "",
  },
  {
    id: "INC-102",
    titulo: "Desprendimiento de tarrajeo en fachada",
    prioridad: "Alta",
    distrito: "Breña, Lima",
    lat: -12.0585,
    lng: -77.0516,
    hora: "Hace 28 min",
    validado: false,
    diagnosticoIA: "Riesgo moderado de caída de escombros sobre vía peatonal.",
    fotoAntes:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=60",
    fotoDespues: "",
    observacionDespues: "",
  },
  {
    id: "INC-105",
    titulo: "Grieta superficial en vereda de acceso",
    prioridad: "Media",
    distrito: "Lince, Lima",
    lat: -12.0844,
    lng: -77.0365,
    hora: "Hace 45 min",
    validado: false,
    diagnosticoIA: "Asentamiento leve sin compromiso estructural inmediato.",
    fotoAntes:
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=60",
    fotoDespues: "",
    observacionDespues: "",
  },
  {
    id: "INC-101",
    titulo: "Fisura cosmética en cerco bajo",
    prioridad: "Baja",
    distrito: "San Miguel, Lima",
    lat: -12.0772,
    lng: -77.0835,
    hora: "Hace 1 h",
    validado: false,
    diagnosticoIA: "Daño superficial por dilatación térmica.",
    fotoAntes:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=60",
    fotoDespues: "",
    observacionDespues: "",
  },
];

// ==========================================
// BLOQUE A: LOGIN OBLIGATORIO Y USUARIO DEMO
// ==========================================
function useBloqueALogin() {
  const [usuario, setUsuario] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorLogin, setErrorLogin] = useState("");

  const manejarLogin = (e) => {
    e.preventDefault();
    if (DEMO_USER.email && email.trim() === DEMO_USER.email && password === DEMO_USER.password) {
      setErrorLogin("");
      setUsuario(DEMO_USER);
      return;
    }
    setErrorLogin("Credenciales inválidas. Usa el botón de Usuario Demo para ingresar.");
  };

  const entrarComoDemo = () => {
    setEmail(DEMO_USER.email);
    setPassword(DEMO_USER.password);
    setErrorLogin("");
    setUsuario(DEMO_USER);
  };

  const cerrarSesion = () => setUsuario(null);

  return {
    usuario,
    email,
    setEmail,
    password,
    setPassword,
    errorLogin,
    manejarLogin,
    entrarComoDemo,
    cerrarSesion,
  };
}

function VistaLoginIngeniero({
  email,
  setEmail,
  password,
  setPassword,
  errorLogin,
  manejarLogin,
  entrarComoDemo,
}) {
  return (
    <main className="min-h-dvh bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-900">Panel de Ingeniero</h1>
          <a href="/" className="text-xs text-blue-600 hover:underline">
            Volver a Ciudadano
          </a>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          Acceso restringido. Inicia sesión para revisar la cola por prioridad, el mapa y validar casos.
        </p>

        <form onSubmit={manejarLogin} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Correo</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={DEMO_USER.email}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {errorLogin && <p className="text-xs text-red-600 font-medium">{errorLogin}</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-slate-900 text-white py-2 text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            Iniciar sesión
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={entrarComoDemo}
            className="w-full rounded-lg bg-blue-50 text-blue-700 border border-blue-200 py-2 text-sm font-semibold hover:bg-blue-100 cursor-pointer"
          >
            Entrar con Usuario Demo
          </button>
          <p className="text-[11px] text-slate-500 mt-2 text-center">
            Demo: <span className="font-mono">{DEMO_USER.email}</span> /{" "}
            <span className="font-mono">{DEMO_USER.password}</span>
          </p>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// BLOQUE B: COLA POR PRIORIDAD
// ==========================================
function useColaPrioridad(reportes, casoIdSeleccionado, setCasoIdSeleccionado) {
  const colaPrioridad = useMemo(() => {
    return [...reportes]
      .filter((r) => !r.validado)
      .sort((a, b) => {
        const diff = (PESO_PRIORIDAD[b.prioridad] || 0) - (PESO_PRIORIDAD[a.prioridad] || 0);
        if (diff !== 0) return diff;
        return a.id.localeCompare(b.id);
      });
  }, [reportes]);

  const casoActivo = useMemo(() => {
    return (
      colaPrioridad.find((r) => r.id === casoIdSeleccionado) ||
      colaPrioridad[0] ||
      null
    );
  }, [colaPrioridad, casoIdSeleccionado]);

  return {
    colaPrioridad,
    casoActivo,
    seleccionarCaso: (id) => setCasoIdSeleccionado(id),
  };
}

function ListaColaPrioridad({ colaPrioridad, casoActivo, onSeleccionar }) {
  return (
    <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-sm">Cola por prioridad ({colaPrioridad.length})</h2>
        <span className="text-xs text-slate-500">Mayor urgencia primero</span>
      </div>

      {colaPrioridad.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-10">
          No hay incidencias pendientes por validar.
        </div>
      ) : (
        <div className="space-y-2.5 overflow-y-auto">
          {colaPrioridad.map((rep) => {
            const seleccionado = casoActivo?.id === rep.id;
            return (
              <button
                key={rep.id}
                type="button"
                onClick={() => onSeleccionar(rep.id)}
                className={`w-full text-left rounded-lg border p-3 transition cursor-pointer ${
                  seleccionado
                    ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-mono font-semibold text-slate-600">{rep.id}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                      ESTILOS_PRIORIDAD[rep.prioridad] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {rep.prioridad}
                  </span>
                </div>
                <p className="font-medium text-sm text-slate-900">{rep.titulo}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                  <span>{rep.distrito}</span>
                  <span>{rep.hora}</span>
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
// BLOQUE C: MAPA, PESTAÑAS ANTES/DESPUÉS Y VALIDAR
// ==========================================
function PanelMapaYValidacion({
  usuario,
  colaPrioridad,
  casoActivo,
  onSeleccionarCaso,
  onActualizarCampo,
  onValidarCaso,
}) {
  const [tabActiva, setTabActiva] = useState("antes");
  const mapaRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!usuario || !mapaRef.current || !window.L || leafletMapRef.current) return;

    const L = window.L;
    const centro = casoActivo ? [casoActivo.lat, casoActivo.lng] : [-12.0719, -77.0501];
    const map = L.map(mapaRef.current).setView(centro, 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, [usuario]);

  useEffect(() => {
    if (!usuario || !window.L || !leafletMapRef.current || !markersLayerRef.current) return;

    const L = window.L;
    markersLayerRef.current.clearLayers();

    colaPrioridad.forEach((rep) => {
      const marker = L.circleMarker([rep.lat, rep.lng], {
        radius: casoActivo?.id === rep.id ? 10 : 7,
        weight: 2,
        color: casoActivo?.id === rep.id ? "#0f172a" : "#ffffff",
        fillColor:
          rep.prioridad === "Crítica" || rep.prioridad === "Critica"
            ? "#dc2626"
            : rep.prioridad === "Alta"
            ? "#ea580c"
            : rep.prioridad === "Media"
            ? "#d97706"
            : "#059669",
        fillOpacity: 0.9,
      });

      marker.bindPopup(`<strong>${rep.id}</strong><br/>${rep.titulo}<br/>Prioridad: ${rep.prioridad}`);
      marker.on("click", () => onSeleccionarCaso(rep.id));
      marker.addTo(markersLayerRef.current);
    });

    if (casoActivo) {
      leafletMapRef.current.flyTo([casoActivo.lat, casoActivo.lng], 15, { duration: 0.6 });
    }
  }, [usuario, colaPrioridad, casoActivo, onSeleccionarCaso]);

  const manejarSubirFotoDespues = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    onActualizarCampo("fotoDespues", URL.createObjectURL(archivo));
  };

  const cargarFotoPruebaDespues = () => {
    onActualizarCampo(
      "fotoDespues",
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=60"
    );
    if (!casoActivo?.observacionDespues) {
      onActualizarCampo(
        "observacionDespues",
        "Área asegurada, fisura estabilizada y registro fotográfico verificado en campo."
      );
    }
  };

  return (
    <section className="lg:col-span-7 space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-sm">Mapa de incidencias</h2>
          {casoActivo && (
            <span className="text-xs font-mono text-slate-500">
              {casoActivo.lat.toFixed(4)}, {casoActivo.lng.toFixed(4)}
            </span>
          )}
        </div>

        <div
          ref={mapaRef}
          className="w-full h-56 rounded-lg bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-center p-4"
        >
          {!window.L && (
            <>
              <p className="text-sm font-medium text-slate-700">
                {casoActivo ? `${casoActivo.id} · ${casoActivo.distrito}` : "Sin caso activo"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Vista de coordenadas activa (carga Leaflet para mapa interactivo).
              </p>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        {!casoActivo ? (
          <p className="text-sm text-slate-500">Selecciona o valida un caso para continuar.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-mono text-slate-500">{casoActivo.id}</span>
                <h3 className="font-bold text-base">{casoActivo.titulo}</h3>
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setTabActiva("antes")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    tabActiva === "antes"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ANTES
                </button>
                <button
                  type="button"
                  onClick={() => setTabActiva("despues")}
                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    tabActiva === "despues"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  DESPUÉS
                </button>
              </div>
            </div>

            {tabActiva === "antes" ? (
              <div className="mt-4 space-y-3">
                {casoActivo.fotoAntes && (
                  <img
                    src={casoActivo.fotoAntes}
                    alt="Evidencia inicial ANTES"
                    className="w-full h-52 object-cover rounded-lg border border-slate-200"
                  />
                )}
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
                  <span className="font-semibold block mb-1">Diagnóstico preliminar IA:</span>
                  {casoActivo.diagnosticoIA}
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 cursor-pointer">
                    Subir foto DESPUÉS
                    <input
                      type="file"
                      accept="image/*"
                      onChange={manejarSubirFotoDespues}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={cargarFotoPruebaDespues}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
                  >
                    Cargar foto de prueba
                  </button>
                </div>

                {casoActivo.fotoDespues ? (
                  <img
                    src={casoActivo.fotoDespues}
                    alt="Evidencia de atención DESPUÉS"
                    className="w-full h-52 object-cover rounded-lg border border-slate-200"
                  />
                ) : (
                  <div className="h-40 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
                    Aún no se ha cargado evidencia fotográfica del DESPUÉS.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Observaciones técnicas
                  </label>
                  <textarea
                    rows={2}
                    value={casoActivo.observacionDespues}
                    onChange={(e) => onActualizarCampo("observacionDespues", e.target.value)}
                    placeholder="Describe la acción realizada en campo..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {casoActivo.fotoDespues
                  ? "Evidencia DESPUÉS lista para validar."
                  : "Agrega una foto en DESPUÉS para habilitar la validación."}
              </span>

              <button
                type="button"
                disabled={!casoActivo.fotoDespues}
                onClick={() => {
                  onValidarCaso();
                  setTabActiva("antes");
                }}
                className="rounded-lg bg-emerald-600 text-white px-4 py-2 text-xs font-semibold hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed cursor-pointer"
              >
                Validar caso
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL (EXPORT DEFAULT PARA main.jsx)
// ==========================================
export default function Panel() {
  const login = useBloqueALogin();
  const [reportes, setReportes] = useState(REPORTES_INICIALES);
  const [casoIdSeleccionado, setCasoIdSeleccionado] = useState("INC-104");

  const { colaPrioridad, casoActivo, seleccionarCaso } = useColaPrioridad(
    reportes,
    casoIdSeleccionado,
    setCasoIdSeleccionado
  );

  const actualizarCampoCaso = (campo, valor) => {
    if (!casoActivo) return;
    setReportes((prev) =>
      prev.map((r) => (r.id === casoActivo.id ? { ...r, [campo]: valor } : r))
    );
  };

  const validarCaso = () => {
    if (!casoActivo || !casoActivo.fotoDespues) return;
    const idActual = casoActivo.id;
    const restantes = colaPrioridad.filter((r) => r.id !== idActual);

    setReportes((prev) =>
      prev.map((r) =>
        r.id === idActual
          ? {
              ...r,
              validado: true,
              validadoPor: login.usuario.email,
              validadoEn: new Date().toISOString(),
            }
          : r
      )
    );
    setCasoIdSeleccionado(restantes[0]?.id || "");
  };

  if (!login.usuario) {
    return <VistaLoginIngeniero {...login} />;
  }

  return (
    <main className="min-h-dvh bg-slate-100 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold">Panel de Ingeniero · Sismotriaje</h1>
          <p className="text-xs text-slate-500">
            Sesión activa: {login.usuario.nombre} ({login.usuario.email})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a href="/" className="text-xs text-slate-600 hover:underline">
            Vista Ciudadano
          </a>
          <button
            type="button"
            onClick={login.cerrarSesion}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
        <ListaColaPrioridad
          colaPrioridad={colaPrioridad}
          casoActivo={casoActivo}
          onSeleccionar={seleccionarCaso}
        />

        <PanelMapaYValidacion
          usuario={login.usuario}
          colaPrioridad={colaPrioridad}
          casoActivo={casoActivo}
          onSeleccionarCaso={seleccionarCaso}
          onActualizarCampo={actualizarCampoCaso}
          onValidarCaso={validarCaso}
        />
      </div>
    </main>
  );
}