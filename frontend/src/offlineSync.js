import { useState, useEffect, useCallback } from 'react';

const QUEUE_KEY = 'sismotriaje_ing_offline_queue';

export function comprimirImagen(file, maxWidth = 900, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

export function obtenerColaOffline() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

// target puede ser el cliente `supabase` o la URL base del backend (ej. "http://localhost:8000")
export function useOfflineIngeniero(target, onSyncComplete) {
  const [enLinea, setEnLinea] = useState(navigator.onLine);
  const [pendientes, setPendientes] = useState(() => obtenerColaOffline());
  const [sincronizando, setSincronizando] = useState(false);

  const encolarAccion = useCallback((accion) => {
    const nuevaAccion = {
      client_uuid: crypto.randomUUID(),
      captured_at: new Date().toISOString(),
      ...accion,
    };
    const actualizada = [...obtenerColaOffline(), nuevaAccion];
    localStorage.setItem(QUEUE_KEY, JSON.stringify(actualizada));
    setPendientes(actualizada);
    return nuevaAccion;
  }, []);

  const sincronizarCola = useCallback(async () => {
    if (!navigator.onLine || !target) return;
    const colaActual = obtenerColaOffline();
    if (colaActual.length === 0) return;

    setSincronizando(true);
    const restantes = [];
    let huboCambios = false;

    for (const item of colaActual) {
      try {
        // Caso A: target es cliente de Supabase
        if (typeof target?.from === 'function') {
          if (item.tipo === 'VALIDAR_REPORTE' || item.incidenciaId != null) {
            const { error } = await target
              .from('reportes')
              .update(item.payload)
              .eq('id', item.incidenciaId);
            if (error) throw error;
          }
        } else if (typeof target === 'string' && item.endpoint) {
          // Caso B: target es URL base de backend REST
          const res = await fetch(`${target}${item.endpoint}`, {
            method: item.method || 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...item.payload,
              client_uuid: item.client_uuid,
              captured_at: item.captured_at,
            }),
          });
          if (!res.ok) throw new Error('Fallo en servidor');
        } else {
          restantes.push(item);
          continue;
        }
        huboCambios = true;
      } catch {
        restantes.push(item);
      }
    }

    localStorage.setItem(QUEUE_KEY, JSON.stringify(restantes));
    setPendientes(restantes);
    setSincronizando(false);

    if (huboCambios && onSyncComplete) {
      onSyncComplete();
    }
  }, [target, onSyncComplete]);

  useEffect(() => {
    const handleOnline = () => {
      setEnLinea(true);
      sincronizarCola();
    };
    const handleOffline = () => setEnLinea(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (navigator.onLine) sincronizarCola();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [sincronizarCola]);

  return {
    enLinea,
    pendientes,
    sincronizando,
    encolarAccion,
    sincronizarCola,
  };
}