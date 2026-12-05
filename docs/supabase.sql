-- SismoTriaje: esquema de Supabase.
-- Pegar completo en Supabase > SQL Editor > Run en un proyecto NUEVO.

-- 1) Tabla de reportes: una fila por caso, de los dos modos
--    ANTES   = vulnerabilidad de la casa antes del sismo (nivel baja / media / alta)
--    DESPUÉS = daño tras el sismo (nivel leve / moderado / severo)
create table public.reportes (
  id              bigint generated always as identity primary key,
  creado_en       timestamptz not null default now(),
  modo            text not null check (modo in ('antes', 'despues')),
  fotos           text[] not null check (cardinality(fotos) between 1 and 4),  -- rutas dentro del bucket "fotos"
  tipo_estructura text not null default 'no_se'
                  check (tipo_estructura in ('adobe', 'albanileria', 'concreto', 'otro', 'no_se')),
  respuestas      jsonb not null default '{}'::jsonb,  -- preguntas del ciudadano (distintas según el modo)
  lat             double precision check (lat between -90 and 90),     -- opcional, redondeada (~100 m)
  lng             double precision check (lng between -180 and 180),
  nivel           text not null,           -- según la IA
  prioridad       smallint not null default 0 check (prioridad between 0 and 100),  -- fórmula fija, no la IA
  que_vi          text not null,           -- agente 1: qué se ve en las fotos
  por_que         text not null,           -- agente 2: justificación del nivel
  normas          jsonb not null default '[]'::jsonb,  -- [{id, norma, tema}] tomadas del catálogo (no inventadas)
  detalle         jsonb not null default '{}'::jsonb,  -- extra por modo: daños / problemas y recomendaciones
  confianza       real not null check (confianza between 0 and 1),
  proveedor       text not null,           -- qué IA respondió: groq, gemini, groq+gemini
  estado          text not null default 'pendiente' check (estado in ('pendiente', 'revisado')),
  nivel_ingeniero text,                    -- corrección humana
  nota            text,                    -- comentario del ingeniero
  -- el nivel tiene que corresponder al modo
  constraint nivel_segun_modo check (
    (modo = 'despues' and nivel in ('leve', 'moderado', 'severo')
      and (nivel_ingeniero is null or nivel_ingeniero in ('leve', 'moderado', 'severo')))
    or
    (modo = 'antes' and nivel in ('baja', 'media', 'alta')
      and (nivel_ingeniero is null or nivel_ingeniero in ('baja', 'media', 'alta')))
  )
);

create index reportes_creado_en_idx on public.reportes (creado_en desc);
create index reportes_modo_prioridad_idx on public.reportes (modo, prioridad desc);

-- 2) Seguridad (RLS)
-- El backend usa la clave secreta (service role) y se salta RLS: es el único que inserta.
-- Solo un usuario con sesión (el ingeniero, cuenta creada por un admin) puede LEER y cambiar
-- estado, nota y nivel_ingeniero. Un visitante anónimo no ve nada. Nadie borra.
alter table public.reportes enable row level security;

create policy "ingeniero lee"
  on public.reportes for select
  to authenticated
  using (true);

create policy "ingeniero actualiza"
  on public.reportes for update
  to authenticated
  using (true)
  with check (true);

revoke all on public.reportes from anon;
revoke insert, update, delete on public.reportes from authenticated;
grant update (estado, nota, nivel_ingeniero) on public.reportes to authenticated;

-- 3) Tiempo real: el panel recibe cada INSERT/UPDATE al instante (respeta RLS)
alter publication supabase_realtime add table public.reportes;

-- 4) Bucket de fotos PRIVADO: solo el backend sube; el panel las ve con enlaces firmados
--    (supabase.storage.from('fotos').createSignedUrls(rutas, 3600)). Máx. 5 MB y solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "ingeniero ve fotos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'fotos');
