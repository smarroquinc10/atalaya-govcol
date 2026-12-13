-- Almacén de aplicación AES-256-GCM. La clave solo existe en el entorno del servidor.
-- No aplicar a datos existentes sin migrar y verificar antes cada valor en claro.
begin;
create table public.datos_privados_cifrados (
  id uuid primary key,
  propietario_id uuid not null references auth.users(id),
  tipo text not null check (tipo in ('proceso_reservado','nota_interna','contacto')),
  contenido_cifrado bytea not null check (octet_length(contenido_cifrado) >= 31),
  version_clave text not null,
  actualizado_en timestamptz not null default now()
);
alter table public.datos_privados_cifrados enable row level security;
alter table public.datos_privados_cifrados force row level security;
revoke all on public.datos_privados_cifrados from public, anon, authenticated;
-- Solo el servicio de aplicación cifra/descifra y valida la identidad de la sesión.
-- El contexto autenticado es propietario_id:tipo:id, nunca un valor elegido por el cliente.
grant select, insert, update, delete on public.datos_privados_cifrados to service_role;
commit;
