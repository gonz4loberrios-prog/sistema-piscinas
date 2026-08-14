-- ============================================================
-- Sistema de Mantención de Piscinas - Esquema de Base de Datos
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- Zonas: agrupación geográfica con días de servicio y cupo diario
create table public.zonas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  -- Días ISO: 1=Lunes ... 7=Domingo
  dias_semana integer[] not null default '{1,3}',
  capacidad_diaria integer not null default 5
);

-- Comunas: pertenecen a una zona
create table public.comunas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  zona_id uuid not null references public.zonas(id) on delete cascade
);

-- Clientes
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text not null,
  email text,
  direccion text not null,
  comuna_id uuid references public.comunas(id)
);

-- Agendamientos
create table public.agendamientos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  fecha_servicio date not null,
  bloque_horario text not null check (bloque_horario in ('manana', 'tarde')),
  tamano_piscina text check (tamano_piscina in ('pequena', 'mediana', 'grande')),
  tipo_agua text check (tipo_agua in ('cloro', 'salada')),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'confirmado', 'en_ruta', 'completado', 'cancelado')),
  monto_estimado numeric,
  creado_en timestamptz not null default now()
);

-- ============================================================
-- Row Level Security: acceso público de solo lectura + alta
-- de solicitudes (formulario público). El dashboard admin se
-- protege más adelante con autenticación.
-- ============================================================
alter table public.zonas enable row level security;
alter table public.comunas enable row level security;
alter table public.clientes enable row level security;
alter table public.agendamientos enable row level security;

create policy "zonas public select" on public.zonas for select using (true);

create policy "comunas public select" on public.comunas for select using (true);

create policy "clientes public select" on public.clientes for select using (true);
create policy "clientes public insert" on public.clientes for insert with check (true);

create policy "agendamientos public select" on public.agendamientos for select using (true);
create policy "agendamientos public insert" on public.agendamientos for insert with check (true);

-- ============================================================
-- Datos iniciales (zonas de Santiago)
-- ============================================================
insert into public.zonas (nombre, dias_semana, capacidad_diaria) values
  ('Zona Oriente 1', '{1,3}', 5),
  ('Zona Oriente 2', '{2,4}', 5),
  ('Zona Norte / Chicureo', '{5}', 4),
  ('Zona Sur / Poniente', '{6}', 4);

insert into public.comunas (nombre, zona_id) values
  ('Las Condes', (select id from public.zonas where nombre = 'Zona Oriente 1')),
  ('Vitacura', (select id from public.zonas where nombre = 'Zona Oriente 1')),
  ('Lo Barnechea', (select id from public.zonas where nombre = 'Zona Oriente 1')),
  ('La Reina', (select id from public.zonas where nombre = 'Zona Oriente 2')),
  ('Ñuñoa', (select id from public.zonas where nombre = 'Zona Oriente 2')),
  ('Peñalolén', (select id from public.zonas where nombre = 'Zona Oriente 2')),
  ('Providencia', (select id from public.zonas where nombre = 'Zona Oriente 2')),
  ('Colina', (select id from public.zonas where nombre = 'Zona Norte / Chicureo')),
  ('Lampa', (select id from public.zonas where nombre = 'Zona Norte / Chicureo')),
  ('Quilicura', (select id from public.zonas where nombre = 'Zona Norte / Chicureo')),
  ('Maipú', (select id from public.zonas where nombre = 'Zona Sur / Poniente')),
  ('La Florida', (select id from public.zonas where nombre = 'Zona Sur / Poniente')),
  ('San Bernardo', (select id from public.zonas where nombre = 'Zona Sur / Poniente'));
