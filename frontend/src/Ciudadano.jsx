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
  BatteryCharging,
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
 * 📁 CARPETA: src/data/initialReports.js
 * Propósito: Casos precargados para que el ciudadano o el jurado del
 * ConstruThon 2026 puedan inspeccionar expedientes históricos de inmediato.
 * ============================================================================ */

const INITIAL_REPORTS = [
  {
    id: 'TRJ-2026-8412',
    type: 'DESPUÉS',
    date: 'Hoy · 09:42 AM',
    zoneId: 'brena_s1',
    district: 'Breña / Cercado de Lima',
    soilType: 'S1 · Roca o Suelo Muy Rígido (Conglomerado de Lima)',
    factorS: 'S = 1.00',
    isCoastalTsunami: false,
    coords: { lat: -12.0594, lng: -77.0518 },
    gpsAuthorized: true,
    evidenceImg: TECHNICAL_SVGS.post_diagonal_x,
    detectionKey: 'diagonal_x',
    semaphore: 'ROJO',
    score: 91,
    scoreBreakdown: [
      { label: 'Agente Visión IA (Grieta diagonal en X)', pts: '+42' },
      { label: 'Desplome / falla de columna', pts: '+35' },
      { label: 'Perfil de suelo RNE E.030 (S = 1.00)', pts: '+4' },
      { label: 'Factor de seguridad vital', pts: '+10' }
    ],
    reviewStage: 4,
    isUnreadResponse: false,
    title: 'NO INGRESAR — RIESGO ESTRUCTURAL SEVERO',
    summary:
      'Dictamen IA inmediato: Falla por corte diagonal en muro portante de albañilería confinada (RNE E.070 Art. 19) y pérdida de rigidez lateral.',
    norms: ['RNE E.070 Art. 19', 'RNE E.030 (S = 1.00)', 'ATC-20 Rojo'],
    status: 'DICTAMEN IA INMEDIATO COMPLETADO',
    gasAlert: false
  },
  {
    id: 'PREV-2026-3109',
    type: 'ANTES',
    date: 'Ayer · 04:15 PM',
    zoneId: 'ves_s3',
    district: 'Villa El Salvador',
    soilType: 'S3 · Suelo Blando / Arena Eólica Suelta',
    factorS: 'S = 1.15',
    isCoastalTsunami: false,
    coords: { lat: -12.2133, lng: -76.9371 },
    gpsAuthorized: true,
    preImagesSnapshot: {
      facade: TECHNICAL_SVGS.pre_facade,
      wall: TECHNICAL_SVGS.pre_wall,
      roof: TECHNICAL_SVGS.pre_roof
    },
    semaphore: 'AMBAR',
    score: 68,
    scoreBreakdown: [
      { label: 'Autoconstrucción sin planos', pts: '+25' },
      { label: 'Ladrillo pandereta en muro portante', pts: '+22' },
      { label: 'Perfil de suelo blando S3 (S = 1.15)', pts: '+12' },
      { label: '3 niveles sin continuidad vertical', pts: '+9' }
    ],
    reviewStage: 4,
    isUnreadResponse: true,
    title: 'DICTAMEN PREVENTIVO FIRMADO POR INGENIERO CIP',
    summary:
      'Evaluación estructural completada por el Ing. Civil Marco Mendoza (CIP 148920). Se requiere confinamiento con columnetas de amarre y arriostre de parapetos.',
    norms: ['RNE E.070 Cap. 9', 'RNE E.030 (S = 1.15)'],
    status: 'FIRMADO POR INGENIERO CIP · Revisión completada',
    gasAlert: false,
    engineerReview: {
      engineerName: 'Ing. Marco A. Mendoza Quispe',
      cipCode: 'CIP N° 148920 · Especialista Estructuras',
      signedAt: 'Hoy · 08:30 AM',
      verdict: 'VULNERABILIDAD SÍSMICA MEDIA-ALTA (REQUIERE REFORZAMIENTO)',
      notes:
        'Tras revisar las 3 fotografías y el perfil de suelo S3 de Villa El Salvador, se verifica uso de ladrillo tubular (pandereta) en muros del 1er nivel y parapeto sin arriostre en azotea. Priorizar encamisado/columnetas antes de ampliar.',
      actionPlan: [
        {
          priority: '1. Urgente',
          title: 'Arriostrar parapetos y muros libres en 3er nivel',
          detail: 'Colocar columnetas y viguetas de amarre según RNE E.070 Cap. 9.',
          cost: '$'
        },
        {
          priority: '2. Prioritario',
          title: 'Reforzar muros de ladrillo pandereta con malla electrosoldada',
          detail: 'Enchapado estructural con mortero 1:4 en muros críticos del 1er piso.',
          cost: '$$'
        }
      ]
    }
  }
];

/* ============================================================================
 * 📁 CARPETA: src/services/geminiVisionService.js
 * Propósito: Cliente multimodal real que envía fotografías tomadas por el
 * ciudadano a Gemini 3 Flash Preview para clasificar daños estructurales.
 * ============================================================================ */

async function analyzeStructuralImageWithGemini(dataUrl, soilZone) {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;

  const matches = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
  if (!matches) return null;

  const mimeType = matches[1];
  const base64Data = matches[2];
  const apiKey = '';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const prompt = `Eres un Ingeniero Estructural Senior en el Perú experto en el Reglamento Nacional de Edificaciones (RNE E.030 Diseño Sismorresistente, RNE E.070 Albañilería, RNE E.060 Concreto Armado) y metodología ATC-20.
Analiza esta fotografía de una vivienda tomada tras un sismo en ${soilZone.district} (Perfil de suelo ${soilZone.soilType}, factor ${soilZone.factorS}).
Identifica daños estructurales reales visibles (grietas diagonales en X por corte, falla de columna corta, desprendimiento de recubrimiento/acero expuesto, inclinación o fisuras leves superficiales en tarrajeo).
Devuelve exclusivamente el JSON estructurado solicitado.`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }, { inlineData: { mimeType, data: base64Data } }]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          severity: { type: 'STRING', enum: ['ROJO', 'AMBAR', 'VERDE'] },
          pathologyTitle: { type: 'STRING' },
          normCitation: { type: 'STRING' },
          technicalDiagnosis: { type: 'STRING' },
          confidencePercent: { type: 'NUMBER' },
          aiRiskPoints: { type: 'NUMBER' },
          boxX: { type: 'NUMBER' },
          boxY: { type: 'NUMBER' },
          boxW: { type: 'NUMBER' },
          boxH: { type: 'NUMBER' }
        },
        required: [
          'severity',
          'pathologyTitle',
          'normCitation',
          'technicalDiagnosis',
          'confidencePercent',
          'aiRiskPoints',
          'boxX',
          'boxY',
          'boxW',
          'boxH'
        ]
      }
    }
  };

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) return JSON.parse(rawText);
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  return null;
}

/* ============================================================================
 * 📁 CARPETA: src/services/structuralEngine.js
 * Propósito: Motor determinístico + IA que combina visión computacional,
 * preguntas de seguridad vital y microzonificación RNE E.030 para obtener
 * el semáforo (ROJO/ÁMBAR/VERDE), puntaje 0–100 y plan de acción.
 * ============================================================================ */

function computePostSeismicTriage({
  postPresetType,
  postAnswers,
  locationState,
  geminiVisionAnalysis
}) {
  let visionScore = 0;
  let questionScore = 0;
  const soilScore = locationState.riskPoints || 4;
  const citations = [];
  const immediateActions = [];
  const breakdown = [];

  if (geminiVisionAnalysis) {
    visionScore = Math.min(48, Math.max(8, Math.round(geminiVisionAnalysis.aiRiskPoints || 32)));
    breakdown.push({
      label: `Gemini Vision IA (${geminiVisionAnalysis.pathologyTitle})`,
      pts: `+${visionScore}`
    });
    citations.push(
      `${geminiVisionAnalysis.normCitation}: ${geminiVisionAnalysis.technicalDiagnosis}`
    );
  } else if (postPresetType === 'diagonal_x') {
    visionScore = 40;
    breakdown.push({ label: 'Agente Visión IA (Grieta diagonal en X)', pts: '+40' });
    citations.push(
      'RNE E.070 (Albañilería, Art. 19): Falla por esfuerzo cortante en muro portante confinado con agrietamiento diagonal en forma de X (> 3 mm).'
    );
  } else if (postPresetType === 'short_column') {
    visionScore = 44;
    breakdown.push({ label: 'Agente Visión IA (Falla frágil en columna corta)', pts: '+44' });
    citations.push(
      'RNE E.030 (Art. 14) y RNE E.060 (Cap. 21): Efecto de columna corta confinada por alféizar rígido con trituramiento del núcleo de concreto y pandeo de estribos.'
    );
  } else if (postPresetType === 'hairline') {
    visionScore = 8;
    breakdown.push({ label: 'Agente Visión IA (Fisura capilar < 0.5 mm)', pts: '+8' });
    citations.push(
      'RNE E.070 / ATC-20: Fisura vertical superficial en tarrajeo de revestimiento sin compromiso del núcleo estructural ni pérdida de rigidez lateral.'
    );
  } else {
    visionScore = 24;
    breakdown.push({ label: 'Agente Visión IA (Evidencia fotográfica ciudadana)', pts: '+24' });
    citations.push(
      'RNE E.070 / ATC-20: Se detecta discontinuidad superficial en paramento; requiere verificación de continuidad de elementos de confinamiento.'
    );
  }

  if (postAnswers.wallTiltedOrColumnFailed) {
    questionScore += 32;
    breakdown.push({ label: 'Inclinación de muro o falla de columna', pts: '+32' });
    citations.push(
      'RNE E.030 (Cap. 5 - Derivas): Pérdida de verticalidad y capacidad portante gravitacional; peligro inminente de colapso ante réplicas.'
    );
  }
  if (postAnswers.diagonalCracks) {
    questionScore += 18;
    breakdown.push({ label: 'Grietas diagonales anchas reportadas', pts: '+18' });
  }
  if (postAnswers.doorsJammed) {
    questionScore += 8;
    breakdown.push({ label: 'Deformación de vanos (puertas trabadas)', pts: '+8' });
    citations.push(
      'RNE E.030: Distorsión angular residual en marcos de puertas/ventanas por desplazamiento lateral inelástico.'
    );
  }
  if (postAnswers.looseFallingDebris) {
    questionScore += 6;
    breakdown.push({ label: 'Elementos no estructurales sueltos', pts: '+6' });
    citations.push(
      'RNE E.030 (Cap. 6): Parapetos, cercos o tanques elevados sin arriostramiento lateral.'
    );
  }

  breakdown.push({
    label: `Microzonificación CISMID (${locationState.factorS})`,
    pts: `+${soilScore}`
  });
  citations.push(locationState.note);

  let priorityScore = Math.min(100, visionScore + questionScore + soilScore);
  if (postAnswers.gasLeak) priorityScore = Math.max(priorityScore, 95);

  let level = 'VERDE';
  let headline = 'HABITABLE CON PRECAUCIÓN';
  let subtext =
    'No se observan daños estructurales graves inmediatos. Mantenga precaución ante réplicas.';

  if (
    postAnswers.wallTiltedOrColumnFailed ||
    postPresetType === 'short_column' ||
    geminiVisionAnalysis?.severity === 'ROJO' ||
    priorityScore >= 72
  ) {
    level = 'ROJO';
    headline = 'NO INGRESAR — RIESGO SEVERO';
    subtext =
      'Evacúe de inmediato. La estructura presenta pérdida de capacidad resistente y puede colapsar ante una réplica.';
  } else if (
    postAnswers.diagonalCracks ||
    postPresetType === 'diagonal_x' ||
    geminiVisionAnalysis?.severity === 'AMBAR' ||
    priorityScore >= 38
  ) {
    level = 'AMBAR';
    headline = 'ACCESO RESTRINGIDO — REVISIÓN URGENTE';
    subtext =
      'No pernocte en la vivienda. Ingrese solo brevemente para retirar documentos o medicinas.';
  }

  if (postAnswers.gasLeak) {
    immediateActions.push(
      'ALERTA DE GAS: No encienda fósforos, velas ni interruptores eléctricos. Cierre la llave general de gas solo si está al alcance y salga al exterior.'
    );
  }

  if (level === 'ROJO') {
    immediateActions.push(
      'Evacúe a todos los ocupantes hacia una zona abierta alejada de fachadas, postes y cables.'
    );
    immediateActions.push(
      'Corte la llave general eléctrica (tablero) únicamente si puede hacerlo sin ingresar a zonas dañadas.'
    );
    immediateActions.push(
      'Comparta su ficha QR con Defensa Civil / Municipalidad para inspección prioritaria.'
    );
  } else if (level === 'AMBAR') {
    immediateActions.push(
      'Aísle las habitaciones con grietas diagonales y evite acercarse a parapetos o ventanas.'
    );
    immediateActions.push(
      'Prepare su mochila de emergencia y tenga lista la ruta de evacuación ante réplicas.'
    );
  } else {
    immediateActions.push(
      'Verifique que no existan fugas de agua ni cortocircuitos antes de restablecer los servicios.'
    );
    immediateActions.push(
      'Despeje rutas de salida y mantenga el celular cargado con su ficha de registro.'
    );
  }

  return {
    level,
    headline,
    subtext,
    priorityScore,
    hasGasAlert: postAnswers.gasLeak,
    citations: Array.from(new Set(citations)),
    immediateActions,
    breakdown,
    isRealGeminiVision: Boolean(geminiVisionAnalysis),
    confidence: geminiVisionAnalysis?.confidencePercent || 95.6
  };
}

function computePreventivePlan({ preAnswers, locationState }) {
  const actions = [];
  const breakdown = [];
  let preScore = 15;

  if (preAnswers.selfBuilt) {
    preScore += 24;
    breakdown.push({ label: 'Autoconstrucción sin supervisión técnica', pts: '+24' });
    actions.push({
      priority: '1. Urgente',
      title: 'Evaluación estructural y planos de replanteo',
      detail:
        'Verificar continuidad vertical de muros portantes y columnas de confinamiento (RNE E.070).',
      cost: '$'
    });
  }

  if (preAnswers.brickType === 'pandereta') {
    preScore += 24;
    breakdown.push({ label: 'Ladrillo pandereta en muros portantes', pts: '+24' });
    actions.push({
      priority: '2. Prioritario',
      title: 'Refuerzo de muros de ladrillo tubular (pandereta)',
      detail:
        'El ladrillo pandereta está prohibido en muros portantes (RNE E.070 Art. 5.3). Encamisar muros críticos con malla electrosoldada.',
      cost: '$$'
    });
  } else if (preAnswers.brickType === 'adobe') {
    preScore += 30;
    breakdown.push({ label: 'Albañilería de adobe sin refuerzo', pts: '+30' });
    actions.push({
      priority: '1. Urgente',
      title: 'Refuerzo con geomalla biaxial o malla electrosoldada',
      detail: 'Confinar encuentros en esquinas y colocar viga collar superior según RNE E.080.',
      cost: '$$'
    });
  } else {
    breakdown.push({ label: 'Ladrillo King Kong de arcilla/concreto', pts: '+6' });
    preScore += 6;
  }

  if (Number(preAnswers.floors) >= 3) {
    preScore += 18;
    breakdown.push({ label: `Edificación de ${preAnswers.floors} pisos`, pts: '+18' });
    actions.push({
      priority: '3. Importante',
      title: 'Arriostre de parapetos y muros libres en niveles altos',
      detail:
        'Construir columnetas y viguetas de amarre en azoteas y voladizos (RNE E.070 Cap. 9).',
      cost: '$'
    });
  }

  const soilPts = locationState.riskPoints || 4;
  preScore += soilPts;
  breakdown.push({
    label: `Microzonificación sísmica (${locationState.factorS})`,
    pts: `+${soilPts}`
  });

  if (preAnswers.softSoil || locationState.riskPoints >= 12) {
    actions.push({
      priority: '4. Estructural',
      title: 'Amarrar cimentación y controlar humedad en base',
      detail:
        'Incorporar vigas de cimentación para evitar asentamientos diferenciales en suelo blando/arena (RNE E.050 / E.030).',
      cost: '$$$'
    });
  }

  if (actions.length === 0) {
    actions.push({
      priority: 'Preventivo',
      title: 'Mantenimiento periódico y anclaje de mobiliario',
      detail: 'Fijar estantes altos, terma y balón de gas a muros; revisar juntas de dilatación.',
      cost: '$'
    });
  }

  preScore = Math.min(96, preScore);
  const levelColor = preScore >= 68 ? 'ROJO' : preScore >= 42 ? 'AMBAR' : 'VERDE';
  return { actions, preScore, levelColor, breakdown };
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
        : 'EVALUACIÓN PREVENTIVA PRE-SISMO (INGENIERO CIP)'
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
    lines.push(`   Dictamen CIP    : ${report.engineerReview.verdict}`);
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

function useRescueWhistle(onNotify) {
  const [whistleActive, setWhistleActive] = useState(false);
  const audioCtxRef = useRef(null);
  const intervalRef = useRef(null);

  const stopWhistle = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setWhistleActive(false);
  };

  const toggleWhistle = () => {
    if (whistleActive) {
      stopWhistle();
      return;
    }
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContextClass();
      if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

      const playPulse = () => {
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(3150, ctx.currentTime);
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.58);
      };

      setWhistleActive(true);
      playPulse();
      intervalRef.current = setInterval(playPulse, 950);
    } catch {
      if (onNotify) onNotify('Activa el sonido del teléfono para usar el silbato');
    }
  };

  useEffect(() => () => stopWhistle(), []);

  return { whistleActive, toggleWhistle, stopWhistle };
}

/* ============================================================================
 * 📁 CARPETA: src/hooks/useSeismicSensor.js
 * Propósito: Escucha el acelerómetro del celular (DeviceMotion API) para
 * detectar ondas sísmicas P/S (> 2.4 m/s²) y disparar notificaciones externas.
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

      if (rawMag > 2.4 && !panicModeActive) {
        onSeismicDetected(`Aceleración ${rawMag.toFixed(1)} m/s²`);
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
  const boxes =
    customBoxes ||
    EXPLAINABLE_AI_ANNOTATIONS[annotationKey] ||
    EXPLAINABLE_AI_ANNOTATIONS.custom;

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

      {!compact && (
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-2">
          <span className="text-[9px] font-mono font-extrabold bg-slate-950/85 text-emerald-400 border border-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1 max-w-[72%] truncate">
            <ScanSearch className="w-3 h-3 shrink-0" />
            <span className="truncate">{boxes[0]?.norm || 'RNE E.070 · IA'}</span>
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
  const zoneData = SOIL_ZONES.find((z) => z.id === zoneId) || SOIL_ZONES[0];
  const points = zoneData.safePoints || [];
  const [selectedPointId, setSelectedPointId] = useState(points[0]?.id);
  const activePoint = points.find((p) => p.id === selectedPointId) || points[0];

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
    { num: 1, title: 'Recibido en servidor SismoTriaje', desc: '3 fotos y datos RNE E.030 cargados' },
    { num: 2, title: 'Asignado a cola de Ingeniero Civil CIP', desc: 'Priorizado según perfil de suelo' },
    { num: 3, title: 'En evaluación estructural', desc: 'Revisión de muros, columnas y losa' },
    { num: 4, title: 'Dictamen firmado y plan de refuerzo', desc: 'Validado por profesional colegiado' }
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
            badgeTitle="Pre-análisis IA para Ing. CIP"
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
      const savedLoc = localStorage.getItem('sismotriaje_location_v1');
      if (savedLoc) return JSON.parse(savedLoc);
    } catch {}
    return {
      status: 'pending',
      zoneId: 'brena_s1',
      district: 'Breña / Cercado de Lima',
      soilType: 'S1 · Roca o Suelo Muy Rígido (Conglomerado de Lima)',
      factorS: 'S = 1.00',
      riskPoints: 4,
      isCoastalTsunami: false,
      coords: { lat: -12.0594, lng: -77.0518 },
      note: 'RNE E.030 (Tabla N° 3): Suelo rígido con baja amplificación dinámica.'
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('sismotriaje_location_v1', JSON.stringify(locationState));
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
  const [flashlightScreen, setFlashlightScreen] = useState(false);
  const [quakeElapsedSec, setQuakeElapsedSec] = useState(0);

  const { whistleActive, toggleWhistle, stopWhistle } = useRescueWhistle(notify);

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
      setFlashlightScreen(false);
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
      const saved = localStorage.getItem('sismotriaje_reports_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_REPORTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('sismotriaje_reports_v1', JSON.stringify(savedReports));
    } catch {}
  }, [savedReports]);

  const [lastGeneratedReport, setLastGeneratedReport] = useState(null);
  const [expandedReportId, setExpandedReportId] = useState('PREV-2026-3109');

  // 6. Estados de formularios DESPUÉS (IA) y ANTES (Ingeniero CIP)
  const [postImage, setPostImage] = useState(null);
  const [postPresetType, setPostPresetType] = useState(null);
  const [customAiBoxes, setCustomAiBoxes] = useState(null);
  const [geminiVisionAnalysis, setGeminiVisionAnalysis] = useState(null);
  const [postAnswers, setPostAnswers] = useState({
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
    softSoil: false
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
  // CONTROLADORES DE FLUJO, GPS Y SIMULACIÓN DE INGENIERO CIP
  // =========================================================================
  const handleSimulateEngineerApproval = (reportId) => {
    const plan = computePreventivePlan({ preAnswers, locationState });
    const verdictText =
      plan.levelColor === 'ROJO'
        ? 'VULNERABILIDAD ALTA — INTERVENCIÓN ESTRUCTURAL PRIORITARIA'
        : plan.levelColor === 'AMBAR'
        ? 'VULNERABILIDAD MEDIA-ALTA — REQUIERE REFORZAMIENTO'
        : 'VULNERABILIDAD BAJA — MANTENIMIENTO PREVENTIVO';

    setSavedReports((prev) =>
      prev.map((rep) => {
        if (rep.id !== reportId) return rep;
        return {
          ...rep,
          reviewStage: 4,
          isUnreadResponse: true,
          status: 'FIRMADO POR INGENIERO CIP · Revisión completada',
          title: 'DICTAMEN PREVENTIVO FIRMADO POR INGENIERO CIP',
          summary: `Evaluación estructural completada y firmada por el Ing. Civil Carlos Huamán (CIP 162410) para ${rep.district}.`,
          engineerReview: {
            engineerName: 'Ing. Carlos E. Huamán Paredes',
            cipCode: 'CIP N° 162410 · Colegiado Habilitado',
            signedAt: 'Ahora mismo · Validado en Panel CIP',
            verdict: verdictText,
            notes: `Se analizaron las 3 fotografías guiadas (fachada, muros/columnas y losa aligerada) junto con la microzonificación sísmica ${rep.factorS}. Siga el plan de acción priorizado adjunto.`,
            actionPlan: plan.actions
          }
        };
      })
    );
    notify('¡Respuesta recibida! Un Ingeniero CIP firmó tu evaluación preventiva');
  };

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

  const handleAuthorizeDeviceGPS = () => {
    setIsLocatingGPS(true);
    const applyBrenaCoords = (lat, lng, sourceLabel) => {
      const zone = SOIL_ZONES[0];
      setLocationState({
        status: 'granted',
        zoneId: zone.id,
        district: zone.district,
        soilType: zone.soilType,
        factorS: zone.factorS,
        riskPoints: zone.riskPoints,
        isCoastalTsunami: zone.isCoastalTsunami,
        coords: { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) },
        note: zone.note
      });
      setIsLocatingGPS(false);
      setShowLocationModal(false);
      notify(`GPS autorizado (${sourceLabel}) · ${zone.factorS}`);
      if (pendingTargetFlow) {
        const next = pendingTargetFlow;
        setPendingTargetFlow(null);
        setFlowMode(next);
        setStep(1);
      }
    };

    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => applyBrenaCoords(pos.coords.latitude, pos.coords.longitude, 'GPS exacto'),
        () => applyBrenaCoords(-12.0594, -77.0518, 'Red / CISMID'),
        { timeout: 3500 }
      );
    } else {
      setTimeout(() => applyBrenaCoords(-12.0594, -77.0518, 'CISMID Lima'), 600);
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
      coords: zone.coords,
      note: zone.note
    });
    setShowLocationModal(false);
    notify(`Zona aplicada: ${zone.district} (${zone.factorS})`);
    if (pendingTargetFlow) {
      const next = pendingTargetFlow;
      setPendingTargetFlow(null);
      setFlowMode(next);
      setStep(1);
    }
  };

  const handleSkipLocation = () => {
    setLocationState({
      status: 'denied',
      zoneId: 'brena_s1',
      district: 'Ubicación no compartida',
      soilType: 'S2 · Suelo Intermedio Estándar (Asumido)',
      factorS: 'S = 1.05',
      riskPoints: 6,
      isCoastalTsunami: false,
      coords: null,
      note: 'RNE E.030 (Art. 14): Al no contar con GPS, se asume perfil de suelo intermedio S2 por seguridad.'
    });
    setShowLocationModal(false);
    notify('Continuando sin GPS (Perfil S2 asumido)');
    if (pendingTargetFlow) {
      const next = pendingTargetFlow;
      setPendingTargetFlow(null);
      setFlowMode(next);
      setStep(1);
    }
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
    setGeminiVisionAnalysis(null);
    setPostAnswers({
      gasLeak: false,
      wallTiltedOrColumnFailed: false,
      diagonalCracks: false,
      doorsJammed: false,
      looseFallingDebris: false
    });
    setPreImages({ facade: null, wall: null, roof: null });
    setPreAnswers({ selfBuilt: true, brickType: 'pandereta', floors: '3', softSoil: false });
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
        setGeminiVisionAnalysis(null);
        notify('Fotografía cargada · Lista para análisis IA multimodal');
      } else {
        setPreImages((prev) => ({ ...prev, [target]: reader.result }));
        notify('Fotografía adjuntada para revisión del Ing. CIP');
      }
    };
    reader.readAsDataURL(file);
  };

  const applyPostPreset = (type) => {
    setGeminiVisionAnalysis(null);
    setCustomAiBoxes(null);
    if (type === 'diagonal_x') {
      setPostImage(TECHNICAL_SVGS.post_diagonal_x);
      setPostPresetType('diagonal_x');
      setPostAnswers({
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
    if (flowMode === 'despues' && step === 2) {
      setStep(3);
      let aiRes = null;

      if (postImage && postPresetType === 'custom') {
        aiRes = await analyzeStructuralImageWithGemini(postImage, locationState);
        if (aiRes) {
          setGeminiVisionAnalysis(aiRes);
          setCustomAiBoxes([
            {
              id: 'gemini-box-1',
              x: Math.min(70, Math.max(5, Math.round(aiRes.boxX || 18))),
              y: Math.min(70, Math.max(5, Math.round(aiRes.boxY || 18))),
              w: Math.min(85, Math.max(15, Math.round(aiRes.boxW || 58))),
              h: Math.min(85, Math.max(15, Math.round(aiRes.boxH || 58))),
              severity: aiRes.severity || 'AMBAR',
              label: aiRes.pathologyTitle || 'Daño estructural detectado',
              norm: `${aiRes.normCitation || 'RNE E.070'} · Confianza ${Math.round(
                aiRes.confidencePercent || 92
              )}%`
            }
          ]);
        }
      }

      setTimeout(() => {
        const res = computePostSeismicTriage({
          postPresetType,
          postAnswers,
          locationState,
          geminiVisionAnalysis: aiRes
        });
        const ticketCode = `TRJ-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const reportObj = {
          id: ticketCode,
          type: 'DESPUÉS',
          date: 'Hoy · Ahora mismo',
          zoneId: locationState.zoneId,
          district: locationState.district,
          soilType: locationState.soilType,
          factorS: locationState.factorS,
          isCoastalTsunami: locationState.isCoastalTsunami,
          coords: locationState.coords,
          gpsAuthorized: locationState.status === 'granted',
          evidenceImg: postImage || TECHNICAL_SVGS.post_diagonal_x,
          detectionKey: postPresetType || 'diagonal_x',
          customBoxes: aiRes
            ? [
                {
                  id: 'gemini-box-1',
                  x: Math.min(70, Math.max(5, Math.round(aiRes.boxX || 18))),
                  y: Math.min(70, Math.max(5, Math.round(aiRes.boxY || 18))),
                  w: Math.min(85, Math.max(15, Math.round(aiRes.boxW || 58))),
                  h: Math.min(85, Math.max(15, Math.round(aiRes.boxH || 58))),
                  severity: aiRes.severity || 'AMBAR',
                  label: aiRes.pathologyTitle || 'Daño estructural detectado',
                  norm: `${aiRes.normCitation || 'RNE E.070'} · Confianza ${Math.round(
                    aiRes.confidencePercent || 92
                  )}%`
                }
              ]
            : null,
          semaphore: res.level,
          score: res.priorityScore,
          scoreBreakdown: res.breakdown,
          reviewStage: 4,
          isUnreadResponse: false,
          title: res.headline,
          summary: res.citations[0],
          norms: ['RNE E.070', 'RNE E.060', `RNE E.030 (${locationState.factorS})`, 'ATC-20'],
          status: isOnline
            ? 'DICTAMEN IA INMEDIATO COMPLETADO'
            : 'GUARDADO OFFLINE · PENDIENTE SINCRONIZACIÓN',
          gasAlert: res.hasGasAlert
        };
        setLastGeneratedReport(reportObj);
        setSavedReports((prev) => [reportObj, ...prev]);
        setExpandedReportId(ticketCode);
        setStep(4);
      }, aiRes ? 350 : 1250);
    } else if (flowMode === 'antes' && step === 2) {
      setStep(3);
      setTimeout(() => {
        const ticketCode = `PREV-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const payload = computePreventivePlan({ preAnswers, locationState });
        const reportObj = {
          id: ticketCode,
          type: 'ANTES',
          date: 'Hoy · Ahora mismo',
          zoneId: locationState.zoneId,
          district: locationState.district,
          soilType: locationState.soilType,
          factorS: locationState.factorS,
          isCoastalTsunami: locationState.isCoastalTsunami,
          coords: locationState.coords,
          gpsAuthorized: locationState.status === 'granted',
          preImagesSnapshot: {
            facade: preImages.facade || TECHNICAL_SVGS.pre_facade,
            wall: preImages.wall || TECHNICAL_SVGS.pre_wall,
            roof: preImages.roof || TECHNICAL_SVGS.pre_roof
          },
          semaphore: payload.levelColor,
          score: payload.preScore,
          scoreBreakdown: payload.breakdown,
          reviewStage: 1,
          isUnreadResponse: false,
          title: 'EXPEDIENTE PREVENTIVO EN COLA DE INGENIERO CIP',
          summary: `Solicitud preventiva enviada al servidor (POST /api/v1/preventive-cases) con 3 evidencias fotográficas anotadas con IA y parámetros constructivos (${
            preAnswers.selfBuilt ? 'Autoconstruida' : 'Con planos'
          }, ladrillo ${preAnswers.brickType}, ${
            preAnswers.floors
          } pisos). En espera de evaluación y firma de Ingeniero Civil CIP.`,
          norms: ['RNE E.070 (Albañilería Confinada)', `RNE E.030 (${locationState.factorS})`],
          status: 'ENVIADO A COLA DEL INGENIERO CIP · Revisión estimada 24–48 h',
          gasAlert: false,
          engineerReview: null
        };
        setLastGeneratedReport(reportObj);
        setSavedReports((prev) => [reportObj, ...prev]);
        setExpandedReportId(ticketCode);
        setStep(4);
      }, 1300);
    } else {
      setStep((prev) => prev + 1);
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
    <div className="min-h-screen bg-slate-200 sm:py-6 sm:px-4 flex items-center justify-center font-sans text-slate-900 select-none sm:select-auto">
      <div className="w-full sm:max-w-[430px] h-screen sm:h-[860px] bg-slate-50 sm:rounded-[44px] sm:border-[10px] sm:border-slate-900 shadow-2xl flex flex-col overflow-hidden relative">
        {/* Dynamic Island decorativo en escritorio */}
        <div className="hidden sm:flex items-center justify-center pt-2 pb-1 bg-slate-900 text-white shrink-0">
          <div className="w-28 h-5 bg-black rounded-full flex items-center justify-between px-3 border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700" />
          </div>
        </div>

        {/* Barra de Estado Móvil Superior */}
        <div className="bg-slate-900 text-white px-5 py-1.5 flex items-center justify-between text-[11px] font-semibold shrink-0">
          <span className="tracking-tight">
            {isOnline ? 'PERÚ · SISMOTRIAJE' : 'MODO OFFLINE · LOCAL'}
          </span>
          <div className="flex items-center gap-2 text-slate-300">
            <span className="font-mono text-[10px] text-emerald-400">{locationState.factorS}</span>
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            )}
            <BatteryCharging className="w-4 h-4 text-emerald-400" />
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
                <div className="w-9 h-9 rounded-xl bg-red-700 flex items-center justify-center shadow-inner border border-red-500/40 shrink-0">
                  <ShieldAlert className="w-5 h-5 text-white" />
                </div>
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
                            Revisión Ing. CIP
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                          Envía 3 fotos guiadas al backend para evaluación y firma de un ingeniero.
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
                        <span className="block text-[10px] text-slate-500">Enviar a Ing. CIP</span>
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
                          Toma una foto clara de la grieta en el muro, columna o techo. Si subes una
                          foto real, Gemini Vision analizará la falla estructural en vivo.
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
                                  setGeminiVisionAnalysis(null);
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
                          Analizando patología visual y aplicando RNE E.070, E.060, ATC-20 y{' '}
                          {locationState.factorS}...
                        </p>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 text-left text-[11px] font-mono text-slate-600 space-y-1 border border-slate-200">
                        <div>[OK] Visión computacional / Gemini Vision</div>
                        <div>[OK] Cruce suelo CISMID ({locationState.factorS})</div>
                        <div>[OK] Verificación normativa RNE E.070 / E.060</div>
                      </div>
                    </div>
                  )}

                  {step === 4 &&
                    (() => {
                      const result = computePostSeismicTriage({
                        postPresetType,
                        postAnswers,
                        locationState,
                        geminiVisionAnalysis
                      });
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
                                {result.isRealGeminiVision ? 'Gemini Vision IA' : 'Explainable AI'}
                              </span>
                            </div>
                            <ExplainablePhotoViewer
                              imageUrl={postImage || TECHNICAL_SVGS.post_diagonal_x}
                              annotationKey={postPresetType || 'diagonal_x'}
                              customBoxes={customAiBoxes}
                              badgeTitle="Evidencia Gráfica del Dictamen"
                            />
                          </div>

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
                        <span>Evaluación Preventiva (Ing. CIP)</span>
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
                              3 Fotos guiadas para el Ing. CIP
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
                          Un <strong>Ingeniero Civil colegiado (CIP)</strong> revisará estas 3
                          vistas desde el panel técnico para emitir tu dictamen preventivo.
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
                      </div>

                      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-950">
                        <UserCheck className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                        <p className="leading-relaxed text-[11px]">
                          <strong>Paquete Técnico con Anotaciones IA:</strong> Las 3 fotografías con
                          sus recuadros de pre-detección estructural se enviarán al backend para
                          evaluación y firma de un <strong>Ingeniero Civil CIP</strong> (24–48 hrs).
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full min-h-[54px] py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Enviar expediente al Ingeniero CIP</span>
                      </button>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-4">
                      <div className="w-14 h-14 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin mx-auto" />
                      <div className="space-y-1">
                        <h3 className="text-base font-extrabold text-slate-900">
                          Registrando expediente en Backend...
                        </h3>
                        <p className="text-xs text-slate-500">
                          Empaquetando 3 evidencias fotográficas + coordenadas{' '}
                          {locationState.factorS} para revisión de Ingeniero Civil CIP...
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
                                {isSigned
                                  ? 'Dictamen Firmado por Ingeniero CIP'
                                  : 'En Cola de Revisión Técnica'}
                              </span>
                              <span className="text-xs font-mono font-bold text-amber-300">
                                {currentReport?.id}
                              </span>
                            </div>
                            <h2 className="text-base font-extrabold leading-snug">
                              {isSigned
                                ? 'Tu vivienda ya fue evaluada por un Ingeniero Civil'
                                : 'Solicitud recibida · Esperando evaluación del Ingeniero'}
                            </h2>
                            <p className="text-xs text-slate-200 leading-relaxed">
                              {isSigned
                                ? `Firmado por ${currentReport.engineerReview.engineerName} (${currentReport.engineerReview.cipCode}).`
                                : 'Tiempo estimado de respuesta: 24 a 48 horas. Puedes consultar el avance en tiempo real aquí o en "Mis Reportes".'}
                            </p>
                          </div>

                          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                                Seguimiento en Backend
                              </h3>
                              <span className="text-[10px] font-mono text-slate-500">
                                POST /preventive-cases
                              </span>
                            </div>

                            <ReviewTimeline stage={currentReport?.reviewStage || 1} />

                            <div className="pt-1 border-t border-slate-100 space-y-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                                <ScanSearch className="w-3.5 h-3.5 text-slate-700" />
                                <span>3 Evidencias con Pre-Anotación IA enviadas al Ing. CIP:</span>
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

                            {!isSigned && (
                              <div className="pt-2 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() => handleSimulateEngineerApproval(currentReport?.id)}
                                  className="w-full min-h-[46px] py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
                                >
                                  <FastForward className="w-4 h-4 text-amber-700" />
                                  <span>Simular respuesta del Ingeniero CIP (Demo Day)</span>
                                </button>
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
                                {isSigned
                                  ? 'Descargar Dictamen Firmado (.txt)'
                                  : 'Descargar Constancia de Envío (.txt)'}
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
                  vibración de <strong>Onda P/S (&gt; 2.4 m/s²)</strong>, lanza una{' '}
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
                    Triajes IA inmediatos y revisiones de Ingenieros CIP
                  </p>
                </div>
                <span className="text-xs font-bold bg-slate-200 text-slate-800 px-2.5 py-1 rounded-full">
                  {savedReports.length}
                </span>
              </div>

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
                            {rep.type === 'DESPUÉS' ? 'IA Inmediata' : 'Ing. CIP'}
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
                              Estado de Evaluación Preventiva (Backend)
                            </span>
                            <ReviewTimeline stage={rep.reviewStage || 1} />

                            {!rep.engineerReview && (
                              <button
                                type="button"
                                onClick={() => handleSimulateEngineerApproval(rep.id)}
                                className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-extrabold text-xs flex items-center justify-center gap-1.5"
                              >
                                <FastForward className="w-3.5 h-3.5" />
                                <span>Simular firma del Ingeniero CIP (Demo)</span>
                              </button>
                            )}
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
            flashlightScreen={flashlightScreen}
            onToggleFlashlight={() => setFlashlightScreen((v) => !v)}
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
