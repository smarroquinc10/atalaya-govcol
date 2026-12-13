-- Versión nueva preparada para revisión. No aplicada a Supabase.
begin;
create table public.entidades (
 entidad_id text primary key,
 usuario_id text not null references public.usuarios(id),
 nombre text not null check (length(trim(nombre)) > 0)
);
create table public.dependencias (
 id text primary key,
 entidad_id text not null references public.entidades(entidad_id) on delete cascade,
 nombre text not null check (length(trim(nombre)) > 0),
 unique (id, entidad_id), unique (entidad_id, nombre)
);
create table public.miembros (
 usuario_id text primary key references public.usuarios(id),
 entidad_id text not null,
 dependencia_id text not null,
 foreign key (dependencia_id, entidad_id) references public.dependencias(id, entidad_id) on delete cascade,
 unique (usuario_id, dependencia_id, entidad_id)
);
create table public.asignaciones_proceso (
 entidad_id text not null,
 usuario_id text not null,
 dependencia_id text not null,
 proceso_id integer not null references public.procesos(id),
 primary key (entidad_id, proceso_id),
 foreign key (usuario_id, dependencia_id, entidad_id)
 references public.miembros(usuario_id, dependencia_id, entidad_id) on update cascade on delete cascade
);
-- Estas funciones consultan el rol aprovisionado por el servicio confiable.
create function public.administra_entidad(entidad text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.entidades e join public.usuarios u on u.id=e.usuario_id
 where e.entidad_id=entidad and e.usuario_id=auth.uid()::text and u.rol='entidad_admin')
$$;
create function public.abogado_dependencia(dependencia text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.miembros m join public.usuarios u on u.id=m.usuario_id
 where m.dependencia_id=dependencia and m.usuario_id=auth.uid()::text and u.rol='abogado')
$$;
revoke all on function public.administra_entidad(text), public.abogado_dependencia(text) from public;
grant execute on function public.administra_entidad(text), public.abogado_dependencia(text) to authenticated;

create function public.proteger_propietarios_entidad() returns trigger
language plpgsql set search_path = '' as $$
begin
 if new.entidad_id is distinct from old.entidad_id then
  raise exception 'No se puede cambiar la entidad propietaria';
 end if;
 if tg_table_name <> 'dependencias' then
  if new.usuario_id is distinct from old.usuario_id then
   raise exception 'No se puede cambiar el usuario propietario; retire y cree la asignación';
  end if;
 end if;
 return new;
end $$;
create trigger entidades_propietarios before update on public.entidades for each row execute function public.proteger_propietarios_entidad();
create trigger dependencias_propietarios before update on public.dependencias for each row execute function public.proteger_propietarios_entidad();
create trigger miembros_propietarios before update on public.miembros for each row execute function public.proteger_propietarios_entidad();
create trigger asignaciones_propietarios before update on public.asignaciones_proceso for each row execute function public.proteger_propietarios_entidad();
alter table public.entidades enable row level security;
alter table public.dependencias enable row level security;
alter table public.miembros enable row level security;
alter table public.asignaciones_proceso enable row level security;
revoke all on public.entidades, public.dependencias, public.miembros, public.asignaciones_proceso from anon, authenticated;
grant select, insert, update, delete on public.entidades, public.dependencias, public.miembros, public.asignaciones_proceso to authenticated;
create policy entidad_ver on public.entidades for select to authenticated using (public.administra_entidad(entidad_id));
create policy entidad_crear on public.entidades for insert to authenticated with check (
 usuario_id=auth.uid()::text and exists(select 1 from public.usuarios where id=auth.uid()::text and rol='entidad_admin')
);
create policy entidad_editar on public.entidades for update to authenticated using (public.administra_entidad(entidad_id)) with check (public.administra_entidad(entidad_id) and usuario_id=auth.uid()::text);
create policy entidad_eliminar on public.entidades for delete to authenticated using (public.administra_entidad(entidad_id));
create policy dependencia_ver on public.dependencias for select to authenticated using (public.administra_entidad(entidad_id) or public.abogado_dependencia(id));
create policy dependencia_gestionar on public.dependencias for all to authenticated using (public.administra_entidad(entidad_id)) with check (public.administra_entidad(entidad_id));
create policy miembro_ver on public.miembros for select to authenticated using (public.administra_entidad(entidad_id) or (usuario_id=auth.uid()::text and public.abogado_dependencia(dependencia_id)));
-- Comprueba el rol sin conceder acceso al catálogo de usuarios.
create function public.es_abogado(usuario text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.usuarios where id=usuario and rol='abogado')
$$;
revoke all on function public.es_abogado(text) from public;
grant execute on function public.es_abogado(text) to authenticated;
create policy miembro_gestionar on public.miembros for all to authenticated using (public.administra_entidad(entidad_id)) with check (public.administra_entidad(entidad_id) and public.es_abogado(usuario_id));
create policy asignacion_ver on public.asignaciones_proceso for select to authenticated using (public.administra_entidad(entidad_id) or (usuario_id=auth.uid()::text and public.abogado_dependencia(dependencia_id)));
create policy asignacion_gestionar on public.asignaciones_proceso for all to authenticated using (public.administra_entidad(entidad_id)) with check (public.administra_entidad(entidad_id));
commit;
