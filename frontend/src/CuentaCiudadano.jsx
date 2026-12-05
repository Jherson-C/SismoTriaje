// Cuenta OPCIONAL del ciudadano: puede reportar sin ella; con ella guarda sus análisis
// y ve la revisión del ingeniero ("Mis reportes") desde cualquier celular.
// Uso en la app del ciudadano:
//   import CuentaCiudadano from './CuentaCiudadano.jsx'      -> botón para la cabecera
//   import { cabeceraSesion } from './supabase.js'           -> headers del fetch a /analizar
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { esIngeniero, supabase, useSesion } from "./supabase.js";

const ESTILOS_NIVEL = {
  severo: "bg-red-100 text-red-800", alta: "bg-red-100 text-red-800",
  moderado: "bg-amber-100 text-amber-800", media: "bg-amber-100 text-amber-800",
  leve: "bg-emerald-100 text-emerald-800", baja: "bg-emerald-100 text-emerald-800",
};

const etiquetaNivel = (modo, nivel) => (modo === "antes" ? `Vulnerabilidad ${nivel}` : `Daño ${nivel}`);

function FormularioCuenta() {
  const [modo, setModo] = useState("entrar");
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setCargando(true);
    setMensaje("");
    const datos = { email: email.trim(), password: clave };
    const { data, error } =
      modo === "entrar" ? await supabase.auth.signInWithPassword(datos) : await supabase.auth.signUp(datos);
    setCargando(false);
    if (error) {
      setMensaje(
        modo === "entrar"
          ? "Correo o contraseña incorrectos."
          : /registered|exists/i.test(error.message)
            ? "Ese correo ya tiene cuenta: entra con él."
            : "No se pudo crear la cuenta. Usa un correo válido y una contraseña de 6 caracteres o más."
      );
    } else if (modo === "crear" && !data.session) {
      setMensaje("Te enviamos un correo para confirmar tu cuenta. Ábrelo y luego entra aquí.");
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        La cuenta es <b>opcional</b>: puedes reportar sin ella. Con cuenta guardas tus análisis y ves cuando un
        ingeniero revisa tu caso. Solo pedimos un correo.
      </p>

      <div className="inline-flex rounded-lg bg-slate-100 p-1">
        {[["entrar", "Entrar"], ["crear", "Crear cuenta"]].map(([id, texto]) => (
          <button
            key={id}
            type="button"
            onClick={() => setModo(id)}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold cursor-pointer ${
              modo === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            {texto}
          </button>
        ))}
      </div>

      <form onSubmit={enviar} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="cc-correo">Correo</label>
          <input
            id="cc-correo"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="cc-clave">Contraseña</label>
          <input
            id="cc-clave"
            type="password"
            required
            minLength={6}
            autoComplete={modo === "entrar" ? "current-password" : "new-password"}
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base"
          />
        </div>
        {mensaje && <p className="text-sm text-slate-700 font-medium">{mensaje}</p>}
        <button
          type="submit"
          disabled={cargando}
          className="w-full rounded-lg bg-slate-900 text-white py-3 text-base font-semibold disabled:bg-slate-400 cursor-pointer"
        >
          {cargando ? "Un momento..." : modo === "entrar" ? "Entrar" : "Crear cuenta"}
        </button>
      </form>

      {/* En el APK no hay barra de direcciones: este es el camino al panel */}
      <a href="/panel" className="block text-center text-sm font-semibold text-slate-700 underline">
        ¿Eres ingeniero? Entra al panel de ingeniero
      </a>
    </div>
  );
}

function MisReportes({ usuarioId }) {
  const [reportes, setReportes] = useState(null); // null = cargando
  const [error, setError] = useState("");

  useEffect(() => {
    // RLS ya limita al ciudadano a sus casos; el filtro evita que un ingeniero vea aquí todos
    supabase
      .from("reportes")
      .select("id,creado_en,modo,nivel,que_vi,por_que,normas,detalle,estado,nivel_ingeniero,nota")
      .eq("usuario_id", usuarioId)
      .order("creado_en", { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (error) setError("No se pudieron cargar tus reportes.");
        else setReportes(data);
      });
  }, [usuarioId]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!reportes) return <p className="text-sm text-slate-500">Cargando tus reportes...</p>;
  if (reportes.length === 0) {
    return <p className="text-sm text-slate-500">Aún no tienes reportes. Los que envíes con tu cuenta aparecerán aquí.</p>;
  }

  return (
    <ul className="space-y-3">
      {reportes.map((r) => {
        const nivelFinal = r.nivel_ingeniero || r.nivel;
        return (
          <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                {new Date(r.creado_en).toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" })}
                {" · "}
                {r.modo === "antes" ? "ANTES" : "DESPUÉS"} · caso #{r.id}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ESTILOS_NIVEL[nivelFinal]}`}>
                {etiquetaNivel(r.modo, nivelFinal)}
              </span>
            </div>

            <p className="text-sm text-slate-800 mt-1.5">{r.que_vi}</p>

            {r.estado === "revisado" ? (
              <div className="mt-2 rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-sm text-emerald-900">
                <b>Revisado por un ingeniero.</b>{" "}
                {r.nivel_ingeniero && r.nivel_ingeniero !== r.nivel
                  ? `Corrigió el nivel de la IA (${r.nivel}) a ${r.nivel_ingeniero}.`
                  : "Confirmó el nivel de la IA."}
                {r.nota && <span className="block mt-1">Nota: {r.nota}</span>}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">Esperando revisión de un ingeniero.</p>
            )}

            <details className="mt-2 text-sm">
              <summary className="cursor-pointer text-slate-600">Ver el análisis completo</summary>
              <div className="mt-2 space-y-2 text-slate-700">
                <p>{r.por_que}</p>
                {r.detalle?.recomendaciones?.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1">
                    {r.detalle.recomendaciones.map((rec) => (
                      <li key={rec.problema}>
                        <b>{rec.problema}:</b> {rec.que_hacer} <span className="text-xs text-slate-500">(costo {rec.costo})</span>
                      </li>
                    ))}
                  </ul>
                )}
                {r.normas?.length > 0 && (
                  <p className="text-xs text-slate-500">Normas: {r.normas.map((n) => `${n.norma} (${n.tema})`).join(" · ")}</p>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

// compacto: solo el ícono, para cabeceras angostas del celular
export default function CuentaCiudadano({ compacto = false }) {
  const sesion = useSesion();
  const [abierto, setAbierto] = useState(false);

  if (!supabase || sesion === undefined) return null;

  const texto = sesion ? "Mis reportes" : "Iniciar sesión";
  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label={texto}
        title={texto}
        className={
          compacto
            ? "w-8 h-8 rounded-xl bg-white text-slate-800 flex items-center justify-center cursor-pointer"
            : "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 cursor-pointer"
        }
      >
        {compacto ? <UserRound className="w-4 h-4" /> : texto}
      </button>

      {abierto && (
        <div className="fixed inset-0 z-50 bg-slate-100 overflow-y-auto" role="dialog" aria-modal="true" aria-label="Mi cuenta">
          <div className="mx-auto max-w-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{sesion ? "Mis reportes" : "Mi cuenta"}</h2>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            {sesion ? (
              <>
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span className="truncate">{sesion.user.email}</span>
                  <button type="button" onClick={() => supabase.auth.signOut()} className="text-slate-800 underline cursor-pointer">
                    Cerrar sesión
                  </button>
                </div>
                {esIngeniero(sesion) && (
                  <a href="/panel" className="block rounded-lg bg-slate-900 text-white py-3 text-center text-base font-semibold">
                    Abrir panel de ingeniero
                  </a>
                )}
                <MisReportes usuarioId={sesion.user.id} />
              </>
            ) : (
              <FormularioCuenta />
            )}
          </div>
        </div>
      )}
    </>
  );
}
