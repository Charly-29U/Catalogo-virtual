-- Ejecuta este archivo en el SQL Editor de Supabase antes de publicar el sitio.
create table if not exists perfiles(id uuid primary key references auth.users(id) on delete cascade, rol text not null default 'cliente' check(rol in ('admin','cliente')));
create table if not exists categorias(id uuid primary key default gen_random_uuid(), nombre text not null unique, created_at timestamptz default now());
create table if not exists productos(id uuid primary key default gen_random_uuid(), nombre text not null, descripcion text not null default '', precio numeric(12,2) not null check(precio>=0), stock integer not null default 0 check(stock>=0), categoria_id uuid references categorias(id) on delete set null, imagen text, destacado boolean default false, activo boolean default true, fecha_creacion timestamptz default now(), fecha_actualizacion timestamptz default now());
create table if not exists producto_imagenes(id uuid primary key default gen_random_uuid(), producto_id uuid not null references productos(id) on delete cascade, url text not null, orden integer not null default 0);
create table if not exists configuracion(id text primary key default 'negocio', nombre_negocio text default 'Mi catálogo', telefono_whatsapp text, logo text, color_primario text default '#2563eb', color_secundario text default '#0f172a', correo text, direccion text, redes jsonb default '{}'::jsonb);
alter table perfiles enable row level security; alter table categorias enable row level security; alter table productos enable row level security; alter table producto_imagenes enable row level security; alter table configuracion enable row level security;
create or replace function es_admin() returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from perfiles where id=auth.uid() and rol='admin')$$;
create policy "usuario lee su perfil" on perfiles for select using(id=auth.uid());
create policy "lectura categorias" on categorias for select using(true); create policy "admin categorias" on categorias for all using(es_admin()) with check(es_admin());
create policy "catalogo activo" on productos for select using(activo=true); create policy "admin productos" on productos for all using(es_admin()) with check(es_admin());
create policy "lectura imagenes producto" on producto_imagenes for select using(exists(select 1 from productos p where p.id=producto_id and p.activo)); create policy "admin imagenes producto" on producto_imagenes for all using(es_admin()) with check(es_admin());
create policy "config publica" on configuracion for select using(true); create policy "admin config" on configuracion for all using(es_admin()) with check(es_admin());
insert into storage.buckets(id,name,public) values('productos','productos',true) on conflict(id) do nothing;
create policy "leer imagenes" on storage.objects for select using(bucket_id='productos'); create policy "admin imagenes" on storage.objects for all using(bucket_id='productos' and es_admin()) with check(bucket_id='productos' and es_admin());

-- Después de crear el primer usuario en Authentication > Users, asígnale el rol:
-- insert into perfiles(id, rol) values ('UUID_DEL_USUARIO', 'admin') on conflict (id) do update set rol='admin';
