/**
 * ============================================================================
 * PROYECTO: SismoTriaje · App Ciudadano (ConstruThon 2026 · Equipo CT-097)
 * ============================================================================
 * ARQUITECTURA MODULAR (Organizada lógicamente por carpetas dentro de App.jsx
 * para compatibilidad de compilación en un solo archivo):
 *
 *  ├── src/data/
 *  │    ├── seismicZones.js        -> Microzonificación CISMID / RNE E.030 y Puntos Seguros
 *  │    ├── technicalSamples.js    -> Muestras técnicas SVG y anotaciones Explainable AI
 *  │    └── initialReports.js      -> Expedientes de demostración inicial
 *  ├── src/services/
 *  │    ├── geminiVisionService.js -> Análisis multimodal real con Gemini 3 Flash
 *  │    ├── structuralEngine.js    -> Motor de cálculo RNE E.070 / E.060 / E.030 / ATC-20
 *  │    └── reportExporter.js      -> Generación y descarga de ficha técnica .txt
 *  ├── src/hooks/
 *  │    ├── useRescueWhistle.js    -> Generador acústico 3.15 kHz (Web Audio API)
 *  │    └── useSeismicSensor.js    -> Acelerómetro (DeviceMotion) + Notificaciones Lockscreen
 *  ├── src/components/shared/
 *  │    ├── ExplainablePhotoViewer -> Visor fotográfico con bounding boxes normativos
 *  │    ├── SafeEvacuationMapCard  -> Mapa táctico de evacuación INDECI / Tsunami
 *  │    ├── ReviewTimeline         -> Línea de tiempo de revisión del Ingeniero CIP
 *  │    ├── DeterministicQRCode    -> Código QR vectorial para ficha de inspección
 *  │    ├── TactileToggleRow       -> Interruptor SÍ/NO de accesibilidad táctil
 *  │    └── GuidedSlotCard         -> Tarjeta de captura fotográfica guiada (ANTES)
 *  ├── src/components/modals/
 *  │    ├── PanicModeOverlay       -> Pantalla de supervivencia DURANTE el sismo
 *  │    ├── LocationConsentModal   -> Solicitud explícita de permiso GPS
 *  │    ├── TechnicalQRModal       -> Vista previa de Ficha Oficial QR / PDF
 *  │    └── QuickSafetyModal       -> Aviso familiar rápido ("Estoy a salvo")
 *  └── src/App.jsx                 -> Componente raíz y navegación móvil
 * ============================================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Camera,
  Flame,
  PhoneCall,
  ArrowLeft,
  CheckCircle2,
  Building2,
  ClipboardList,
  Sparkles,
  FileText,
  Home,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  MapPin,
  CheckSquare,
  Square,
  Bell,
  Wifi,
  WifiOff,
  Send,
  Activity,
  Navigation,
  QrCode,
  Download,
  Share2,
  HeartHandshake,
  Printer,
  X,
  MessageCircle,
  Lock,
  UserCheck,
  BrainCircuit,
  FileCheck2,
  Loader2,
  FastForward,
  ScanSearch,
  Compass,
  ExternalLink,
  Volume2,
  VolumeX,
  Radio,
  Sun,
  Siren,
  Waves,
  Play
} from 'lucide-react';
import { API_URL } from './comun.jsx';
import { cabeceraSesion, supabase } from './supabase.js';
import LogoSismo from './LogoSismo.jsx';
import { Capacitor, registerPlugin } from '@capacitor/core';
import CuentaCiudadano from './CuentaCiudadano.jsx';

/* ============================================================================
 * 📁 CARPETA: src/data/seismicZones.js
 * Propósito: Base de datos de perfiles de suelo según el Reglamento Nacional
 * de Edificaciones del Perú (RNE E.030 Tabla N° 3) y puntos seguros INDECI.
 * ============================================================================ */

const SOIL_ZONES = [
  {
    id: 'brena_s1',
    district: 'Breña / Cercado de Lima',
    soilType: 'S1 · Roca o Suelo Muy Rígido (Conglomerado de Lima)',
    factorS: 'S = 1.00',
    riskPoints: 4,
    isCoastalTsunami: false,
    coords: { lat: -12.0594, lng: -77.0518 },
    hazardTag: 'Aceleración base estándar',
    note: 'RNE E.030 (Tabla N° 3): Suelo rígido con baja amplificación dinámica.',
    safePoints: [
      {
        id: 'sp-brena-1',
        name: 'Parque Pedro Ruiz Gallo (Zona Segura INDECI)',
        category: 'Parque Amplio · Campo Abierto',
        distance: '240 m',
        walkTime: '3 min a pie',
        elevation: '124 m.s.n.m.',
        rx: 265,
        ry: 52,
        coords: { lat: -12.0578, lng: -77.0499 }
      },
      {
        id: 'sp-brena-2',
        name: 'Losa Deportiva Municipal Jr. Varela',
        category: 'Punto de Reunión Vecinal',
        distance: '380 m',
        walkTime: '5 min a pie',
        elevation: '122 m.s.n.m.',
        rx: 92,
        ry: 138,
        coords: { lat: -12.0621, lng: -77.0542 }
      }
    ]
  },
  {
    id: 'ves_s3',
    district: 'Villa El Salvador',
    soilType: 'S3 · Suelo Blando / Arena Eólica Suelta',
    factorS: 'S = 1.15',
    riskPoints: 12,
    isCoastalTsunami: false,
    coords: { lat: -12.2133, lng: -76.9371 },
    hazardTag: 'Amplificación sísmica moderada-alta',
    note: 'RNE E.030 (Tabla N° 3): Depósitos de arena suelta con riesgo de asentamiento diferencial.',
    safePoints: [
      {
        id: 'sp-ves-1',
        name: 'Alameda Central Sector 2 · Grupo 14',
        category: 'Zona Segura INDECI · Sin cables aéreos',
        distance: '190 m',
        walkTime: '2 min a pie',
        elevation: '165 m.s.n.m.',
        rx: 272,
        ry: 64,
        coords: { lat: -12.2124, lng: -76.9355 }
      },
      {
        id: 'sp-ves-2',
        name: 'Complejo Deportivo Iván Elías Moreno',
        category: 'Albergue Temporal / Triaje Médico',
        distance: '520 m',
        walkTime: '7 min a pie',
        elevation: '168 m.s.n.m.',
        rx: 88,
        ry: 48,
        coords: { lat: -12.2095, lng: -76.9402 }
      }
    ]
  },
  {
    id: 'lapunta_tsunami',
    district: 'La Punta / Callao',
    soilType: 'S4 · Suelo Excepcional + Franja Costera Tsunami',
    factorS: 'S = 1.30',
    riskPoints: 18,
    isCoastalTsunami: true,
    coords: { lat: -12.0715, lng: -77.1636 },
    hazardTag: 'Zona inundable por tsunami (<15 m.s.n.m.)',
    note: 'RNE E.030 / DHN: Zona de licuación potencial y evacuación vertical/horizontal por tsunami.',
    safePoints: [
      {
        id: 'sp-lp-1',
        name: 'Edificio Refugio Vertical Torre La Punta (Piso > 4)',
        category: 'Evacuación Vertical Tsunami · DHN',
        distance: '210 m',
        walkTime: '3 min a pie',
        elevation: '+18 m sobre nivel del mar',
        rx: 268,
        ry: 50,
        coords: { lat: -12.0708, lng: -77.1618 }
      },
      {
        id: 'sp-lp-2',
        name: 'Coliseo Fortunato Marotta · Punto Alto',
        category: 'Zona de Concentración DHN / INDECI',
        distance: '430 m',
        walkTime: '6 min a pie',
        elevation: '+16 m sobre nivel del mar',
        rx: 284,
        ry: 132,
        coords: { lat: -12.0692, lng: -77.1601 }
      }
    ]
  },
  {
    id: 'sjl_ladera',
    district: 'San Juan de Lurigancho (Ladera)',
    soilType: 'S3/S4 · Ladera con Pendiente y Pircas',
    factorS: 'S = 1.20',
    riskPoints: 15,
    isCoastalTsunami: false,
    coords: { lat: -11.9818, lng: -77.0016 },
    hazardTag: 'Inestabilidad de taludes y caída de rocas',
    note: 'RNE E.030 / E.050: Amplificación topográfica en ladera y riesgo de deslizamiento de pircas.',
    safePoints: [
      {
        id: 'sp-sjl-1',
        name: 'Losa Deportiva Plana Bayóvar Sector 3',
        category: 'Zona Libre de Caída de Rocas (INDECI)',
        distance: '260 m',
        walkTime: '4 min (descenso)',
        elevation: '245 m.s.n.m.',
        rx: 256,
        ry: 135,
        coords: { lat: -11.9839, lng: -77.0024 }
      },
      {
        id: 'sp-sjl-2',
        name: 'Parque Zonal Wiracocha (Acceso Sur)',
        category: 'Punto de Reunión Masivo',
        distance: '610 m',
        walkTime: '8 min a pie',
        elevation: '238 m.s.n.m.',
        rx: 95,
        ry: 56,
        coords: { lat: -11.9862, lng: -77.0051 }
      }
    ]
  }
];

// Sin ubicación: no se muestra ningún distrito ni coordenada inventada (antes salía "Breña" a todos)
const SIN_UBICACION = {
  zoneId: null,
  district: 'Ubicación sin compartir',
  soilType: 'S2 · Suelo Intermedio Estándar (Asumido)',
  factorS: 'S = 1.05',
  riskPoints: 6,
  isCoastalTsunami: false,
  coords: null,
  gpsReal: false,
  note: 'RNE E.030 (Art. 14): Al no contar con ubicación, se asume perfil de suelo intermedio S2 por seguridad.'
};

// Zona de ejemplo más cercana (a menos de ~3 km) o null: las zonas cargadas son solo unos distritos de Lima
function zonaCercana(lat, lng) {
  let mejor = null;
  let dMejor = 0.03; // grados, ~3 km
  for (const z of SOIL_ZONES) {
    const d = Math.hypot(z.coords.lat - lat, z.coords.lng - lng);
    if (d < dMejor) {
      mejor = z;
      dMejor = d;
    }
  }
  return mejor;
}

/* ============================================================================
 * 📁 CARPETA: src/data/technicalSamples.js
 * Propósito: Ilustraciones técnicas en SVG embebido para pruebas sin cámara y
 * coordenadas normalizadas de detección visual (Explainable AI).
 * ============================================================================ */

const TECHNICAL_SVGS = {
  post_diagonal_x:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
        <rect width="400" height="260" fill="#e2e8f0"/>
        <rect x="25" y="20" width="35" height="220" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
        <rect x="340" y="20" width="35" height="220" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
        <rect x="25" y="20" width="350" height="28" fill="#64748b" stroke="#334155" stroke-width="2"/>
        <rect x="60" y="48" width="280" height="192" fill="#cbd5e1"/>
        <path d="M68 58 L135 110 L195 148 L268 195 L332 232" fill="none" stroke="#991b1b" stroke-width="6" stroke-linecap="round"/>
        <path d="M332 58 L260 112 L198 148 L128 196 L68 232" fill="none" stroke="#991b1b" stroke-width="6" stroke-linecap="round"/>
        <polygon points="182,135 215,142 204,168 175,158" fill="#450a0a"/>
        <rect x="14" y="12" width="192" height="24" rx="4" fill="#7f1d1d"/>
        <text x="22" y="28" fill="#ffffff" font-family="monospace" font-size="11" font-weight="bold">MUESTRA: GRIETA DIAGONAL X</text>
      </svg>
    `),
  post_short_column:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
        <rect width="400" height="260" fill="#f1f5f9"/>
        <rect x="165" y="15" width="70" height="230" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
        <rect x="20" y="95" width="145" height="150" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
        <rect x="235" y="95" width="145" height="150" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
        <rect x="20" y="25" width="145" height="70" fill="#bae6fd" opacity="0.65" stroke="#0284c7" stroke-width="2"/>
        <rect x="235" y="25" width="145" height="70" fill="#bae6fd" opacity="0.65" stroke="#0284c7" stroke-width="2"/>
        <path d="M165 38 L235 84 M235 38 L165 84" stroke="#b91c1c" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="14" y="12" width="188" height="24" rx="4" fill="#9a3412"/>
        <text x="22" y="28" fill="#ffffff" font-family="monospace" font-size="11" font-weight="bold">MUESTRA: COLUMNA CORTA</text>
      </svg>
    `),
  post_hairline:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
        <rect width="400" height="260" fill="#f8fafc"/>
        <rect x="30" y="20" width="340" height="220" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
        <path d="M120 35 L123 95 L119 155 L122 215" fill="none" stroke="#475569" stroke-width="1.5"/>
        <rect x="14" y="12" width="194" height="24" rx="4" fill="#166534"/>
        <text x="22" y="28" fill="#ffffff" font-family="monospace" font-size="11" font-weight="bold">MUESTRA: FISURA TARRAJEO</text>
      </svg>
    `),
  pre_facade:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
        <rect width="400" height="240" fill="#e0f2fe"/>
        <rect x="0" y="205" width="400" height="35" fill="#94a3b8"/>
        <rect x="85" y="130" width="230" height="75" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <rect x="70" y="65" width="260" height="65" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
        <rect x="85" y="30" width="140" height="35" fill="#fca5a5" stroke="#b91c1c" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="95" y="52" fill="#7f1d1d" font-family="sans-serif" font-size="10" font-weight="bold">3er Piso sin columna</text>
        <rect x="14" y="10" width="165" height="22" rx="4" fill="#0f172a"/>
        <text x="22" y="25" fill="#ffffff" font-family="monospace" font-size="10" font-weight="bold">1. FACHADA FRONTAL</text>
      </svg>
    `),
  pre_wall:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
        <rect width="400" height="240" fill="#f1f5f9"/>
        <rect x="45" y="35" width="310" height="175" fill="#fed7aa" stroke="#c2410c" stroke-width="2"/>
        <g fill="#fb923c" stroke="#9a3412" stroke-width="1">
          <rect x="65" y="55" width="55" height="26" rx="2"/>
          <rect x="130" y="55" width="55" height="26" rx="2"/>
          <rect x="195" y="55" width="55" height="26" rx="2"/>
          <rect x="260" y="55" width="55" height="26" rx="2"/>
        </g>
        <text x="65" y="152" fill="#7c2d12" font-family="sans-serif" font-size="12" font-weight="bold">Ladrillo Pandereta en muro portante</text>
        <rect x="14" y="10" width="180" height="22" rx="4" fill="#0f172a"/>
        <text x="22" y="25" fill="#ffffff" font-family="monospace" font-size="10" font-weight="bold">2. MUROS Y COLUMNAS</text>
      </svg>
    `),
  pre_roof:
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
        <rect width="400" height="240" fill="#e2e8f0"/>
        <rect x="30" y="30" width="340" height="180" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <ellipse cx="210" cy="125" rx="52" ry="26" fill="#92400e" opacity="0.35"/>
        <line x1="175" y1="125" x2="245" y2="125" stroke="#7f1d1d" stroke-width="3"/>
        <text x="155" y="162" fill="#7f1d1d" font-family="sans-serif" font-size="11" font-weight="bold">Humedad y acero expuesto</text>
        <rect x="14" y="10" width="185" height="22" rx="4" fill="#0f172a"/>
        <text x="22" y="25" fill="#ffffff" font-family="monospace" font-size="10" font-weight="bold">3. TECHO / LOSA ALIGERADA</text>
      </svg>
    `)
};

const EXPLAINABLE_AI_ANNOTATIONS = {
  diagonal_x: [
    {
      id: 'det-x1',
      x: 15,
      y: 21,
      w: 70,
      h: 67,
      severity: 'ROJO',
      label: 'Grieta Diagonal en X (Corte)',
      norm: 'RNE E.070 Art. 19 · Confianza 96.4%'
    },
    {
      id: 'det-x2',
      x: 42,
      y: 44,
      w: 16,
      h: 22,
      severity: 'ROJO',
      label: 'Nudo Triturado',
      norm: 'Pérdida rigidez lateral'
    }
  ],
  short_column: [
    {
      id: 'det-sc1',
      x: 38,
      y: 10,
      w: 24,
      h: 34,
      severity: 'ROJO',
      label: 'Falla Frágil Columna Corta',
      norm: 'RNE E.030 Art. 14 · Confianza 94.8%'
    },
    {
      id: 'det-sc2',
      x: 6,
      y: 36,
      w: 32,
      h: 52,
      severity: 'AMBAR',
      label: 'Alféizar Rígido Confinante',
      norm: 'Restricción lateral'
    }
  ],
  hairline: [
    {
      id: 'det-hl1',
      x: 26,
      y: 12,
      w: 12,
      h: 72,
      severity: 'VERDE',
      label: 'Fisura Capilar Tarrajeo (<0.5mm)',
      norm: 'Acabado superficial · Confianza 91.2%'
    }
  ],
  custom: [
    {
      id: 'det-cu1',
      x: 22,
      y: 18,
      w: 56,
      h: 62,
      severity: 'AMBAR',
      label: 'Discontinuidad Muro-Columna',
      norm: 'RNE E.070 · Confianza 88.5%'
    }
  ],
  pre_facade: [
    {
      id: 'det-pf1',
      x: 18,
      y: 10,
      w: 44,
      h: 26,
      severity: 'AMBAR',
      label: 'Parapeto / 3er Nivel sin Arriostre',
      norm: 'RNE E.070 Cap. 9 · Pre-detección'
    }
  ],
  pre_wall: [
    {
      id: 'det-pw1',
      x: 12,
      y: 14,
      w: 76,
      h: 64,
      severity: 'ROJO',
      label: 'Muro Portante Ladrillo Pandereta',
      norm: 'Prohibido Art. 5.3 RNE E.070'
    }
  ],
  pre_roof: [
    {
      id: 'det-pr1',
      x: 32,
      y: 38,
      w: 38,
      h: 32,
      severity: 'AMBAR',
      label: 'Humedad y Carbonatación en Vigueta',
      norm: 'Riesgo corrosión RNE E.060'
    }
  ]
};

/* ============================================================================
 * 📁 src/services/analisisService.js
 * Propósito: Envía fotos y respuestas al backend (POST /analizar). Allí corren
 * los dos agentes de IA, el catálogo fijo de normas y la fórmula de prioridad,
 * y el caso queda guardado para el panel del ingeniero. Ninguna clave de IA
 * vive en el navegador.
 * ============================================================================ */

// El backend solo acepta imágenes reales: todo (fotos y muestras SVG) se pasa a JPEG con un canvas
function aJpeg(dataUrl, ladoMax = 1600) {
  return new Promise((resolver, rechazar) => {
    const img = new Image();
    img.onload = () => {
      const ancho = img.naturalWidth || 800;
      const alto = img.naturalHeight || 600;
      const escala = Math.min(1, ladoMax / Math.max(ancho, alto));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(ancho * escala);
      lienzo.height = Math.round(alto * escala);
      const ctx = lienzo.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
      lienzo.toBlob((b) => (b ? resolver(b) : rechazar(new Error('No se pudo leer la foto'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => rechazar(new Error('No se pudo leer la foto'));
    img.src = dataUrl;
  });
}

async function analizarEnServidor({ modo, fotos, planos = [], respuestas, tipoEstructura, coords }) {
  const datos = new FormData();
  datos.append('modo', modo);
  for (const [i, foto] of fotos.entries()) datos.append('fotos', await aJpeg(foto), `foto-${i}.jpg`);
  for (const [i, plano] of planos.entries()) datos.append('planos', await aJpeg(plano, 2400), `plano-${i}.jpg`);
  datos.append('tipo_estructura', tipoEstructura);
  datos.append('respuestas', JSON.stringify(respuestas));
  if (coords) {
    datos.append('lat', String(coords.lat));
    datos.append('lng', String(coords.lng));
  }
  const url = `${API_URL}/analizar`;
  let r = await fetch(url, { method: 'POST', body: datos, headers: await cabeceraSesion() });
  // Sesión vencida: el reporte igual se envía, sin cuenta
  if (r.status === 401) r = await fetch(url, { method: 'POST', body: datos });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.detail || 'No se pudo analizar. Revisa tu conexión e intenta de nuevo.');
  return json;
}

// Nivel del backend -> semáforo de la app
const SEMAFORO = { severo: 'ROJO', moderado: 'AMBAR', leve: 'VERDE', alta: 'ROJO', media: 'AMBAR', baja: 'VERDE' };

// "Hay personas dentro (+20)" -> { label, pts }
const desglose = (motivos = []) =>
  motivos.map((m) => {
    const p = m.match(/^(.*) \((\+\d+)\)$/);
    return p ? { label: p[1], pts: p[2] } : { label: m, pts: '' };
  });

const citasNormas = (normas = []) => normas.map((n) => `${n.norma} · ${n.tema}: ${n.resumen || ''}`.trim());

// Acciones inmediatas fijas por semáforo (no las inventa la IA)
function accionesInmediatas(level, hayGas) {
  const acciones = [];
  if (hayGas) {
    acciones.push(
      'ALERTA DE GAS: No encienda fósforos, velas ni interruptores eléctricos. Cierre la llave general de gas solo si está al alcance y salga al exterior.'
    );
  }
  if (level === 'ROJO') {
    acciones.push('Evacúe a todos los ocupantes hacia una zona abierta alejada de fachadas, postes y cables.');
    acciones.push('Corte la llave general eléctrica (tablero) únicamente si puede hacerlo sin ingresar a zonas dañadas.');
    acciones.push('Su caso ya está en la cola del ingeniero, ordenado por prioridad.');
  } else if (level === 'AMBAR') {
    acciones.push('No pernocte en la vivienda. Aísle las habitaciones con grietas y evite acercarse a parapetos o ventanas.');
    acciones.push('Prepare su mochila de emergencia y tenga lista la ruta de evacuación ante réplicas.');
  } else {
    acciones.push('Verifique que no existan fugas de agua ni cortocircuitos antes de restablecer los servicios.');
    acciones.push('Despeje rutas de salida y vigile si las grietas crecen después de las réplicas.');
  }
  return acciones;
}

const TEXTOS_DESPUES = {
  ROJO: ['NO INGRESAR — RIESGO SEVERO', 'Evacúe de inmediato. El daño visible puede comprometer la estructura ante una réplica.'],
  AMBAR: ['ACCESO RESTRINGIDO — REVISIÓN URGENTE', 'No pernocte en la vivienda. Ingrese solo brevemente para retirar documentos o medicinas.'],
  VERDE: ['HABITABLE CON PRECAUCIÓN', 'No se observan daños estructurales graves. Mantenga precaución ante réplicas.'],
};

// Respuesta de /analizar (modo despues) -> la forma que usa la pantalla de resultado
function adaptarDespues(r) {
  const level = SEMAFORO[r.nivel] || 'AMBAR';
  const [headline, subtext] = TEXTOS_DESPUES[level];
  return {
    level,
    headline,
    subtext,
    priorityScore: r.prioridad,
    hasGasAlert: Boolean(r.alerta),
    breakdown: desglose(r.motivos),
    immediateActions: accionesInmediatas(level, r.alerta),
    citations: [`Qué vio la IA: ${r.que_vi}`, `Por qué: ${r.por_que}`, ...citasNormas(r.normas)],
    confidence: Math.round((r.confianza || 0) * 100),
    proveedor: r.proveedor,
    fotoSugerida: r.foto_adicional_sugerida,
  };
}

/* ============================================================================
 * 📁 CARPETA: src/services/reportExporter.js
 * Propósito: Genera y descarga un archivo técnico estructurado con los datos
 * del expediente para Defensa Civil, la Municipalidad o el Ingeniero CIP.
 * ============================================================================ */

function downloadReportTextFile(report, onSuccess) {
  if (!report) return;
  const coordsText = report.coords
    ? `${report.coords.lat}, ${report.coords.lng}`
    : 'No compartidas (Perfil S2 asumido)';

  const lines = [
    '====================================================================',
    'SISMOTRIAJE · FICHA TÉCNICA DE EVALUACIÓN ESTRUCTURAL (PERÚ)',
    'ConstruThon 2026 · Equipo CT-097 · Normativa RNE E.030 / E.070 / E.060',
    '====================================================================',
    `EXPEDIENTE N° : ${report.id}`,
    `MODALIDAD     : ${
      report.type === 'DESPUÉS'
        ? 'TRIAJE INMEDIATO POST-SISMO (AGENTE IA)'
        : 'EVALUACIÓN PREVENTIVA PRE-SISMO'
    }`,
    `FECHA / HORA  : ${report.date}`,
    `ESTADO ACTUAL : ${report.status}`,
    '--------------------------------------------------------------------',
    '1. UBICACIÓN Y MICROZONIFICACIÓN SÍSMICA (RNE E.030)',
    `   Distrito / Zona : ${report.district}`,
    `   Perfil de Suelo : ${report.soilType}`,
    `   Factor Suelo    : ${report.factorS}`,
    `   Coordenadas GPS : ${coordsText}`,
    '--------------------------------------------------------------------',
    '2. CLASIFICACIÓN Y PRIORIDAD',
    `   Semáforo        : ${report.semaphore}`,
    `   Índice Riesgo   : ${report.score} / 100`,
    `   Dictamen        : ${report.title}`,
    `   Detalle Técnico : ${report.summary}`,
    `   Normas Citadas  : ${(report.norms || []).join(', ')}`,
    '--------------------------------------------------------------------',
    '3. DESGLOSE DE PUNTAJE'
  ];

  (report.scoreBreakdown || []).forEach((b) => {
    lines.push(`   - ${b.label}: ${b.pts} pts`);
  });

  if (report.engineerReview) {
    lines.push('--------------------------------------------------------------------');
    lines.push('4. VALIDACIÓN Y FIRMA DE INGENIERO CIVIL');
    lines.push(`   Profesional     : ${report.engineerReview.engineerName}`);
    lines.push(`   Registro        : ${report.engineerReview.cipCode}`);
    lines.push(`   Fecha Firma     : ${report.engineerReview.signedAt}`);
    lines.push(`   Dictamen        : ${report.engineerReview.verdict}`);
    lines.push(`   Observaciones   : ${report.engineerReview.notes}`);
  }

  lines.push('====================================================================');
  lines.push('Documento generado por SismoTriaje App Ciudadano.');

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Reporte_${report.id}_SismoTriaje.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  if (onSuccess) onSuccess(`Reporte ${report.id} descargado en tu dispositivo`);
}

/* ============================================================================
 * 📁 CARPETA: src/hooks/useRescueWhistle.js
 * Propósito: Genera un silbato acústico de rescate a 3.15 kHz usando Web Audio
 * API para pedir auxilio bajo escombros sin depender de archivos externos.
 * ============================================================================ */

// Silbato como archivo WAV generado en el celular y reproducido con <audio> en bucle:
// - <audio> suena aunque el iPhone esté en modo silencio (Web Audio no).
// - Dos tonos cercanos (3.15 y 3.35 kHz) recortados = onda casi cuadrada, mucho más fuerte que un seno
//   en el parlante del celular. Patrón de auxilio: 3 pitidos largos y una pausa.
function wavSilbato() {
  const tasa = 22050;
  const tramos = [[0.6, 1], [0.2, 0], [0.6, 1], [0.2, 0], [0.6, 1], [0.8, 0]]; // [segundos, suena]
  const total = Math.round(tasa * tramos.reduce((a, [t]) => a + t, 0));
  const buf = new ArrayBuffer(44 + total * 2);
  const v = new DataView(buf);
  const txt = (o, t) => [...t].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
  txt(0, 'RIFF'); v.setUint32(4, 36 + total * 2, true); txt(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, tasa, true); v.setUint32(28, tasa * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  txt(36, 'data'); v.setUint32(40, total * 2, true);
  let n = 0;
  for (const [seg, suena] of tramos) {
    const muestras = Math.round(tasa * seg);
    for (let k = 0; k < muestras; k++, n++) {
      let x = 0;
      if (suena) {
        const t = n / tasa;
        x = Math.sin(2 * Math.PI * 3150 * t) + Math.sin(2 * Math.PI * 3350 * t);
        x = Math.max(-1, Math.min(1, x * 3)); // recorte: más volumen percibido
        const borde = Math.min(1, k / 200, (muestras - k) / 200); // sin chasquidos
        x *= borde;
      }
      v.setInt16(44 + n * 2, x * 32767, true);
    }
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

function useRescueWhistle(onNotify) {
  const [whistleActive, setWhistleActive] = useState(false);
  const audioRef = useRef(null);

  const stopWhistle = () => {
    if (audioRef.current) audioRef.current.pause();
    setWhistleActive(false);
  };

  const toggleWhistle = () => {
    if (whistleActive) {
      stopWhistle();
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio(wavSilbato());
      audioRef.current.loop = true;
    }
    audioRef.current.volume = 1;
    audioRef.current.currentTime = 0;
    audioRef.current
      .play()
      .then(() => setWhistleActive(true))
      .catch(() => onNotify && onNotify('Sube el volumen del teléfono y vuelve a tocar el silbato'));
  };

  useEffect(() => () => audioRef.current?.pause(), []);

  return { whistleActive, toggleWhistle, stopWhistle };
}

// Linterna real: en el APK la enciende el plugin nativo (android/.../LinternaPlugin.java);
// en Android Chrome, el flash de la cámara trasera. iPhone no permite encenderlo desde el
// navegador: ahí queda solo la pantalla en blanco y se avisa.
const LinternaNativa = registerPlugin('Linterna');

function useLinterna(onNotify) {
  const [encendida, setEncendida] = useState(false);
  const streamRef = useRef(null);

  const apagar = () => {
    if (Capacitor.isNativePlatform()) LinternaNativa.cambiar({ encendida: false }).catch(() => {});
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setEncendida(false);
  };

  const alternar = async () => {
    if (encendida) {
      apagar();
      return;
    }
    setEncendida(true); // la pantalla en blanco ayuda igual mientras se pide la cámara
    if (Capacitor.isNativePlatform()) {
      try {
        await LinternaNativa.cambiar({ encendida: true });
      } catch {
        onNotify('Este celular no tiene flash: se usa la pantalla como luz');
      }
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
      const pista = stream.getVideoTracks()[0];
      if (pista?.getCapabilities?.().torch) {
        await pista.applyConstraints({ advanced: [{ torch: true }] });
        streamRef.current = stream;
        return;
      }
      stream.getTracks().forEach((t) => t.stop());
      onNotify('Este celular no deja encender el flash desde la web: usa la pantalla o la linterna del sistema');
    } catch {
      onNotify('Sin acceso a la cámara: se usa la pantalla como luz');
    }
  };

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  return { linternaEncendida: encendida, alternarLinterna: alternar, apagarLinterna: apagar };
}

/* ============================================================================
 * 📁 CARPETA: src/hooks/useSeismicSensor.js
 * Propósito: Escucha el acelerómetro del celular (DeviceMotion API) para
 * detectar ondas sísmicas P/S (> 2.4 m/s²) y disparar notificaciones externas.
 * Un sismo es vibración SOSTENIDA: un golpe o mover el celular en la mano no basta.
 * shortcut: umbrales fijos probados a mano, sin calibrar con registros sísmicos reales.
 * ============================================================================ */

function useSeismicSensor({ district, panicModeActive, onSeismicDetected, onNotify }) {
  const [sensorActive, setSensorActive] = useState(false);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [accelMetrics, setAccelMetrics] = useState({
    x: 0.0,
    y: 0.0,
    z: 9.81,
    magnitude: 0.02,
    history: [2, 3, 2, 4, 2, 3, 2, 2, 3, 2, 4, 2, 3, 2, 2, 3, 2, 3]
  });

  const requestExternalNotifications = async () => {
    if (typeof Notification === 'undefined') {
      onNotify('Este navegador no soporta notificaciones externas');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      onNotify(
        perm === 'granted'
          ? 'Notificaciones externas activadas para alertas de sismo'
          : 'Permiso de notificaciones denegado'
      );
    } catch {
      onNotify('No se pudo solicitar permiso de notificaciones');
    }
  };

  const toggleSensor = async () => {
    if (sensorActive) {
      setSensorActive(false);
      onNotify('Sismógrafo local pausado');
      return;
    }

    if (notifPermission === 'default' && typeof Notification !== 'undefined') {
      Notification.requestPermission()
        .then((p) => setNotifPermission(p))
        .catch(() => {});
    }

    if (
      typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function'
    ) {
      try {
        const res = await DeviceMotionEvent.requestPermission();
        if (res !== 'granted') {
          onNotify('Permiso de acelerómetro denegado por el dispositivo');
          return;
        }
      } catch {
        onNotify('Error al solicitar acceso al acelerómetro');
        return;
      }
    }

    setSensorActive(true);
    onNotify('Sismógrafo activo · Coloca el celular sobre una superficie firme');
  };

  useEffect(() => {
    if (!sensorActive) return;

    const ventana = []; // [tiempo ms, magnitud] de los últimos 2 s
    let ultimaAlerta = 0;

    const handleMotion = (event) => {
      const acc = event.acceleration || event.accelerationIncludingGravity;
      if (!acc) return;
      const x = Number((acc.x || 0).toFixed(2));
      const y = Number((acc.y || 0).toFixed(2));
      const z = Number((acc.z || 0).toFixed(2));

      const rawMag = event.acceleration
        ? Math.sqrt(x * x + y * y + z * z)
        : Math.abs(Math.sqrt(x * x + y * y + z * z) - 9.81);

      const barHeight = Math.min(36, Math.max(2, Math.round(rawMag * 12)));
      setAccelMetrics((prev) => ({
        x,
        y,
        z,
        magnitude: Number(rawMag.toFixed(2)),
        history: [...prev.history.slice(1), barHeight]
      }));

      // Alerta solo si en 2 s seguidos el 70 % de las lecturas vibra (> 1.2 m/s²) y el pico pasa 2.4 m/s²
      const ahora = performance.now();
      ventana.push([ahora, rawMag]);
      while (ventana.length && ahora - ventana[0][0] > 2000) ventana.shift();
      const cubre2s = ahora - ventana[0][0] > 1800;
      const vibrando = ventana.filter(([, m]) => m > 1.2).length / ventana.length;
      const pico = Math.max(...ventana.map(([, m]) => m));
      if (cubre2s && vibrando >= 0.7 && pico > 2.4 && ahora - ultimaAlerta > 30000 && !panicModeActive) {
        ultimaAlerta = ahora;
        onSeismicDetected(`Vibración sostenida · pico ${pico.toFixed(1)} m/s²`);
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [sensorActive, panicModeActive, district]);

  const simulateWavePS = () => {
    onNotify('Simulando llegada de Onda P y Onda S...');
    setAccelMetrics((prev) => ({
      ...prev,
      x: 3.42,
      y: -2.85,
      z: 12.64,
      magnitude: 3.85,
      history: [3, 5, 14, 28, 36, 32, 35, 29, 34, 36, 26, 33, 30, 35, 28, 32, 24, 30]
    }));
    setTimeout(() => onSeismicDetected('Onda S · 3.85 m/s²'), 450);
  };

  return {
    sensorActive,
    notifPermission,
    accelMetrics,
    toggleSensor,
    requestExternalNotifications,
    simulateWavePS
  };
}

/* ============================================================================
 * 📁 CARPETA: src/components/shared/
 * Propósito: Componentes visuales reutilizables para reportes, mapas tácticos,
 * códigos QR y controles táctiles accesibles.
 * ============================================================================ */

function ExplainablePhotoViewer({
  imageUrl,
  annotationKey,
  customBoxes = null,
  badgeTitle,
  compact = false
}) {
  const [showOverlay, setShowOverlay] = useState(true);
  // Las marcas son ilustrativas y solo van sobre las muestras dibujadas: en una foto real la IA
  // describe el daño en texto (no da coordenadas), asi que no se inventan recuadros.
  const esMuestra = Object.values(TECHNICAL_SVGS).includes(imageUrl);
  const boxes = customBoxes || (esMuestra && EXPLAINABLE_AI_ANNOTATIONS[annotationKey]) || [];

  const colorMap = {
    ROJO: { border: 'border-red-500', fill: 'bg-red-600/20', tag: 'bg-red-700 text-white' },
    AMBAR: { border: 'border-amber-400', fill: 'bg-amber-500/20', tag: 'bg-amber-600 text-white' },
    VERDE: {
      border: 'border-emerald-400',
      fill: 'bg-emerald-500/20',
      tag: 'bg-emerald-700 text-white'
    }
  };

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-300 bg-slate-950 select-none">
      <img
        src={imageUrl}
        alt={badgeTitle || 'Evidencia estructural'}
        className={`w-full object-cover ${compact ? 'h-20' : 'h-48'}`}
      />

      {showOverlay &&
        boxes.map((box) => {
          const st = colorMap[box.severity] || colorMap.AMBAR;
          return (
            <div
              key={box.id}
              style={{
                left: `${box.x}%`,
                top: `${box.y}%`,
                width: `${box.w}%`,
                height: `${box.h}%`
              }}
              className={`absolute border-2 ${st.border} ${st.fill} rounded-md pointer-events-none transition-opacity`}
            >
              <span className="absolute -top-0.5 -left-0.5 w-2 h-2 border-t-2 border-l-2 border-white" />
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b-2 border-r-2 border-white" />

              {!compact && (
                <div className="absolute -top-5 left-0 flex flex-col items-start">
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-xs whitespace-nowrap ${st.tag}`}
                  >
                    {box.label}
                  </span>
                </div>
              )}
            </div>
          );
        })}

      {!compact && boxes.length > 0 && (
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-2">
          <span className="text-[9px] font-mono font-extrabold bg-slate-950/85 text-emerald-400 border border-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 max-w-[72%] truncate">
            <ScanSearch className="w-3 h-3 shrink-0" />
            <span className="truncate">Muestra ilustrativa</span>
          </span>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="text-[9px] font-extrabold bg-slate-950/90 hover:bg-slate-900 text-white border border-slate-600 px-2 py-1 rounded-md shadow-xs shrink-0"
          >
            {showOverlay ? 'Capa IA: ON' : 'Capa IA: OFF'}
          </button>
        </div>
      )}
    </div>
  );
}

function SafeEvacuationMapCard({ zoneId, district, isTsunamiZone }) {
  const zoneData = SOIL_ZONES.find((z) => z.id === zoneId) || null;
  const points = zoneData?.safePoints || [];
  const [selectedPointId, setSelectedPointId] = useState(points[0]?.id);
  const activePoint = points.find((p) => p.id === selectedPointId) || points[0];

  if (!zoneData) {
    return (
      <div className="rounded-2xl border-2 border-red-600 bg-slate-900 text-white p-3.5 space-y-1.5 shadow-sm">
        <h3 className="text-sm font-extrabold flex items-center gap-1.5">
          <Compass className="w-4 h-4" /> Punto de reunión
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          No hay puntos de reunión cargados para tu zona. Ve a un parque o espacio abierto, lejos de
          cables, postes y fachadas. Consulta los puntos oficiales de tu municipalidad o de INDECI.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border-2 p-3.5 space-y-3 shadow-sm ${
        isTsunamiZone
          ? 'bg-sky-950 text-white border-sky-500'
          : 'bg-slate-900 text-white border-red-600'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            isTsunamiZone ? 'bg-sky-500 text-slate-950' : 'bg-red-700 text-white'
          }`}
        >
          <Compass className="w-5 h-5" />
        </div>
        <div>
          <span
            className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
              isTsunamiZone
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                : 'bg-red-700/40 text-red-200 border border-red-500/40'
            }`}
          >
            {isTsunamiZone
              ? 'Alerta Costera · Evacuación Vertical Tsunami (DHN)'
              : 'Ruta de Evacuación · Puntos Seguros INDECI'}
          </span>
          <h3 className="text-sm font-extrabold leading-snug mt-1">
            Puntos de Reunión Cercanos ({district.split('/')[0].trim()})
          </h3>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
        <svg viewBox="0 0 360 175" className="w-full h-36 block">
          <defs>
            <pattern id="cityGrid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="360" height="175" fill="url(#cityGrid)" />

          {isTsunamiZone && (
            <g>
              <path d="M 0 0 L 92 0 L 65 175 L 0 175 Z" fill="#0284c7" opacity="0.32" />
              <line
                x1="92"
                y1="0"
                x2="65"
                y2="175"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <text x="12" y="24" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                MAR / ZONA
              </text>
              <text x="12" y="35" fill="#7dd3fc" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                INUNDABLE
              </text>
            </g>
          )}

          <rect x="115" y="20" width="54" height="34" rx="4" fill="#0f172a" stroke="#334155" />
          <rect x="195" y="20" width="54" height="34" rx="4" fill="#0f172a" stroke="#334155" />
          <rect x="115" y="112" width="54" height="42" rx="4" fill="#0f172a" stroke="#334155" />
          <rect x="195" y="112" width="54" height="42" rx="4" fill="#0f172a" stroke="#334155" />

          {activePoint && (
            <path
              d={`M 180 88 L ${activePoint.rx} 88 L ${activePoint.rx} ${activePoint.ry}`}
              fill="none"
              stroke="#10b981"
              strokeWidth="3.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          )}

          {points.map((pt, idx) => {
            const isSel = pt.id === activePoint?.id;
            return (
              <g key={pt.id} onClick={() => setSelectedPointId(pt.id)} className="cursor-pointer">
                <circle
                  cx={pt.rx}
                  cy={pt.ry}
                  r={isSel ? 13 : 9}
                  fill={isSel ? '#10b981' : '#059669'}
                  opacity={isSel ? 0.3 : 0.18}
                />
                <circle
                  cx={pt.rx}
                  cy={pt.ry}
                  r={isSel ? 7 : 5.5}
                  fill={isSel ? '#10b981' : '#34d399'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={pt.rx}
                  y={pt.ry - 11}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="8.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {`P${idx + 1} · ${pt.distance}`}
                </text>
              </g>
            );
          })}

          <circle cx="180" cy="88" r="12" fill="#ef4444" opacity="0.28" />
          <circle cx="180" cy="88" r="6" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
          <rect x="148" y="98" width="64" height="14" rx="3" fill="#0f172a" opacity="0.9" />
          <text
            x="180"
            y="108"
            textAnchor="middle"
            fill="#fca5a5"
            fontSize="8"
            fontFamily="monospace"
            fontWeight="bold"
          >
            TÚ (GPS)
          </text>
        </svg>
      </div>

      <div className="space-y-1.5">
        {points.map((pt, idx) => {
          const isSel = pt.id === activePoint?.id;
          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => setSelectedPointId(pt.id)}
              className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                isSel
                  ? 'bg-emerald-950/70 border-emerald-400 text-white'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono font-extrabold bg-emerald-500 text-slate-950 px-1.5 py-0.2 rounded">
                    P{idx + 1}
                  </span>
                  <span className="text-xs font-extrabold truncate">{pt.name}</span>
                </div>
                <span className="block text-[10px] text-slate-300 mt-0.5">
                  {pt.category} · {pt.elevation}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-xs font-mono font-extrabold text-emerald-400">
                  {pt.distance}
                </span>
                <span className="block text-[9px] text-slate-400">{pt.walkTime}</span>
              </div>
            </button>
          );
        })}
      </div>

      {activePoint && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${activePoint.coords.lat},${activePoint.coords.lng}&travelmode=walking`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[46px] py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs"
        >
          <Navigation className="w-4 h-4" />
          <span>Abrir ruta a pie hacia {activePoint.name.split('(')[0].trim()}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}

function ReviewTimeline({ stage }) {
  const steps = [
    { num: 1, title: 'Resultado preliminar de IA', desc: 'Fotos analizadas y normas citadas' },
    { num: 2, title: 'En la cola del ingeniero', desc: 'Ordenado por prioridad 0–100' },
    { num: 3, title: 'Revisión del ingeniero', desc: 'Confirma o corrige el nivel de la IA' },
    { num: 4, title: 'Revisado', desc: 'Con cuenta ves su nota en "Mis reportes"' }
  ];

  return (
    <div className="space-y-2">
      {steps.map((s) => {
        const done = stage >= s.num;
        const current = stage === s.num && stage < 4;
        return (
          <div key={s.num} className="flex items-start gap-2.5">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5 ${
                done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.num}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                  {s.title}
                </span>
                {current && <Loader2 className="w-3 h-3 text-amber-600 animate-spin shrink-0" />}
              </div>
              <p className="text-[10px] text-slate-500">{s.desc}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DeterministicQRCode({ value }) {
  const seed = value.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cells = [];
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const isFinder = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
      const isDark = isFinder || (r * 13 + c * 7 + seed) % 3 === 0;
      if (isDark) {
        cells.push(<rect key={`${r}-${c}`} x={c * 6 + 4} y={r * 6 + 4} width="5" height="5" />);
      }
    }
  }
  return (
    <div className="w-20 h-20 bg-white p-1.5 rounded-xl border-2 border-slate-900 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 74 74" className="w-full h-full fill-slate-900">
        {cells}
      </svg>
    </div>
  );
}

function TactileToggleRow({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
      <span className="text-xs font-medium text-slate-800 leading-snug flex-1">{label}</span>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`min-w-[44px] min-h-[40px] px-2.5 rounded-lg text-xs font-extrabold transition-colors ${
            value
              ? 'bg-red-700 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          Sí
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`min-w-[44px] min-h-[40px] px-2.5 rounded-lg text-xs font-extrabold transition-colors ${
            !value
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          No
        </button>
      </div>
    </div>
  );
}

const MAX_FOTOS = 10; // igual que el backend (MAX_FOTOS en backend/main.py)

// También sirve para los planos (max=3, otros textos)
function FotosExtra({ fotos, setFotos, base, notify, max = MAX_FOTOS, titulo = 'Fotos adicionales (opcional)', boton = 'Agregar más fotos', nota }) {
  const libres = max - base - fotos.length;
  const agregar = (e) => {
    const archivos = [...(e.target.files || [])].slice(0, Math.max(0, libres));
    if (e.target.files?.length > archivos.length) notify(`Máximo ${max} imágenes`);
    archivos.forEach((f) => {
      const lector = new FileReader();
      lector.onload = () => setFotos((prev) => [...prev, lector.result].slice(0, max - base));
      lector.readAsDataURL(f);
    });
    e.target.value = '';
  };
  return (
    <div className="pt-2 border-t border-slate-100 space-y-2">
      <span className="block text-[11px] font-bold text-slate-500">
        {titulo} · {base + fotos.length}/{max} en total
      </span>
      {nota && <p className="text-[11px] text-slate-500 leading-snug">{nota}</p>}
      {fotos.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5">
          {fotos.map((f, i) => (
            <div key={i} className="relative">
              <img src={f} alt={`${titulo} ${i + 1}`} className="w-full h-16 object-cover rounded-lg border border-slate-200" />
              <button
                type="button"
                onClick={() => setFotos((prev) => prev.filter((_, j) => j !== i))}
                aria-label={`Quitar imagen ${i + 1}`}
                className="absolute top-0.5 right-0.5 w-6 h-6 rounded-full bg-slate-900/80 text-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      {libres > 0 && (
        <label className="min-h-[44px] cursor-pointer flex items-center justify-center gap-1.5 text-xs font-extrabold rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-dashed border-slate-300">
          <Camera className="w-4 h-4" />
          {boton}
          <input type="file" accept="image/*" multiple onChange={agregar} className="hidden" />
        </label>
      )}
    </div>
  );
}

function GuidedSlotCard({ stepNum, title, hint, image, annotationKey, onFile, onDemo }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded-md bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            {stepNum}
          </span>
          <div>
            <h3 className="text-xs font-extrabold text-slate-900">{title}</h3>
            <p className="text-[11px] text-slate-500 leading-snug">{hint}</p>
          </div>
        </div>
        {image && <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />}
      </div>

      {image ? (
        <div className="space-y-1.5">
          <ExplainablePhotoViewer
            imageUrl={image}
            annotationKey={annotationKey || 'custom'}
            badgeTitle="Foto para el análisis"
          />
          <div className="flex justify-end">
            <label className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg cursor-pointer">
              Cambiar fotografía
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onFile}
                className="hidden"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <label className="min-h-[44px] cursor-pointer flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl text-xs font-bold text-slate-800">
            <Camera className="w-3.5 h-3.5 text-slate-700" />
            <span>Tomar foto</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={onFile}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={onDemo}
            className="min-h-[44px] flex items-center justify-center gap-1 bg-slate-200/70 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Usar ejemplo</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 📁 CARPETA: src/components/modals/
 * Propósito: Pantallas modales y superposiciones críticas (Modo Pánico durante
 * el sismo, Consentimiento GPS, Ficha QR/PDF y Aviso Familiar Rápido).
 * ============================================================================ */

function PanicModeOverlay({
  district,
  elapsedSec,
  flashlightScreen,
  onToggleFlashlight,
  whistleActive,
  onToggleWhistle,
  onSpeakGuidance,
  onClose,
  onGoToPostTriage,
  onOpenSafetyAlert
}) {
  return (
    <div
      className={`absolute inset-0 z-50 flex flex-col justify-between p-4 transition-colors ${
        flashlightScreen ? 'bg-white text-slate-950' : 'bg-red-950 text-white'
      }`}
    >
      <div className="flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center animate-pulse">
            <Siren className="w-6 h-6" />
          </div>
          <div>
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
                flashlightScreen ? 'bg-red-100 text-red-800' : 'bg-red-600 text-white'
              }`}
            >
              ¡SISMO EN CURSO! · MODO PÁNICO
            </span>
            <h2 className="text-base font-extrabold leading-tight mt-0.5">
              AGÁCHATE, CÚBRETE Y SUJÉTATE
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`w-9 h-9 rounded-full flex items-center justify-center border ${
            flashlightScreen
              ? 'bg-slate-100 border-slate-300 text-slate-900'
              : 'bg-white/10 border-white/20 text-white'
          }`}
          aria-label="Cerrar modo pánico"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3 my-auto">
        <div
          className={`rounded-2xl p-4 text-center border-2 ${
            flashlightScreen ? 'bg-slate-100 border-slate-300' : 'bg-black/35 border-red-500/60'
          }`}
        >
          <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75 block">
            Tiempo transcurrido desde la detección
          </span>
          <div className="text-4xl font-mono font-extrabold tracking-wider my-1">
            {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:
            {String(elapsedSec % 60).padStart(2, '0')}
          </div>
          <p className="text-xs opacity-85">
            Espera 60 segundos tras detenerse el movimiento antes de bajar escaleras.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onToggleWhistle}
            className={`min-h-[84px] rounded-2xl p-3.5 border-2 flex flex-col items-center justify-center gap-1.5 font-extrabold text-xs transition-all ${
              whistleActive
                ? 'bg-amber-400 text-slate-950 border-amber-300 animate-pulse'
                : flashlightScreen
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/25'
            }`}
          >
            <Radio className="w-6 h-6" />
            <span>{whistleActive ? 'DETENER SILBATO' : 'SILBATO RESCATE'}</span>
            <span className="text-[9px] font-mono opacity-80">3.15 kHz SOS</span>
          </button>

          <button
            type="button"
            onClick={onToggleFlashlight}
            className={`min-h-[84px] rounded-2xl p-3.5 border-2 flex flex-col items-center justify-center gap-1.5 font-extrabold text-xs transition-all ${
              flashlightScreen
                ? 'bg-amber-500 text-slate-950 border-amber-600'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/25'
            }`}
          >
            <Sun className="w-6 h-6" />
            <span>{flashlightScreen ? 'APAGAR LUZ' : 'LINTERNA MÁXIMA'}</span>
            <span className="text-[9px] font-mono opacity-80">Pantalla 100%</span>
          </button>
        </div>

        <div
          className={`rounded-2xl p-3.5 border space-y-2 text-xs ${
            flashlightScreen
              ? 'bg-slate-50 border-slate-200 text-slate-800'
              : 'bg-black/30 border-white/15 text-red-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-extrabold uppercase text-[10px]">
              Zona Segura Interna ({district.split('/')[0].trim()})
            </span>
            <button
              type="button"
              onClick={onSpeakGuidance}
              className="px-2 py-1 rounded-lg bg-red-600 text-white text-[10px] font-extrabold flex items-center gap-1"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Voz</span>
            </button>
          </div>
          <p className="leading-snug">
            • Aléjate de ventanas, espejos y muros de ladrillo pandereta.
            <br />• Protégete la cabeza junto a una columna o viga. No uses ascensores.
          </p>
        </div>
      </div>

      <div className="space-y-2 pb-1">
        <button
          type="button"
          onClick={onGoToPostTriage}
          className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>YA PASÓ EL SISMO · Evaluar mi casa ahora (DESPUÉS)</span>
        </button>

        <button
          type="button"
          onClick={onOpenSafetyAlert}
          className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 border ${
            flashlightScreen
              ? 'bg-slate-200 text-slate-900 border-slate-300'
              : 'bg-white/10 text-white border-white/20'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Enviar &ldquo;Estoy a salvo&rdquo; a mi familia</span>
        </button>
      </div>
    </div>
  );
}

function LocationConsentModal({
  isLocatingGPS,
  onAuthorizeGPS,
  onSelectDemoZone,
  onSkip,
  onClose
}) {
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
      <div className="bg-white w-full rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-4 max-h-[90%] overflow-y-auto">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Precisión Sísmica RNE E.030
              </span>
              <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                ¿Autorizas usar tu ubicación?
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Tu ubicación permite cruzar automáticamente el{' '}
          <strong>mapa de microzonificación sísmica (CISMID / RNE E.030)</strong>, detectar si estás
          en <strong>zona de tsunami o suelo blando</strong> y enviar coordenadas exactas a la
          brigada de ingenieros.
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center gap-2 text-[11px] text-slate-600">
          <Lock className="w-4 h-4 text-slate-700 shrink-0" />
          <span>
            Privacidad protegida: solo se comparte con tu reporte técnico, sin crear cuenta.
          </span>
        </div>

        <button
          type="button"
          onClick={onAuthorizeGPS}
          disabled={isLocatingGPS}
          className="w-full min-h-[52px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm"
        >
          <Navigation className="w-4 h-4 text-emerald-400" />
          <span>
            {isLocatingGPS ? 'Obteniendo coordenadas GPS...' : 'Autorizar ubicación GPS actual'}
          </span>
        </button>

        <div className="space-y-2 pt-1 border-t border-slate-100">
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            O elige una zona sísmica para probar (Demo Day):
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            {SOIL_ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => onSelectDemoZone(z)}
                className="min-h-[48px] p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left flex items-center justify-between gap-2 transition-colors"
              >
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold text-slate-900 truncate">
                    {z.district}
                  </span>
                  <span className="block text-[10px] text-slate-500 truncate">{z.soilType}</span>
                </div>
                <span className="text-[11px] font-mono font-extrabold bg-slate-900 text-amber-300 px-2 py-0.5 rounded shrink-0">
                  {z.factorS}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="w-full min-h-[44px] rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
        >
          Continuar sin compartir ubicación
        </button>
      </div>
    </div>
  );
}

function TechnicalQRModal({ report, onDownload, onPrint, onClose }) {
  if (!report) return null;
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="bg-white w-full rounded-3xl p-5 shadow-2xl border border-slate-300 space-y-3.5 max-h-[92%] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-700" />
            <div>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Ficha Oficial de Inspección
              </span>
              <h3 className="text-sm font-extrabold text-slate-900">SismoTriaje · {report.id}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
          <DeterministicQRCode value={report.id} />
          <div className="space-y-1 min-w-0">
            <span
              className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                report.semaphore === 'ROJO'
                  ? 'bg-red-700 text-white'
                  : report.semaphore === 'AMBAR'
                  ? 'bg-amber-600 text-white'
                  : 'bg-green-700 text-white'
              }`}
            >
              Semáforo {report.semaphore} ({report.score}/100)
            </span>
            <p className="text-xs font-extrabold text-slate-900 leading-snug">{report.title}</p>
            <p className="text-[10px] text-slate-500 font-mono">{report.date}</p>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-500 block">
              Geolocalización y Microzonificación (RNE E.030)
            </span>
            <p className="font-bold text-slate-900">{report.district}</p>
            <p className="text-[11px] text-slate-600">
              {report.soilType} ({report.factorS})
            </p>
            {report.coords && (
              <p className="text-[10px] font-mono text-slate-500">
                GPS: {report.coords.lat}, {report.coords.lng}
              </p>
            )}
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-500 block">
              Sustento Técnico & Normativa
            </span>
            <p className="text-[11px] text-slate-700 leading-relaxed">{report.summary}</p>
            <div className="flex flex-wrap gap-1 pt-1">
              {(report.norms || ['RNE E.070', 'RNE E.030']).map((n, i) => (
                <span
                  key={i}
                  className="text-[10px] font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded"
                >
                  {n}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onDownload}
            className="min-h-[48px] py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Descargar Archivo</span>
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="min-h-[48px] py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-extrabold text-xs flex items-center justify-center gap-1.5 border border-slate-300"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickSafetyModal({
  safetyModalData,
  choice,
  onSelectChoice,
  shareText,
  onCopy,
  onClose
}) {
  if (!safetyModalData) return null;
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
      <div className="bg-white w-full rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Aviso Familiar Rápido</h3>
              <p className="text-[11px] text-slate-500">
                Comparte tu estado y coordenadas en 1 toque
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'salvo', label: 'Estoy a salvo' },
            { id: 'evacuando', label: 'Evacuando' },
            { id: 'apoyo', label: 'Pido apoyo' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectChoice(opt.id)}
              className={`min-h-[44px] px-2 rounded-xl text-xs font-extrabold border-2 transition-all ${
                choice === opt.id
                  ? 'bg-emerald-700 text-white border-emerald-800'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-800 whitespace-pre-line leading-relaxed font-medium">
          {shareText}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
          <a
            href={`sms:?body=${encodeURIComponent(shareText)}`}
            className="min-h-[48px] py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span>Enviar SMS</span>
          </a>
        </div>

        <button
          type="button"
          onClick={onCopy}
          className="w-full min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Copiar mensaje y coordenadas</span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 📁 CARPETA: src/App.jsx
 * Propósito: Orquestador principal de la aplicación móvil SismoTriaje.
 * Conecta los datos, servicios, hooks de hardware y vistas ciudadanas.
 * ============================================================================ */

export default function App() {
  // 1. Navegación y pasos del asistente
  const [activeTab, setActiveTab] = useState('inicio'); // 'inicio' | 'sismo' | 'reportes' | 'emergencia'
  const [flowMode, setFlowMode] = useState('home'); // 'home' | 'despues' | 'antes'
  const [step, setStep] = useState(1);

  // 2. Estado de geolocalización y perfil de suelo (RNE E.030)
  const [locationState, setLocationState] = useState(() => {
    try {
      const savedLoc = localStorage.getItem('sismotriaje_location_v2');
      if (savedLoc) return JSON.parse(savedLoc);
    } catch {}
    return { ...SIN_UBICACION, status: 'pending' };
  });

  useEffect(() => {
    try {
      localStorage.setItem('sismotriaje_location_v2', JSON.stringify(locationState));
    } catch {}
  }, [locationState]);

  // 3. Conectividad, Voz y Notificaciones Toast
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      notify('Conexión restablecida · Sincronizando expedientes');
    };
    const handleOffline = () => {
      setIsOnline(false);
      notify('Sin conexión · Modo Offline local activado');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakGuidance = (textToSpeak) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      notify('Lectura por voz no disponible en este navegador');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'es-PE';
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // 4. Modo Pánico + Hooks de Hardware (Silbato 3.15 kHz y Acelerómetro DeviceMotion)
  const [panicModeActive, setPanicModeActive] = useState(false);
  const [quakeElapsedSec, setQuakeElapsedSec] = useState(0);

  const { whistleActive, toggleWhistle, stopWhistle } = useRescueWhistle(notify);
  const { linternaEncendida, alternarLinterna, apagarLinterna } = useLinterna(notify);

  const triggerSeismicPanicAlert = (sourceLabel = 'Sensor Acelerómetro') => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([400, 150, 400, 150, 700]);
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const sysNotif = new Notification('🚨 ¡SISMO DETECTADO! · SismoTriaje', {
          body: `Onda P/S detectada (${sourceLabel}) en ${locationState.district}. AGÁCHATE, CÚBRETE Y SUJÉTATE. Toca para abrir Modo Pánico.`,
          tag: 'sismotriaje-quake-alert',
          requireInteraction: true
        });
        sysNotif.onclick = () => {
          window.focus();
          setPanicModeActive(true);
        };
      } catch {}
    }
    setPanicModeActive(true);
    speakGuidance(
      'Alerta sísmica detectada. Mantén la calma. Agáchate, cúbrete y sujétate junto a una columna o viga. Aléjate de ventanas y muros de ladrillo pandereta.'
    );
  };

  const {
    sensorActive,
    notifPermission,
    accelMetrics,
    toggleSensor,
    requestExternalNotifications,
    simulateWavePS
  } = useSeismicSensor({
    district: locationState.district,
    panicModeActive,
    onSeismicDetected: triggerSeismicPanicAlert,
    onNotify: notify
  });

  useEffect(() => {
    if (!panicModeActive) {
      setQuakeElapsedSec(0);
      stopWhistle();
      apagarLinterna();
      return;
    }
    const timer = setInterval(() => setQuakeElapsedSec((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [panicModeActive]);

  // 5. Estado de modales y expedientes persistentes
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [pendingTargetFlow, setPendingTargetFlow] = useState(null);
  const [isLocatingGPS, setIsLocatingGPS] = useState(false);
  const [qrReportModal, setQrReportModal] = useState(null);
  const [safetyModalData, setSafetyModalData] = useState(null);
  const [safetyMessageChoice, setSafetyMessageChoice] = useState('salvo');

  const [savedReports, setSavedReports] = useState(() => {
    try {
      const saved = localStorage.getItem('sismotriaje_reports_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  // Al abrir "Mis reportes", trae la revisión del ingeniero de los casos que siguen en cola.
  // Sin sesión RLS no devuelve nada y la tarjeta se queda en "En la cola del ingeniero".
  useEffect(() => {
    if (activeTab !== 'reportes' || !supabase) return;
    const ids = savedReports
      .filter((r) => r.reviewStage === 2 && String(r.id).startsWith('CASO-'))
      .map((r) => Number(String(r.id).slice(5)));
    if (!ids.length) return;
    supabase
      .from('reportes')
      .select('id,nivel_ingeniero,nota')
      .in('id', ids)
      .eq('estado', 'revisado')
      .then(({ data }) => {
        if (!data?.length) return;
        const porId = Object.fromEntries(data.map((d) => [`CASO-${d.id}`, d]));
        setSavedReports((prev) =>
          prev.map((r) =>
            porId[r.id]
              ? {
                  ...r,
                  reviewStage: 4,
                  status: 'REVISADO POR EL INGENIERO',
                  revisionIngeniero: { nivel: porId[r.id].nivel_ingeniero, nota: porId[r.id].nota }
                }
              : r
          )
        );
      });
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      localStorage.setItem('sismotriaje_reports_v2', JSON.stringify(savedReports));
    } catch {}
  }, [savedReports]);

  const [lastGeneratedReport, setLastGeneratedReport] = useState(null);
  const [expandedReportId, setExpandedReportId] = useState(null);

  // 6. Estados de formularios DESPUÉS (IA) y ANTES (Ingeniero CIP)
  const [postImage, setPostImage] = useState(null);
  const [postPresetType, setPostPresetType] = useState(null);
  const [customAiBoxes, setCustomAiBoxes] = useState(null);
  const [resultadoDespues, setResultadoDespues] = useState(null);
  const [fotosExtra, setFotosExtra] = useState([]);
  const [planos, setPlanos] = useState([]); // opcional (ANTES): solo los ve el ingeniero
  const [errorAnalisis, setErrorAnalisis] = useState(null);
  const [postAnswers, setPostAnswers] = useState({
    peopleInside: false,
    gasLeak: false,
    wallTiltedOrColumnFailed: false,
    diagonalCracks: false,
    doorsJammed: false,
    looseFallingDebris: false
  });

  const [preImages, setPreImages] = useState({ facade: null, wall: null, roof: null });
  const [preAnswers, setPreAnswers] = useState({
    selfBuilt: true,
    brickType: 'pandereta',
    floors: '3',
    softSoil: false,
    antiguedad: 'no_se',
    ampliaciones: 'no_se'
  });

  const [emergencyBag, setEmergencyBag] = useState({
    agua: true,
    radio: true,
    linterna: true,
    botiquin: false,
    silbato: false,
    documentos: false
  });

  const unreadEngineerCount = savedReports.filter((r) => r.isUnreadResponse).length;

  // =========================================================================
  // CONTROLADORES DE FLUJO Y GPS
  // =========================================================================
  const handleStartFlowWithLocationCheck = (targetMode) => {
    setActiveTab('inicio');
    if (locationState.status === 'pending') {
      setPendingTargetFlow(targetMode);
      setShowLocationModal(true);
    } else {
      setFlowMode(targetMode);
      setStep(1);
    }
  };

  const continuarFlujoPendiente = () => {
    if (pendingTargetFlow) {
      const next = pendingTargetFlow;
      setPendingTargetFlow(null);
      setFlowMode(next);
      setStep(1);
    }
  };

  const handleAuthorizeDeviceGPS = () => {
    setIsLocatingGPS(true);
    // Con GPS real: si cae cerca de una zona de ejemplo se usa su suelo; si no, suelo S2 asumido.
    // Nunca se pone un distrito que no corresponde.
    const aplicarGps = (lat, lng) => {
      const zone = zonaCercana(lat, lng);
      setLocationState({
        ...(zone
          ? {
              zoneId: zone.id,
              district: zone.district,
              soilType: zone.soilType,
              factorS: zone.factorS,
              riskPoints: zone.riskPoints,
              isCoastalTsunami: zone.isCoastalTsunami,
              note: zone.note
            }
          : { ...SIN_UBICACION, district: 'Tu ubicación (GPS)' }),
        status: 'granted',
        coords: { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) },
        gpsReal: true
      });
      setIsLocatingGPS(false);
      setShowLocationModal(false);
      notify(zone ? `GPS activado · ${zone.factorS}` : 'GPS activado · suelo S2 asumido');
      continuarFlujoPendiente();
    };
    const sinGps = () => {
      setIsLocatingGPS(false);
      setLocationState({ ...SIN_UBICACION, status: 'denied' });
      setShowLocationModal(false);
      notify('No se pudo obtener el GPS · continúa sin ubicación');
      continuarFlujoPendiente();
    };

    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => aplicarGps(pos.coords.latitude, pos.coords.longitude),
        sinGps,
        { timeout: 8000 }
      );
    } else {
      sinGps();
    }
  };

  const handleSelectDemoZone = (zone) => {
    setLocationState({
      status: 'granted',
      zoneId: zone.id,
      district: zone.district,
      soilType: zone.soilType,
      factorS: zone.factorS,
      riskPoints: zone.riskPoints,
      isCoastalTsunami: zone.isCoastalTsunami,
      coords: null, // zona de ejemplo: no es la ubicación de la persona
      gpsReal: false,
      note: zone.note
    });
    setShowLocationModal(false);
    notify(`Zona de ejemplo: ${zone.district} (${zone.factorS})`);
    continuarFlujoPendiente();
  };

  const handleSkipLocation = () => {
    setLocationState({ ...SIN_UBICACION, status: 'denied' });
    setShowLocationModal(false);
    notify('Continuando sin GPS (Perfil S2 asumido)');
    continuarFlujoPendiente();
  };

  const resetToHome = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setActiveTab('inicio');
    setFlowMode('home');
    setStep(1);
    setPostImage(null);
    setPostPresetType(null);
    setCustomAiBoxes(null);
    setResultadoDespues(null);
    setErrorAnalisis(null);
    setFotosExtra([]);
    setPlanos([]);
    setPostAnswers({
      peopleInside: false,
      gasLeak: false,
      wallTiltedOrColumnFailed: false,
      diagonalCracks: false,
      doorsJammed: false,
      looseFallingDebris: false
    });
    setPreImages({ facade: null, wall: null, roof: null });
    setPreAnswers({ selfBuilt: true, brickType: 'pandereta', floors: '3', softSoil: false, antiguedad: 'no_se', ampliaciones: 'no_se' });
  };

  const handleImageFile = (e, target) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (target === 'post') {
        setPostImage(reader.result);
        setPostPresetType('custom');
        setCustomAiBoxes(null);
        notify('Fotografía cargada');
      } else {
        setPreImages((prev) => ({ ...prev, [target]: reader.result }));
        notify('Fotografía adjuntada');
      }
    };
    reader.readAsDataURL(file);
  };

  const applyPostPreset = (type) => {
    setCustomAiBoxes(null);
    if (type === 'diagonal_x') {
      setPostImage(TECHNICAL_SVGS.post_diagonal_x);
      setPostPresetType('diagonal_x');
      setPostAnswers({
        peopleInside: false,
        gasLeak: false,
        wallTiltedOrColumnFailed: false,
        diagonalCracks: true,
        doorsJammed: true,
        looseFallingDebris: false
      });
    } else if (type === 'short_column') {
      setPostImage(TECHNICAL_SVGS.post_short_column);
      setPostPresetType('short_column');
      setPostAnswers({
        peopleInside: false,
        gasLeak: true,
        wallTiltedOrColumnFailed: true,
        diagonalCracks: true,
        doorsJammed: true,
        looseFallingDebris: true
      });
    } else if (type === 'hairline') {
      setPostImage(TECHNICAL_SVGS.post_hairline);
      setPostPresetType('hairline');
      setPostAnswers({
        peopleInside: false,
        gasLeak: false,
        wallTiltedOrColumnFailed: false,
        diagonalCracks: false,
        doorsJammed: false,
        looseFallingDebris: false
      });
    }
  };

  const fillAllPreDemos = () => {
    setPreImages({
      facade: TECHNICAL_SVGS.pre_facade,
      wall: TECHNICAL_SVGS.pre_wall,
      roof: TECHNICAL_SVGS.pre_roof
    });
    notify('3 muestras técnicas cargadas');
  };

  const handleNextStep = async () => {
    if (step !== 2 || (flowMode !== 'despues' && flowMode !== 'antes')) {
      setStep((prev) => prev + 1);
      return;
    }
    const esDespues = flowMode === 'despues';
    const fotos = [
      ...(esDespues ? [postImage] : [preImages.facade, preImages.wall, preImages.roof]),
      ...fotosExtra
    ].filter(Boolean);
    if (!fotos.length) {
      setErrorAnalisis(esDespues ? 'Toma o elige una foto del daño primero.' : 'Agrega al menos una foto de tu casa.');
      return;
    }
    setErrorAnalisis(null);
    setStep(3);
    const inicio = Date.now();
    const sn = (v) => (v ? 'si' : 'no');
    try {
      const r = await analizarEnServidor({
        modo: flowMode,
        fotos,
        coords: locationState.gpsReal ? locationState.coords : null,
        tipoEstructura: esDespues ? 'no_se' : preAnswers.brickType === 'adobe' ? 'adobe' : 'albanileria',
        respuestas: esDespues
          ? {
              personas: sn(postAnswers.peopleInside),
              inclinacion: sn(postAnswers.wallTiltedOrColumnFailed),
              puertas: sn(postAnswers.doorsJammed),
              gas: sn(postAnswers.gasLeak)
            }
          : {
              pisos: preAnswers.floors === '1' ? '1' : preAnswers.floors === '2' ? '2' : '3_o_mas',
              construyo: preAnswers.selfBuilt ? 'familia' : 'ingeniero',
              antiguedad: preAnswers.antiguedad,
              ampliaciones: preAnswers.ampliaciones,
              ladrillo: preAnswers.brickType,
              suelo_blando: sn(preAnswers.softSoil)
            },
        planos: esDespues ? [] : planos
      });
      const ticketCode = r.id ? `CASO-${r.id}` : `LOCAL-${Date.now().toString().slice(-6)}`;
      const comun = {
        id: ticketCode,
        date: new Date().toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }),
        zoneId: locationState.zoneId,
        district: locationState.district,
        soilType: locationState.soilType,
        factorS: locationState.factorS,
        isCoastalTsunami: locationState.isCoastalTsunami,
        coords: locationState.coords,
        gpsAuthorized: locationState.status === 'granted',
        semaphore: SEMAFORO[r.nivel] || 'AMBAR',
        score: r.prioridad,
        scoreBreakdown: desglose(r.motivos),
        norms: (r.normas || []).map((n) => n.norma),
        gasAlert: Boolean(r.alerta),
        isUnreadResponse: false,
        engineerReview: null,
        analisis: r,
        fotosEnviadas: fotos.length,
        segundos: Math.round((Date.now() - inicio) / 1000),
        // 1 = solo en este celular; 2 = en la cola del ingeniero (panel)
        reviewStage: r.guardado ? 2 : 1,
        status: r.guardado
          ? 'EN COLA DEL INGENIERO · Pendiente de revisión'
          : 'SOLO EN ESTE CELULAR · No llegó al panel'
      };
      let reportObj;
      if (esDespues) {
        const res = adaptarDespues(r);
        setResultadoDespues(res);
        reportObj = {
          ...comun,
          type: 'DESPUÉS',
          evidenceImg: postImage,
          detectionKey: postPresetType || 'custom',
          customBoxes: null,
          title: res.headline,
          summary: r.que_vi
        };
      } else {
        reportObj = {
          ...comun,
          type: 'ANTES',
          preImagesSnapshot: { ...preImages },
          title: `VULNERABILIDAD ${String(r.nivel).toUpperCase()} · RESULTADO PRELIMINAR IA`,
          summary: r.por_que
        };
      }
      setLastGeneratedReport(reportObj);
      setSavedReports((prev) => [reportObj, ...prev]);
      setExpandedReportId(ticketCode);
      setStep(4);
    } catch (e) {
      setErrorAnalisis(e.message);
      setStep(2);
    }
  };

  // =========================================================================
  // AVISO FAMILIAR RÁPIDO ("ESTOY A SALVO")
  // =========================================================================
  const openQuickSafetyAlert = (reportContext = null) => {
    setSafetyMessageChoice('salvo');
    setSafetyModalData({
      district: reportContext?.district || locationState.district,
      coords: reportContext?.coords || locationState.coords,
      semaphore: reportContext?.semaphore || null,
      reportId: reportContext?.id || null
    });
  };

  const buildSafetyShareText = () => {
    const locLine = safetyModalData?.coords
      ? `Ubicación GPS: https://maps.google.com/?q=${safetyModalData.coords.lat},${safetyModalData.coords.lng} (${safetyModalData.district})`
      : `Zona: ${safetyModalData?.district || 'Lima, Perú'}`;

    const triajeLine = safetyModalData?.semaphore
      ? `Triaje estructural vivienda (${safetyModalData.reportId}): Semáforo ${safetyModalData.semaphore}.`
      : 'Evaluando vivienda con SismoTriaje.';

    if (safetyMessageChoice === 'salvo') {
      return `ESTOY A SALVO tras el sismo.\n${triajeLine}\n${locLine}\n— Enviado vía SismoTriaje Perú`;
    }
    if (safetyMessageChoice === 'evacuando') {
      return `ESTOY EVACUANDO MI VIVIENDA por precaución tras el sismo. Me dirijo a una zona segura abierta.\n${triajeLine}\n${locLine}\n— Enviado vía SismoTriaje Perú`;
    }
    return `NECESITO APOYO / REVISIÓN en mi vivienda tras el sismo.\n${triajeLine}\n${locLine}\n— Enviado vía SismoTriaje Perú`;
  };

  const handleCopySafetyText = () => {
    const text = buildSafetyShareText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    notify('Mensaje de seguridad copiado al portapapeles');
  };

  // =========================================================================
  // RENDERIZADO PRINCIPAL CON CHASIS MÓVIL NATIVO
  // =========================================================================
  return (
    // En la PC se ve como página web (columna centrada), no como un celular dibujado
    <div className="min-h-dvh bg-slate-200 flex justify-center font-sans text-slate-900 select-none sm:select-auto">
      <div className="w-full sm:max-w-2xl h-dvh bg-slate-50 sm:shadow-xl flex flex-col overflow-hidden relative">
        {/* Barra de Estado Móvil Superior */}
        <div className="bg-slate-900 text-white px-5 py-1.5 flex items-center justify-between text-[11px] font-semibold shrink-0">
          <span className="tracking-tight">
            {isOnline ? 'PERÚ · SISMOTRIAJE' : 'MODO OFFLINE · LOCAL'}
          </span>
          <div className="flex items-center gap-2 text-slate-300">
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            )}
          </div>
        </div>

        {/* Cabecera Institucional (App Bar) */}
        <header className="bg-slate-900 text-white px-4 pt-2 pb-3.5 border-b border-slate-800 shrink-0 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {flowMode !== 'home' && activeTab === 'inicio' ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step > 1 && step < 4) setStep(step - 1);
                    else resetToHome();
                  }}
                  className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 transition-transform flex items-center justify-center border border-slate-700 shrink-0"
                  aria-label="Volver"
                >
                  <ArrowLeft className="w-4 h-4 text-white" />
                </button>
              ) : (
                <LogoSismo className="w-9 h-9 shrink-0" />
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-base font-extrabold tracking-tight leading-none truncate">
                    SismoTriaje
                  </h1>
                  <span className="text-[9px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700 shrink-0">
                    CT-097
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingTargetFlow(null);
                    setShowLocationModal(true);
                  }}
                  className="mt-1 flex items-center gap-1 text-[11px] text-slate-300 hover:text-white transition-colors truncate max-w-[215px]"
                >
                  <MapPin
                    className={`w-3 h-3 shrink-0 ${
                      locationState.status === 'granted' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span className="truncate font-medium">
                    {locationState.status === 'granted'
                      ? `${locationState.district} · ${locationState.factorS}`
                      : 'Activar GPS (Suelo E.030)'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openQuickSafetyAlert()}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-xs"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>A salvo</span>
              </button>

              <CuentaCiudadano compacto />

              {flowMode !== 'home' && activeTab === 'inicio' && (
                <button
                  type="button"
                  onClick={resetToHome}
                  className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-red-700 active:scale-95 text-slate-200 hover:text-white flex items-center justify-center border border-slate-700 transition-colors"
                  aria-label="Cerrar y volver al inicio"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Notificación Toast Flotante */}
        {toastMsg && (
          <div className="absolute top-24 left-4 right-4 z-50 bg-slate-900/95 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Área Principal Scrolleable */}
        <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* =============================================================== */}
          {/* PESTAÑA 1: INICIO Y FLUJOS DE EVALUACIÓN                        */}
          {/* =============================================================== */}
          {activeTab === 'inicio' && (
            <>
              {flowMode === 'home' && (
                <div className="space-y-4 pb-4">
                  {/* Selector compacto de ubicación GPS */}
                  <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-2xs">
                    <div className="min-w-0">
                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        Zona Sísmica · {locationState.factorS}
                      </span>
                      <span className="block text-xs font-extrabold text-slate-900 truncate">
                        {locationState.district}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingTargetFlow(null);
                        setShowLocationModal(true);
                      }}
                      className="text-[11px] font-extrabold bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1.5 rounded-xl flex items-center gap-1 shrink-0"
                    >
                      <Navigation className="w-3 h-3 text-emerald-400" />
                      <span>{locationState.status === 'granted' ? 'Cambiar GPS' : 'Activar GPS'}</span>
                    </button>
                  </div>

                  {/* Botones Principales: DESPUÉS (IA) / ANTES (Ing. CIP) / DURANTE (Pánico) */}
                  <div className="space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                      Selecciona tu evaluación
                    </p>

                    <button
                      type="button"
                      onClick={() => handleStartFlowWithLocationCheck('despues')}
                      className="w-full min-h-[84px] text-left bg-white hover:bg-red-50/40 active:scale-[0.99] transition-all rounded-2xl p-4 border-2 border-red-700 shadow-sm flex items-center gap-3.5 group"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-red-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <AlertTriangle className="w-7 h-7" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-extrabold text-slate-900">DESPUÉS</span>
                          <span className="text-[10px] font-extrabold uppercase bg-red-100 text-red-800 px-2 py-0.5 rounded-md">
                            IA Inmediata
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                          ¿Es seguro entrar ahora? Foto, alerta de gas y semáforo al instante.
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-red-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStartFlowWithLocationCheck('antes')}
                      className="w-full min-h-[84px] text-left bg-white hover:bg-slate-100/70 active:scale-[0.99] transition-all rounded-2xl p-4 border-2 border-slate-900 shadow-sm flex items-center gap-3.5 group"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Building2 className="w-7 h-7" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-extrabold text-slate-900">ANTES</span>
                          <span className="text-[10px] font-extrabold uppercase bg-slate-200 text-slate-800 px-2 py-0.5 rounded-md">
                            IA + Ingeniero
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                          3 fotos de tu casa: resultado de IA al instante y revisión de un ingeniero.
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-900 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    {/* Fila DURANTE EL SISMO: Modo Pánico + Detector P/S */}
                    <div className="grid grid-cols-5 gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => triggerSeismicPanicAlert('Activación Manual')}
                        className="col-span-3 min-h-[64px] bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white rounded-2xl p-3 flex items-center gap-2.5 shadow-sm transition-all text-left"
                      >
                        <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                          <Siren className="w-5 h-5 text-white animate-pulse" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-xs font-extrabold uppercase tracking-wide">
                            DURANTE · Pánico
                          </span>
                          <span className="block text-[10px] text-amber-100 leading-tight">
                            Silbato 3kHz, luz y guía
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('sismo')}
                        className={`col-span-2 min-h-[64px] rounded-2xl p-3 border-2 flex flex-col justify-center transition-all text-left ${
                          sensorActive
                            ? 'bg-slate-900 text-white border-emerald-500'
                            : 'bg-white hover:bg-slate-100 text-slate-900 border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Activity
                            className={`w-4 h-4 ${
                              sensorActive ? 'text-emerald-400 animate-pulse' : 'text-slate-700'
                            }`}
                          />
                          <span
                            className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                              sensorActive
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {sensorActive ? 'Activo' : 'Sensor'}
                          </span>
                        </div>
                        <span className="text-[11px] font-extrabold mt-1 leading-tight">
                          Detector P/S
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Tarjeta Aviso Familiar Rápido */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                        <HeartHandshake className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-extrabold text-emerald-950">
                          Aviso Familiar Rápido
                        </h3>
                        <p className="text-[11px] text-emerald-800 leading-tight">
                          Envía tu estado &ldquo;Estoy a salvo&rdquo; y GPS por WhatsApp o SMS.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQuickSafetyAlert()}
                      className="min-h-[42px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white text-xs font-extrabold shrink-0 shadow-2xs"
                    >
                      Avisar
                    </button>
                  </div>

                  {/* Atajo Demo Day */}
                  <div className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Prueba rápida (Modo Demo Day)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFlowMode('despues');
                          applyPostPreset('diagonal_x');
                          setStep(2);
                        }}
                        className="min-h-[46px] p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-left transition-all border border-slate-200"
                      >
                        <span className="block text-xs font-bold text-slate-900">
                          Simular Grieta X
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          Dictamen IA inmediato
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFlowMode('antes');
                          fillAllPreDemos();
                          setStep(2);
                        }}
                        className="min-h-[46px] p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-left transition-all border border-slate-200"
                      >
                        <span className="block text-xs font-bold text-slate-900">
                          Simular 3 Fotos
                        </span>
                        <span className="block text-[10px] text-slate-500">Resultado IA + ingeniero</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================== */}
              {/* FLUJO DESPUÉS (TRIAJE INMEDIATO CON IA ESTRUCTURAL)         */}
              {/* =========================================================== */}
              {flowMode === 'despues' && (
                <div className="space-y-4 pb-4">
                  <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-2">
                      <span className="text-red-700 uppercase tracking-wider flex items-center gap-1">
                        <BrainCircuit className="w-3.5 h-3.5" />
                        <span>Triaje IA Inmediato</span>
                      </span>
                      <span className="text-slate-500">Paso {step} de 4</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-full transition-colors ${
                            idx <= step ? 'bg-red-700' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {step === 1 && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-red-700 text-white text-xs font-bold flex items-center justify-center">
                            1
                          </span>
                          <h2 className="text-base font-extrabold text-slate-900">
                            Fotografía del daño visible
                          </h2>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Toma una foto clara de la grieta en el muro, columna o techo. La IA la
                          analiza en el servidor y cita la norma peruana que aplica.
                        </p>

                        {postImage ? (
                          <div className="space-y-2.5">
                            <ExplainablePhotoViewer
                              imageUrl={postImage}
                              annotationKey={postPresetType || 'custom'}
                              customBoxes={customAiBoxes}
                              badgeTitle="Detección Visual IA en Tiempo Real"
                            />
                            <div className="flex gap-2">
                              <label className="flex-1 min-h-[48px] cursor-pointer flex items-center justify-center text-xs font-extrabold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300">
                                Cambiar fotografía
                                <input
                                  type="file"
                                  accept="image/*"
                                  capture="environment"
                                  onChange={(e) => handleImageFile(e, 'post')}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setPostImage(null);
                                  setPostPresetType(null);
                                  setCustomAiBoxes(null);
                                                          }}
                                className="min-h-[48px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-500"
                              >
                                Quitar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-red-600 bg-slate-50 rounded-2xl p-7 cursor-pointer transition-colors">
                            <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center mb-2">
                              <Camera className="w-6 h-6" />
                            </div>
                            <span className="text-sm font-extrabold text-slate-900">
                              Abrir cámara o galería
                            </span>
                            <span className="text-[11px] text-slate-500 mt-1">
                              Formatos JPG, PNG o HEIC
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              onChange={(e) => handleImageFile(e, 'post')}
                              className="hidden"
                            />
                          </label>
                        )}

                        {postImage && (
                          <FotosExtra fotos={fotosExtra} setFotos={setFotosExtra} base={1} notify={notify} />
                        )}

                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <span className="block text-[11px] font-bold text-slate-500">
                            O elige una muestra técnica para probar:
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => applyPostPreset('diagonal_x')}
                              className={`min-h-[42px] px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                                postPresetType === 'diagonal_x'
                                  ? 'bg-red-700 text-white border-red-700'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              Grieta en X
                            </button>
                            <button
                              type="button"
                              onClick={() => applyPostPreset('short_column')}
                              className={`min-h-[42px] px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                                postPresetType === 'short_column'
                                  ? 'bg-red-700 text-white border-red-700'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              Columna corta
                            </button>
                            <button
                              type="button"
                              onClick={() => applyPostPreset('hairline')}
                              className={`min-h-[42px] px-2 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                                postPresetType === 'hairline'
                                  ? 'bg-green-700 text-white border-green-700'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              Fisura leve
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!postImage}
                        onClick={handleNextStep}
                        className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <span>Continuar a seguridad vital</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-red-700 text-white text-xs font-bold flex items-center justify-center">
                            2
                          </span>
                          <h2 className="text-base font-extrabold text-slate-900">
                            Verificación rápida en sitio
                          </h2>
                        </div>

                        <div className="rounded-2xl border-2 border-red-600 bg-red-50 p-3.5 space-y-2.5">
                          <div className="flex items-start gap-2.5">
                            <Flame className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
                            <div>
                              <span className="text-xs font-extrabold text-red-900 uppercase">
                                Seguridad Vital · Gas
                              </span>
                              <p className="text-xs text-red-950 font-semibold mt-0.5">
                                ¿Percibes olor a gas, silbido en tuberías o daño en el balón/medidor?
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPostAnswers((prev) => ({ ...prev, gasLeak: true }))
                              }
                              className={`min-h-[48px] rounded-xl font-extrabold text-xs border-2 transition-all ${
                                postAnswers.gasLeak
                                  ? 'bg-red-700 text-white border-red-800 shadow-xs'
                                  : 'bg-white text-red-800 border-red-300'
                              }`}
                            >
                              SÍ, HAY OLOR A GAS
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPostAnswers((prev) => ({ ...prev, gasLeak: false }))
                              }
                              className={`min-h-[48px] rounded-xl font-extrabold text-xs border-2 transition-all ${
                                !postAnswers.gasLeak
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-300'
                              }`}
                            >
                              NO / SIN OLOR
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <TactileToggleRow
                            label="¿Hay personas dentro de la vivienda?"
                            value={postAnswers.peopleInside}
                            onChange={(val) => setPostAnswers((prev) => ({ ...prev, peopleInside: val }))}
                          />
                          <TactileToggleRow
                            label="¿Algún muro está inclinado o una columna perdió concreto?"
                            value={postAnswers.wallTiltedOrColumnFailed}
                            onChange={(val) =>
                              setPostAnswers((prev) => ({
                                ...prev,
                                wallTiltedOrColumnFailed: val
                              }))
                            }
                          />
                          <TactileToggleRow
                            label="¿Observas grietas diagonales en forma de X o escalera?"
                            value={postAnswers.diagonalCracks}
                            onChange={(val) =>
                              setPostAnswers((prev) => ({ ...prev, diagonalCracks: val }))
                            }
                          />
                          <TactileToggleRow
                            label="¿Las puertas o ventanas quedaron trabadas tras el sismo?"
                            value={postAnswers.doorsJammed}
                            onChange={(val) =>
                              setPostAnswers((prev) => ({ ...prev, doorsJammed: val }))
                            }
                          />
                          <TactileToggleRow
                            label="¿Hay parapetos, vidrios o ladrillos sueltos por caer?"
                            value={postAnswers.looseFallingDebris}
                            onChange={(val) =>
                              setPostAnswers((prev) => ({
                                ...prev,
                                looseFallingDebris: val
                              }))
                            }
                          />
                        </div>
                      </div>

                      {errorAnalisis && (
                        <p role="alert" className="text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-xl p-3">
                          {errorAnalisis}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <BrainCircuit className="w-4 h-4" />
                        <span>Obtener dictamen IA inmediato</span>
                      </button>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-4">
                      <div className="relative w-16 h-16 mx-auto">
                        <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-red-700 animate-spin" />
                        <BrainCircuit className="w-7 h-7 text-red-700 absolute inset-0 m-auto" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-extrabold text-slate-900">
                          Agente Estructural IA Evaluando...
                        </h3>
                        <p className="text-xs text-slate-500">
                          Puede tardar unos segundos. Groq primero; si falla, Gemini.
                        </p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 text-left text-[11px] font-mono text-slate-600 space-y-1 border border-slate-200">
                        <div>1. Agente visión: describe el daño de la foto</div>
                        <div>2. Agente normas: elige normas del catálogo fijo</div>
                        <div>3. Prioridad 0–100 con fórmula fija</div>
                      </div>
                    </div>
                  )}

                  {step === 4 &&
                    (() => {
                      const result = resultadoDespues;
                      if (!result) return null;
                      const theme =
                        result.level === 'ROJO'
                          ? {
                              bg: 'bg-red-700',
                              border: 'border-red-800',
                              badge: 'SEMÁFORO ROJO · PELIGRO',
                              sub: 'Dictamen IA inmediato · Evacuar ahora',
                              icon: ShieldAlert
                            }
                          : result.level === 'AMBAR'
                          ? {
                              bg: 'bg-amber-600',
                              border: 'border-amber-700',
                              badge: 'SEMÁFORO ÁMBAR · PRECAUCIÓN',
                              sub: 'Dictamen IA inmediato · Acceso restringido',
                              icon: AlertTriangle
                            }
                          : {
                              bg: 'bg-green-700',
                              border: 'border-green-800',
                              badge: 'SEMÁFORO VERDE · HABITABLE',
                              sub: 'Dictamen IA inmediato · Sin daño grave visible',
                              icon: ShieldCheck
                            };
                      const StatusIcon = theme.icon;

                      const voiceSummaryText = `Atención. Resultado de triaje estructural: ${
                        result.headline
                      }. ${result.subtext} ${
                        result.hasGasAlert
                          ? 'Alerta máxima de fuga de gas detectada. No encienda fósforos ni interruptores eléctricos y evacúe inmediatamente.'
                          : ''
                      }`;

                      return (
                        <div className="space-y-3">
                          {result.hasGasAlert && (
                            <div className="bg-red-950 text-white rounded-2xl p-4 border-2 border-red-500 shadow-md space-y-3">
                              <div className="flex items-start gap-2.5">
                                <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shrink-0 animate-pulse">
                                  <Flame className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider bg-red-600 px-2 py-0.5 rounded">
                                    Alerta Máxima · Riesgo de Explosión
                                  </span>
                                  <h3 className="text-sm font-extrabold mt-1">
                                    FUGA DE GAS DETECTADA — EVACÚE DE INMEDIATO
                                  </h3>
                                  <p className="text-xs text-red-200 mt-0.5 leading-snug">
                                    No toque interruptores de luz, no use el celular dentro del
                                    inmueble ni encienda fuego.
                                  </p>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <a
                                  href="tel:116"
                                  className="min-h-[48px] py-2.5 px-3 rounded-xl bg-white text-red-900 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                                >
                                  <PhoneCall className="w-4 h-4" />
                                  <span>Bomberos 116</span>
                                </a>
                                <a
                                  href="tel:115"
                                  className="min-h-[48px] py-2.5 px-3 rounded-xl bg-red-800 border border-red-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
                                >
                                  <PhoneCall className="w-4 h-4" />
                                  <span>INDECI 115</span>
                                </a>
                              </div>
                            </div>
                          )}

                          <div
                            className={`${theme.bg} ${theme.border} border-2 rounded-2xl p-4 text-white shadow-sm space-y-3`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-black/25 px-2.5 py-1 rounded-full">
                                {theme.badge}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => speakGuidance(voiceSummaryText)}
                                  className="px-2 py-1 rounded-lg bg-black/25 hover:bg-black/40 text-white text-[10px] font-extrabold flex items-center gap-1"
                                >
                                  {isSpeaking ? (
                                    <>
                                      <VolumeX className="w-3.5 h-3.5" />
                                      <span>Detener voz</span>
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 className="w-3.5 h-3.5" />
                                      <span>Escuchar</span>
                                    </>
                                  )}
                                </button>
                                <span className="text-xs font-mono font-bold bg-black/25 px-2.5 py-1 rounded-full">
                                  Prioridad {result.priorityScore}/100
                                </span>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <StatusIcon className="w-8 h-8 shrink-0 mt-0.5" />
                              <div>
                                <h2 className="text-lg font-extrabold leading-tight">
                                  {result.headline}
                                </h2>
                                <p className="text-xs text-white/90 mt-0.5">{theme.sub}</p>
                              </div>
                            </div>
                          </div>

                          {(result.level === 'ROJO' || locationState.isCoastalTsunami) && (
                            <SafeEvacuationMapCard
                              zoneId={locationState.zoneId}
                              district={locationState.district}
                              isTsunamiZone={locationState.isCoastalTsunami}
                            />
                          )}

                          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                                <ScanSearch className="w-4 h-4 text-red-700" />
                                <span>Reporte Gráfico · Patología Detectada</span>
                              </span>
                              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                IA: {result.proveedor} · {lastGeneratedReport?.fotosEnviadas} fotos · {lastGeneratedReport?.segundos} s
                              </span>
                            </div>
                            <ExplainablePhotoViewer
                              imageUrl={postImage || TECHNICAL_SVGS.post_diagonal_x}
                              annotationKey={postPresetType || 'diagonal_x'}
                              customBoxes={customAiBoxes}
                              badgeTitle="Evidencia Gráfica del Dictamen"
                            />
                            {result.fotoSugerida && (
                              <p className="text-[11px] text-slate-600">
                                Foto que ayudaría al ingeniero: {result.fotoSugerida}
                              </p>
                            )}
                          </div>

                          <p className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-2xl p-3 leading-relaxed">
                            Resultado preliminar de IA. {lastGeneratedReport?.analisis?.guardado
                              ? 'Tu caso ya está en la cola del ingeniero, ordenado por prioridad. Con cuenta ves su revisión en "Mis reportes".'
                              : 'No llegó al panel del ingeniero; si el daño es grave, llama al 116 o al 115.'}
                          </p>

                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() => downloadReportTextFile(lastGeneratedReport, notify)}
                              className="w-full min-h-[50px] py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs"
                            >
                              <Download className="w-4 h-4 text-emerald-400" />
                              <span>Descargar Reporte Técnico ({lastGeneratedReport?.id})</span>
                            </button>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setQrReportModal(lastGeneratedReport)}
                                className="min-h-[48px] p-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-2xs"
                              >
                                <QrCode className="w-4 h-4 text-slate-700" />
                                <span>Ficha QR / PDF</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openQuickSafetyAlert(lastGeneratedReport)}
                                className="min-h-[48px] p-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-2xs"
                              >
                                <HeartHandshake className="w-4 h-4" />
                                <span>Estoy a salvo</span>
                              </button>
                            </div>
                          </div>

                          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                Desglose de Prioridad (0–100)
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                {locationState.district}
                              </span>
                            </div>
                            <div className="space-y-1.5 pt-1">
                              {result.breakdown.map((item, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between text-xs bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                                >
                                  <span className="text-slate-700">{item.label}</span>
                                  <span className="font-mono font-extrabold text-slate-900">
                                    {item.pts}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                              Protocolo de Acción Inmediata
                            </h3>
                            <ul className="space-y-2">
                              {result.immediateActions.map((act, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-slate-900 shrink-0 mt-0.5" />
                                  <span>{act}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                              <div className="flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-amber-400" />
                                <span>Sustento Técnico (RNE Perú / ATC-20)</span>
                              </div>
                              <span className="text-[10px] font-mono text-emerald-400">
                                Confianza {Math.round(result.confidence)}%
                              </span>
                            </div>
                            {result.citations.map((cite, idx) => (
                              <p
                                key={idx}
                                className="text-xs text-slate-200 leading-relaxed border-l-2 border-amber-400 pl-2.5"
                              >
                                {cite}
                              </p>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={resetToHome}
                            className="w-full min-h-[52px] py-3.5 px-4 rounded-2xl bg-slate-200 hover:bg-slate-300 active:scale-[0.99] text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
                          >
                            <X className="w-4 h-4" />
                            <span>Finalizar y volver al inicio</span>
                          </button>
                        </div>
                      );
                    })()}
                </div>
              )}

              {/* =========================================================== */}
              {/* FLUJO ANTES (ENVÍO AL BACKEND PARA INGENIERO CIP)           */}
              {/* =========================================================== */}
              {flowMode === 'antes' && (
                <div className="space-y-4 pb-4">
                  <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-2">
                      <span className="text-slate-900 uppercase tracking-wider flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-slate-700" />
                        <span>Evaluación Preventiva</span>
                      </span>
                      <span className="text-slate-500">Paso {step} de 4</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 rounded-full transition-colors ${
                            idx <= step ? 'bg-slate-900' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {step === 1 && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                              1
                            </span>
                            <h2 className="text-base font-extrabold text-slate-900">
                              3 fotos guiadas de tu casa
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={fillAllPreDemos}
                            className="text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg"
                          >
                            Auto-llenar demo
                          </button>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
La IA da un resultado preliminar al instante y un <strong>ingeniero civil</strong> lo
                          revisa después desde su panel.
                        </p>

                        <div className="space-y-2.5">
                          <GuidedSlotCard
                            stepNum={1}
                            title="Fachada completa (frontal)"
                            hint="Incluye pisos superiores, voladizos y parapetos"
                            image={preImages.facade}
                            annotationKey="pre_facade"
                            onFile={(e) => handleImageFile(e, 'facade')}
                            onDemo={() =>
                              setPreImages((prev) => ({
                                ...prev,
                                facade: TECHNICAL_SVGS.pre_facade
                              }))
                            }
                          />
                          <GuidedSlotCard
                            stepNum={2}
                            title="Muro portante y columna"
                            hint="Muestra el tipo de ladrillo y encuentro con viga"
                            image={preImages.wall}
                            annotationKey="pre_wall"
                            onFile={(e) => handleImageFile(e, 'wall')}
                            onDemo={() =>
                              setPreImages((prev) => ({ ...prev, wall: TECHNICAL_SVGS.pre_wall }))
                            }
                          />
                          <GuidedSlotCard
                            stepNum={3}
                            title="Techo / Losa aligerada"
                            hint="Enfoca viguetas, filtraciones o acero expuesto"
                            image={preImages.roof}
                            annotationKey="pre_roof"
                            onFile={(e) => handleImageFile(e, 'roof')}
                            onDemo={() =>
                              setPreImages((prev) => ({ ...prev, roof: TECHNICAL_SVGS.pre_roof }))
                            }
                          />
                        </div>

                        <FotosExtra fotos={fotosExtra} setFotos={setFotosExtra} base={3} notify={notify} />
                      </div>

                      <button
                        type="button"
                        disabled={!preImages.facade || !preImages.wall || !preImages.roof}
                        onClick={handleNextStep}
                        className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <span>Continuar a datos constructivos</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-3">
                      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                            2
                          </span>
                          <h2 className="text-base font-extrabold text-slate-900">
                            Ficha constructiva para el Ingeniero
                          </h2>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">
                            ¿La vivienda fue autoconstruida sin planos estructurales?
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreAnswers((prev) => ({ ...prev, selfBuilt: true }))
                              }
                              className={`min-h-[48px] rounded-xl text-xs font-extrabold border-2 transition-all ${
                                preAnswers.selfBuilt
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              Sí, autoconstruida
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPreAnswers((prev) => ({ ...prev, selfBuilt: false }))
                              }
                              className={`min-h-[48px] rounded-xl text-xs font-extrabold border-2 transition-all ${
                                !preAnswers.selfBuilt
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                            >
                              Con planos / ingeniero
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">
                            Material principal en muros del 1er piso
                          </label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { id: 'kingkong', label: 'King Kong' },
                              { id: 'pandereta', label: 'Pandereta' },
                              { id: 'adobe', label: 'Adobe / Otro' }
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setPreAnswers((prev) => ({ ...prev, brickType: opt.id }))
                                }
                                className={`min-h-[48px] px-2 rounded-xl text-xs font-extrabold border-2 transition-all ${
                                  preAnswers.brickType === opt.id
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700">
                            Número de pisos construidos
                          </label>
                          <div className="grid grid-cols-4 gap-1.5">
                            {['1', '2', '3', '4+'].map((fl) => (
                              <button
                                key={fl}
                                type="button"
                                onClick={() => setPreAnswers((prev) => ({ ...prev, floors: fl }))}
                                className={`min-h-[46px] rounded-xl text-xs font-extrabold border-2 transition-all ${
                                  preAnswers.floors === fl
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                {fl}
                              </button>
                            ))}
                          </div>
                        </div>

                        <TactileToggleRow
                          label="¿El terreno es arenoso, relleno o está en ladera/cerro?"
                          value={preAnswers.softSoil}
                          onChange={(val) => setPreAnswers((prev) => ({ ...prev, softSoil: val }))}
                        />

                        {[
                          {
                            k: 'antiguedad',
                            label: '¿Hace cuántos años se construyó?',
                            opts: [['menos_10', '< 10'], ['10_a_30', '10 a 30'], ['mas_30', '> 30'], ['no_se', 'No sé']]
                          },
                          {
                            k: 'ampliaciones',
                            label: '¿Se agregaron pisos o ambientes sin ingeniero?',
                            opts: [['si', 'Sí'], ['no', 'No'], ['no_se', 'No sé']]
                          }
                        ].map(({ k, label, opts }) => (
                          <div key={k} className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700">{label}</label>
                            <div className={`grid gap-1.5 ${opts.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
                              {opts.map(([v, txt]) => (
                                <button
                                  key={v}
                                  type="button"
                                  onClick={() => setPreAnswers((prev) => ({ ...prev, [k]: v }))}
                                  className={`min-h-[46px] px-1 rounded-xl text-xs font-extrabold border-2 transition-all ${
                                    preAnswers[k] === v
                                      ? 'bg-slate-900 text-white border-slate-900'
                                      : 'bg-slate-50 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {txt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}

                        <FotosExtra
                          fotos={planos}
                          setFotos={setPlanos}
                          base={0}
                          max={3}
                          notify={notify}
                          titulo="Planos de la casa (opcional)"
                          boton="Subir planos"
                          nota="Si tienes planos, sube una foto o captura de cada hoja. Solo los ve el ingeniero; la IA no los usa."
                        />
                      </div>

                      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-950">
                        <UserCheck className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                        <p className="leading-relaxed text-[11px]">
                          <strong>Qué pasa al enviar:</strong> la IA revisa tus 3 fotos y te da un
                          resultado preliminar con las normas que aplican. Luego un <strong>ingeniero
                          civil</strong> lo revisa en su panel y puede corregirlo.
                        </p>
                      </div>

                      {errorAnalisis && (
                        <p role="alert" className="text-xs font-semibold text-red-800 bg-red-50 border border-red-200 rounded-xl p-3">
                          {errorAnalisis}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Analizar y enviar al ingeniero</span>
                      </button>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-4">
                      <div className="w-14 h-14 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin mx-auto" />
                      <div className="space-y-1">
                        <h3 className="text-base font-extrabold text-slate-900">
                          Analizando tu vivienda...
                        </h3>
                        <p className="text-xs text-slate-500">
                          La IA revisa tus fotos y elige las normas del catálogo. Puede tardar unos segundos.
                        </p>
                      </div>
                    </div>
                  )}

                  {step === 4 &&
                    (() => {
                      const currentReport =
                        savedReports.find((r) => r.id === lastGeneratedReport?.id) ||
                        lastGeneratedReport;
                      const isSigned = Boolean(currentReport?.engineerReview);

                      return (
                        <div className="space-y-3">
                          <div
                            className={`rounded-2xl p-4 text-white shadow-sm space-y-2 border-2 ${
                              isSigned
                                ? 'bg-emerald-800 border-emerald-900'
                                : 'bg-slate-900 border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
{isSigned ? 'Revisado por un ingeniero' : 'Resultado preliminar de IA'}
                              </span>
                              <span className="text-xs font-mono font-bold text-amber-300">
                                {currentReport?.id}
                              </span>
                            </div>
                            <h2 className="text-base font-extrabold leading-snug">
                              {currentReport?.title}
                            </h2>
                            <p className="text-xs text-slate-200 leading-relaxed">
                              {currentReport?.analisis?.guardado
                                ? 'Tu caso está en la cola del ingeniero. Con cuenta ves su revisión en "Mis reportes".'
                                : 'No llegó al panel del ingeniero: guárdalo o vuelve a intentarlo.'}
                            </p>
                          </div>

                          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                                Seguimiento
                              </h3>
                              <span className="text-[10px] font-mono text-slate-500">
                                Prioridad {currentReport?.score}/100
                              </span>
                            </div>

                            <ReviewTimeline stage={currentReport?.reviewStage || 1} />

                            <div className="pt-1 border-t border-slate-100 space-y-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                                <ScanSearch className="w-3.5 h-3.5 text-slate-700" />
                                <span>
                                  {currentReport?.fotosEnviadas} fotos analizadas por {currentReport?.analisis?.proveedor} en{' '}
                                  {currentReport?.segundos} s · las 3 guiadas:
                                </span>
                              </span>
                              <div className="grid grid-cols-3 gap-1.5">
                                {[
                                  {
                                    key: 'pre_facade',
                                    title: '1. Fachada',
                                    img:
                                      currentReport?.preImagesSnapshot?.facade ||
                                      TECHNICAL_SVGS.pre_facade
                                  },
                                  {
                                    key: 'pre_wall',
                                    title: '2. Muros',
                                    img:
                                      currentReport?.preImagesSnapshot?.wall ||
                                      TECHNICAL_SVGS.pre_wall
                                  },
                                  {
                                    key: 'pre_roof',
                                    title: '3. Losa',
                                    img:
                                      currentReport?.preImagesSnapshot?.roof ||
                                      TECHNICAL_SVGS.pre_roof
                                  }
                                ].map((thumb) => (
                                  <div
                                    key={thumb.key}
                                    className="rounded-lg border border-slate-200 overflow-hidden bg-slate-900"
                                  >
                                    <ExplainablePhotoViewer
                                      imageUrl={thumb.img}
                                      annotationKey={thumb.key}
                                      compact
                                    />
                                    <span className="block text-[9px] font-bold text-center text-slate-700 bg-slate-50 py-1">
                                      {thumb.title}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {!isSigned && currentReport?.analisis && (
                              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                                <p className="text-xs text-slate-800 leading-relaxed">
                                  {currentReport.analisis.por_que}
                                </p>
                                {currentReport.analisis.recomendaciones?.length > 0 && (
                                  <div className="space-y-1.5">
                                    <span className="text-[11px] font-extrabold uppercase text-slate-700 block">
                                      Qué puedes hacer
                                    </span>
                                    {currentReport.analisis.recomendaciones.map((rec) => (
                                      <div key={rec.problema} className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-[11px]">
                                        <span className="font-extrabold text-slate-900 block">
                                          {rec.problema} <span className="font-semibold text-slate-500">(costo {rec.costo})</span>
                                        </span>
                                        <span className="text-slate-700">{rec.que_hacer}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {currentReport.analisis.normas?.length > 0 && (
                                  <p className="text-[11px] text-slate-500">
                                    Normas: {currentReport.analisis.normas.map((n) => `${n.norma} (${n.tema})`).join(' · ')}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          {isSigned && (
                            <div className="bg-emerald-50 border-2 border-emerald-600 rounded-2xl p-4 space-y-3">
                              <div className="flex items-center gap-2">
                                <FileCheck2 className="w-5 h-5 text-emerald-800 shrink-0" />
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase text-emerald-800 block">
                                    Respuesta Oficial del Ingeniero
                                  </span>
                                  <h4 className="text-xs font-extrabold text-slate-900">
                                    {currentReport.engineerReview.verdict}
                                  </h4>
                                </div>
                              </div>

                              <p className="text-xs text-slate-800 bg-white p-3 rounded-xl border border-emerald-200 leading-relaxed">
                                {currentReport.engineerReview.notes}
                              </p>

                              <div className="space-y-2">
                                <span className="text-[11px] font-extrabold uppercase text-emerald-950 block">
                                  Plan de Reforzamiento Recomendado:
                                </span>
                                {currentReport.engineerReview.actionPlan.map((act, i) => (
                                  <div
                                    key={i}
                                    className="bg-white rounded-xl p-3 border border-emerald-200 space-y-1"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[10px] font-extrabold uppercase bg-slate-900 text-white px-2 py-0.5 rounded">
                                        {act.priority}
                                      </span>
                                      <span className="text-[11px] font-extrabold text-slate-700">
                                        Costo: {act.cost}
                                      </span>
                                    </div>
                                    <p className="text-xs font-extrabold text-slate-900">
                                      {act.title}
                                    </p>
                                    <p className="text-[11px] text-slate-600">{act.detail}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() => downloadReportTextFile(currentReport, notify)}
                              className="w-full min-h-[50px] py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xs"
                            >
                              <Download className="w-4 h-4 text-emerald-400" />
                              <span>
Descargar reporte (.txt)
                              </span>
                            </button>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => setQrReportModal(currentReport)}
                                className="min-h-[48px] p-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 font-extrabold text-xs flex items-center justify-center gap-1.5"
                              >
                                <QrCode className="w-4 h-4 text-slate-700" />
                                <span>Ficha QR / PDF</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveTab('reportes');
                                  setFlowMode('home');
                                }}
                                className="min-h-[48px] p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 font-extrabold text-xs flex items-center justify-center gap-1.5"
                              >
                                <ClipboardList className="w-4 h-4 text-slate-700" />
                                <span>Ver en Historial</span>
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={resetToHome}
                            className="w-full min-h-[52px] py-3.5 px-4 rounded-2xl bg-slate-200 hover:bg-slate-300 active:scale-[0.99] text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
                          >
                            <X className="w-4 h-4" />
                            <span>Finalizar y volver al inicio</span>
                          </button>
                        </div>
                      );
                    })()}
                </div>
              )}
            </>
          )}

          {/* =============================================================== */}
          {/* PESTAÑA 2: SISMOS (ACELERÓMETRO + NOTIFICACIONES + MODO PÁNICO) */}
          {/* =============================================================== */}
          {activeTab === 'sismo' && (
            <div className="space-y-4 pb-4">
              <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                      <Activity className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                        DeviceMotion API · Sensor Local
                      </span>
                      <h2 className="text-base font-extrabold leading-tight">
                        Detector Sísmico en Mesa
                      </h2>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-full ${
                      sensorActive
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {sensorActive ? 'ESCUCHANDO' : 'EN PAUSA'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Deja el celular quieto sobre una mesa por la noche. Si el acelerómetro detecta
                  vibración <strong>sostenida (2 s, pico &gt; 2.4 m/s²)</strong>, lanza una{' '}
                  <strong>notificación externa</strong> y abre el <strong>Modo Pánico</strong>.
                </p>

                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400">ACELERACIÓN NETA (m/s²)</span>
                    <span
                      className={`font-extrabold ${
                        accelMetrics.magnitude > 2.4 ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {accelMetrics.magnitude.toFixed(2)} m/s²
                    </span>
                  </div>

                  <div className="h-12 flex items-end gap-1 pt-2 border-b border-slate-800/80">
                    {accelMetrics.history.map((val, idx) => (
                      <div
                        key={idx}
                        style={{ height: `${Math.max(8, (val / 36) * 100)}%` }}
                        className={`flex-1 rounded-t-xs transition-all duration-150 ${
                          val > 22
                            ? 'bg-red-500'
                            : val > 12
                            ? 'bg-amber-400'
                            : sensorActive
                            ? 'bg-emerald-400'
                            : 'bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-400 pt-0.5">
                    <span>X: {accelMetrics.x}</span>
                    <span>Y: {accelMetrics.y}</span>
                    <span>Z: {accelMetrics.z}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={toggleSensor}
                    className={`min-h-[48px] py-2.5 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                      sensorActive
                        ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-600'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {sensorActive ? (
                      <>
                        <span className="w-3 h-3 rounded-xs bg-white inline-block" />
                        <span>Pausar Sensor</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Activar Sensor</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={simulateWavePS}
                    className="min-h-[48px] py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Waves className="w-4 h-4" />
                    <span>Simular Sismo P/S</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-900">
                      Notificaciones Fuera de la App (Lockscreen)
                    </h3>
                    <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                      Permite que la alerta sísmica aparezca en la barra superior del celular aunque
                      estés en otra pantalla.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-bold text-slate-600">
                    Estado:{' '}
                    <strong
                      className={
                        notifPermission === 'granted' ? 'text-emerald-700' : 'text-amber-700'
                      }
                    >
                      {notifPermission === 'granted'
                        ? 'Permitidas'
                        : notifPermission === 'denied'
                        ? 'Bloqueadas en navegador'
                        : 'Sin autorizar'}
                    </strong>
                  </span>

                  <button
                    type="button"
                    onClick={requestExternalNotifications}
                    className="min-h-[40px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold"
                  >
                    {notifPermission === 'granted' ? 'Probar Alerta' : 'Autorizar Avisos'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerSeismicPanicAlert('Apertura Manual Modo Pánico')}
                className="w-full min-h-[68px] rounded-2xl bg-red-700 hover:bg-red-800 active:scale-[0.99] text-white p-4 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-11 h-11 rounded-xl bg-black/25 flex items-center justify-center shrink-0">
                    <Siren className="w-6 h-6 text-white animate-pulse" />
                  </div>
                  <div>
                    <span className="block text-sm font-extrabold">
                      Abrir Modo Pánico / Supervivencia
                    </span>
                    <span className="block text-[11px] text-red-100">
                      Silbato 3.15 kHz, linterna máxima, guía de voz y cronómetro
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 shrink-0" />
              </button>
            </div>
          )}

          {/* =============================================================== */}
          {/* PESTAÑA 3: MIS REPORTES Y DICTÁMENES                           */}
          {/* =============================================================== */}
          {activeTab === 'reportes' && (
            <div className="space-y-3 pb-4">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Mis Reportes y Dictámenes
                  </h2>
                  <p className="text-xs text-slate-500">
                    Guardados en este celular. Con cuenta ves la revisión del ingeniero
                  </p>
                </div>
                <span className="text-xs font-bold bg-slate-200 text-slate-800 px-2.5 py-1 rounded-full">
                  {savedReports.length}
                </span>
              </div>

              {savedReports.length === 0 && (
                <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded-2xl p-4">
                  Aún no hay reportes en este celular.
                </p>
              )}

              {savedReports.map((rep) => {
                const isExpanded = expandedReportId === rep.id;
                const badgeColor =
                  rep.semaphore === 'ROJO'
                    ? 'bg-red-700 text-white'
                    : rep.semaphore === 'AMBAR'
                    ? 'bg-amber-600 text-white'
                    : 'bg-green-700 text-white';

                return (
                  <div
                    key={rep.id}
                    className={`bg-white rounded-2xl p-4 border shadow-2xs space-y-2.5 transition-all ${
                      rep.isUnreadResponse
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div
                      onClick={() => {
                        setExpandedReportId(isExpanded ? null : rep.id);
                        if (rep.isUnreadResponse) {
                          setSavedReports((prev) =>
                            prev.map((item) =>
                              item.id === rep.id ? { ...item, isUnreadResponse: false } : item
                            )
                          );
                        }
                      }}
                      className="cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${badgeColor}`}
                          >
                            {rep.semaphore}
                          </span>
                          <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                            {rep.type === 'DESPUÉS' ? 'Después' : 'Antes'}
                          </span>
                          {rep.isUnreadResponse && (
                            <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                              Nueva Respuesta
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
                          <span>{rep.id}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-600" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-600" />
                          )}
                        </div>
                      </div>

                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                        {rep.title}
                      </h3>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {rep.district} · {rep.factorS}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                        <span className="text-slate-500">{rep.date}</span>
                        <span className="font-bold text-slate-700 truncate max-w-[190px]">
                          {rep.status}
                        </span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-2 border-t border-slate-100 space-y-3">
                        {rep.type === 'ANTES' && (
                          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-700 block">
                              Estado de la revisión
                            </span>
                            <ReviewTimeline stage={rep.reviewStage || 1} />

                          </div>
                        )}

                        {rep.revisionIngeniero && (
                          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
                            <p className="font-extrabold">
                              Revisado por el ingeniero
                              {rep.revisionIngeniero.nivel ? ` · nivel ${rep.revisionIngeniero.nivel}` : ''}
                            </p>
                            {rep.revisionIngeniero.nota && <p className="leading-relaxed">{rep.revisionIngeniero.nota}</p>}
                          </div>
                        )}

                        {rep.engineerReview && (
                          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-2">
                            <div className="flex items-center gap-1.5 text-emerald-900">
                              <FileCheck2 className="w-4 h-4 shrink-0" />
                              <span className="text-xs font-extrabold">
                                {rep.engineerReview.engineerName} ({rep.engineerReview.cipCode})
                              </span>
                            </div>
                            <p className="text-xs text-slate-800 leading-relaxed">
                              {rep.engineerReview.notes}
                            </p>
                            <div className="space-y-1.5 pt-1">
                              {rep.engineerReview.actionPlan.map((a, idx) => (
                                <div
                                  key={idx}
                                  className="bg-white rounded-lg p-2 border border-emerald-200 text-[11px]"
                                >
                                  <span className="font-extrabold text-slate-900 block">
                                    {a.priority}: {a.title} ({a.cost})
                                  </span>
                                  <span className="text-slate-600">{a.detail}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {!rep.engineerReview && (
                          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl p-3 leading-relaxed">
                            {rep.summary}
                          </p>
                        )}

                        {rep.type === 'DESPUÉS' && rep.evidenceImg && (
                          <ExplainablePhotoViewer
                            imageUrl={rep.evidenceImg}
                            annotationKey={rep.detectionKey || 'diagonal_x'}
                            customBoxes={rep.customBoxes}
                            badgeTitle="Evidencia Gráfica Analizada por IA"
                          />
                        )}

                        {rep.type === 'ANTES' && rep.preImagesSnapshot && (
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { key: 'pre_facade', label: 'Fachada', img: rep.preImagesSnapshot.facade },
                              { key: 'pre_wall', label: 'Muros', img: rep.preImagesSnapshot.wall },
                              { key: 'pre_roof', label: 'Techo', img: rep.preImagesSnapshot.roof }
                            ].map((item) => (
                              <div
                                key={item.key}
                                className="rounded-lg border border-slate-200 overflow-hidden bg-white"
                              >
                                <ExplainablePhotoViewer
                                  imageUrl={item.img}
                                  annotationKey={item.key}
                                  compact
                                />
                                <span className="block text-[9px] font-bold text-center text-slate-700 py-0.5 bg-slate-50">
                                  {item.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <button
                            type="button"
                            onClick={() => downloadReportTextFile(rep, notify)}
                            className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Descargar Reporte ({rep.id})</span>
                          </button>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setQrReportModal(rep)}
                              className="min-h-[44px] py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 font-extrabold text-xs flex items-center justify-center gap-1.5"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Ficha QR / PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openQuickSafetyAlert(rep)}
                              className="min-h-[44px] py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
                            >
                              <HeartHandshake className="w-3.5 h-3.5" />
                              <span>Aviso Familiar</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* =============================================================== */}
          {/* PESTAÑA 4: EMERGENCIA (MAPA PUNTOS SEGUROS + LÍNEAS + MOCHILA)   */}
          {/* =============================================================== */}
          {activeTab === 'emergencia' && (
            <div className="space-y-4 pb-4">
              <SafeEvacuationMapCard
                zoneId={locationState.zoneId}
                district={locationState.district}
                isTsunamiZone={locationState.isCoastalTsunami}
              />

              <button
                type="button"
                onClick={() => openQuickSafetyAlert()}
                className="w-full min-h-[60px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white p-3.5 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-extrabold">
                      Enviar &ldquo;Estoy a salvo&rdquo;
                    </span>
                    <span className="block text-[11px] text-emerald-100">
                      Comparte tu ubicación GPS y estado por WhatsApp/SMS
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 shrink-0" />
              </button>

              <div className="bg-red-700 text-white rounded-2xl p-4 space-y-2 shadow-sm">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  <h2 className="text-base font-extrabold">Líneas de Emergencia Perú</h2>
                </div>
                <p className="text-xs text-red-100 leading-relaxed">
                  En sismos de gran magnitud prioriza mensajes de texto (SMS) o el 119 para no
                  saturar las redes móviles.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { num: '116', name: 'Bomberos', desc: 'Rescate y fugas de gas' },
                  { num: '115', name: 'INDECI', desc: 'Defensa Civil y triaje' },
                  { num: '105', name: 'Policía PNP', desc: 'Seguridad y orden' },
                  { num: '106', name: 'SAMU', desc: 'Ambulancia médica' }
                ].map((line) => (
                  <a
                    key={line.num}
                    href={`tel:${line.num}`}
                    className="min-h-[82px] bg-white hover:bg-slate-100 active:scale-95 transition-all rounded-2xl p-3.5 border border-slate-200 shadow-2xs flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-extrabold text-red-700">{line.num}</span>
                      <PhoneCall className="w-4 h-4 text-slate-400" />
                    </div>
                    <div>
                      <span className="block text-xs font-extrabold text-slate-900">
                        {line.name}
                      </span>
                      <span className="block text-[10px] text-slate-500">{line.desc}</span>
                    </div>
                  </a>
                ))}
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                    Mochila de Emergencia INDECI
                  </h3>
                  <span className="text-[11px] font-bold text-slate-500">
                    {Object.values(emergencyBag).filter(Boolean).length}/6 listos
                  </span>
                </div>
                <div className="space-y-1.5">
                  {[
                    { key: 'agua', label: 'Agua embotellada (2 litros por persona)' },
                    { key: 'radio', label: 'Radio portátil a pilas y repuestos' },
                    { key: 'linterna', label: 'Linterna LED (no usar velas ni fósforos)' },
                    { key: 'botiquin', label: 'Botiquín de primeros auxilios y medicinas' },
                    { key: 'silbato', label: 'Silbato de emergencia para ubicación' },
                    { key: 'documentos', label: 'Copia de DNI y ficha QR de vivienda' }
                  ].map((item) => {
                    const checked = emergencyBag[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setEmergencyBag((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                        }
                        className="w-full min-h-[46px] flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-left transition-colors"
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-green-700 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            checked ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Barra de Navegación Inferior Persistente (4 Pestañas) */}
        <nav className="bg-white border-t border-slate-200 px-1.5 py-2 grid grid-cols-4 gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('inicio')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'inicio'
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold">Inicio</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sismo')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors relative ${
              activeTab === 'sismo'
                ? 'bg-amber-600 text-white'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <div className="relative">
              <Activity className="w-5 h-5" />
              {sensorActive && (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white absolute -top-0.5 -right-1 animate-pulse" />
              )}
            </div>
            <span className="text-[10px] font-bold">Sismo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reportes')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors relative ${
              activeTab === 'reportes'
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <div className="relative">
              <ClipboardList className="w-5 h-5" />
              {unreadEngineerCount > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white absolute -top-0.5 -right-1" />
              )}
            </div>
            <span className="text-[10px] font-bold">Reportes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('emergencia')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'emergencia'
                ? 'bg-red-700 text-white'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <PhoneCall className="w-5 h-5" />
            <span className="text-[10px] font-bold">Emergencia</span>
          </button>
        </nav>

        {/* Modales y Superposiciones (src/components/modals/) */}
        {panicModeActive && (
          <PanicModeOverlay
            district={locationState.district}
            elapsedSec={quakeElapsedSec}
            flashlightScreen={linternaEncendida}
            onToggleFlashlight={alternarLinterna}
            whistleActive={whistleActive}
            onToggleWhistle={toggleWhistle}
            onSpeakGuidance={() =>
              speakGuidance(
                'Mantén la calma. Aléjate de ventanas y muros de ladrillo pandereta. Ubícate junto a una columna o viga estructural.'
              )
            }
            onClose={() => setPanicModeActive(false)}
            onGoToPostTriage={() => {
              setPanicModeActive(false);
              setActiveTab('inicio');
              handleStartFlowWithLocationCheck('despues');
            }}
            onOpenSafetyAlert={() => {
              setPanicModeActive(false);
              openQuickSafetyAlert();
            }}
          />
        )}

        {showLocationModal && (
          <LocationConsentModal
            isLocatingGPS={isLocatingGPS}
            onAuthorizeGPS={handleAuthorizeDeviceGPS}
            onSelectDemoZone={handleSelectDemoZone}
            onSkip={handleSkipLocation}
            onClose={() => setShowLocationModal(false)}
          />
        )}

        <TechnicalQRModal
          report={qrReportModal}
          onDownload={() => downloadReportTextFile(qrReportModal, notify)}
          onPrint={() => {
            notify('Abriendo diálogo de impresión PDF...');
            setTimeout(() => window.print(), 300);
          }}
          onClose={() => setQrReportModal(null)}
        />

        <QuickSafetyModal
          safetyModalData={safetyModalData}
          choice={safetyMessageChoice}
          onSelectChoice={setSafetyMessageChoice}
          shareText={buildSafetyShareText()}
          onCopy={handleCopySafetyText}
          onClose={() => setSafetyModalData(null)}
        />
      </div>
    </div>
  );
}
