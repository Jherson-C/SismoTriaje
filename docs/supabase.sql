-- SismoTriaje: esquema de Supabase.
-- Pegar completo en Supabase > SQL Editor > Run en un proyecto NUEVO.

-- 1) Tabla de reportes: una fila por caso, de los dos modos
--    ANTES   = vulnerabilidad de la casa antes del sismo (nivel baja / media / alta)
--    DESPUÉS = daño tras el sismo (nivel leve / moderado / severo)
create table public.reportes (
  id              bigint generated always as identity primary key,
  creado_en       timestamptz not null default now(),
  modo            text not null check (modo in ('antes', 'despues')),
  fotos           text[] not null check (cardinality(fotos) between 1 and 10),  -- rutas dentro del bucket "fotos"
  planos          text[] not null default '{}' check (cardinality(planos) <= 3),  -- opcional (ANTES): solo para el ingeniero, la IA no los ve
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
  usuario_id      uuid references auth.users(id) on delete set null,  -- cuenta opcional del ciudadano (null = anónimo)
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
create index reportes_usuario_idx on public.reportes (usuario_id, creado_en desc);

-- 2) Seguridad (RLS)
-- El backend usa la clave secreta (service role) y se salta RLS: es el único que inserta.
-- Dos tipos de cuenta en Supabase Auth:
--   ingeniero  -> app_metadata.rol = 'ingeniero' (solo lo asigna un admin; el usuario no puede cambiarlo).
--                 Lee todos los casos y solo cambia estado, nota y nivel_ingeniero.
--   ciudadano  -> se registra solo (cuenta opcional). Lee únicamente sus casos y no cambia nada.
-- Un visitante anónimo no ve nada. Nadie borra.
create or replace function public.es_ingeniero() returns boolean
language sql stable
set search_path = ''
as $$ select coalesce((auth.jwt() -> 'app_metadata' ->> 'rol') = 'ingeniero', false) $$;

alter table public.reportes enable row level security;

create policy "ingeniero lee todo, ciudadano lo suyo"
  on public.reportes for select
  to authenticated
  using ((select public.es_ingeniero()) or usuario_id = (select auth.uid()));

create policy "ingeniero actualiza"
  on public.reportes for update
  to authenticated
  using ((select public.es_ingeniero()))
  with check ((select public.es_ingeniero()));

revoke all on public.reportes from anon;
revoke insert, update, delete on public.reportes from authenticated;
grant update (estado, nota, nivel_ingeniero) on public.reportes to authenticated;

-- Dar rol de ingeniero a una cuenta creada en Authentication > Users > Add user (Auto Confirm):
--   update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"rol":"ingeniero"}'
--   where email = 'CORREO-DEL-INGENIERO';
-- El ingeniero debe cerrar sesión y volver a entrar para que su token traiga el rol.

-- 3) Tiempo real: el panel recibe cada INSERT/UPDATE al instante (respeta RLS)
alter publication supabase_realtime add table public.reportes;

-- 4) Bucket de fotos PRIVADO: solo el backend sube; el panel las ve con enlaces firmados
--    (supabase.storage.from('fotos').createSignedUrls(rutas, 3600)). Máx. 5 MB y solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "ingeniero ve fotos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'fotos' and (select public.es_ingeniero()));
