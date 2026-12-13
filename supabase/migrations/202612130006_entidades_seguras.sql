-- Versión correctiva de 005. No aplicada. Aplicar la cadena completa en orden.
begin;
alter table public.miembros drop constraint miembros_pkey;
alter table public.miembros add primary key (usuario_id, dependencia_id, entidad_id);

-- Reserva de origen: solo el servicio confiable puede confirmar publicidad.
-- Los registros anteriores quedan cerrados hasta esa confirmación.
alter table public.procesos add column reservado_fuente boolean not null default true;
alter table public.asignaciones_proceso add column radicado varchar(23);
update public.asignaciones_proceso a set radicado=p.radicado from public.procesos p where p.id=a.proceso_id;
alter table public.asignaciones_proceso alter column radicado set not null;
alter table public.asignaciones_proceso drop column proceso_id cascade;
alter table public.asignaciones_proceso add primary key (entidad_id,radicado);
alter table public.asignaciones_proceso add foreign key (radicado) references public.procesos(radicado);
alter table public.asignaciones_proceso add check (radicado ~ '^[0-9]{23}$');

revoke all on function public.es_abogado(text) from public, anon, authenticated;
create function public.miembro_admisible(usuario text, entidad text, dependencia text) returns boolean
language sql stable security definer set search_path = '' as $$
 select public.administra_entidad(entidad)
 and exists(select 1 from public.dependencias d where d.id=dependencia and d.entidad_id=entidad)
 and exists(select 1 from public.usuarios u where u.id=usuario and u.rol='abogado')
$$;
create function public.proceso_publico(radicado_consultado text) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.procesos p where p.radicado=radicado_consultado and not p.reservado_fuente)
$$;
create function public.asignacion_admisible(usuario text, entidad text, dependencia text, numero text) returns boolean
language sql stable security definer set search_path = '' as $$
 select public.miembro_admisible(usuario,entidad,dependencia)
 and exists(select 1 from public.miembros m where m.usuario_id=usuario and m.entidad_id=entidad and m.dependencia_id=dependencia)
 and public.proceso_publico(numero)
$$;
-- La consulta de publicidad tampoco sirve de oráculo fuera de una asignación visible.
create function public.asignacion_visible(entidad text, dependencia text, usuario text, numero text) returns boolean
language sql stable security definer set search_path = '' as $$
 select (public.administra_entidad(entidad) or
   (usuario=auth.uid()::text and exists(select 1 from public.miembros m join public.usuarios u on u.id=m.usuario_id
    where m.usuario_id=usuario and m.entidad_id=entidad and m.dependencia_id=dependencia and u.rol='abogado')))
 and exists(select 1 from public.asignaciones_proceso a where a.entidad_id=entidad and a.dependencia_id=dependencia and a.usuario_id=usuario and a.radicado=numero)
 and public.proceso_publico(numero)
$$;
revoke all on function public.miembro_admisible(text,text,text), public.proceso_publico(text), public.asignacion_admisible(text,text,text,text), public.asignacion_visible(text,text,text,text) from public, anon, authenticated;
grant execute on function public.miembro_admisible(text,text,text), public.asignacion_admisible(text,text,text,text), public.asignacion_visible(text,text,text,text) to authenticated;
drop policy miembro_gestionar on public.miembros;
create policy miembro_gestionar on public.miembros for all to authenticated
 using (public.administra_entidad(entidad_id))
 with check (public.miembro_admisible(usuario_id,entidad_id,dependencia_id));
drop policy asignacion_ver on public.asignaciones_proceso;
drop policy asignacion_gestionar on public.asignaciones_proceso;
create policy asignacion_ver on public.asignaciones_proceso for select to authenticated
 using (public.asignacion_visible(entidad_id,dependencia_id,usuario_id,radicado));
create policy asignacion_crear on public.asignaciones_proceso for insert to authenticated
 with check (public.asignacion_admisible(usuario_id,entidad_id,dependencia_id,radicado));
create policy asignacion_editar on public.asignaciones_proceso for update to authenticated
 using (public.administra_entidad(entidad_id))
 with check (public.asignacion_admisible(usuario_id,entidad_id,dependencia_id,radicado));
create policy asignacion_eliminar on public.asignaciones_proceso for delete to authenticated using (public.administra_entidad(entidad_id));

-- Vigencia del equipo en el día calendario de Colombia.
create or replace function public.rol_organizacion(org text) returns text
language sql stable security definer set search_path = '' as $$
 select m.rol from public.membresias m where m.organizacion_id=org and m.usuario_id=auth.uid()::text
 and m.revocado_en is null and (m.vence is null or m.vence >= (now() at time zone 'America/Bogota')::date)
$$;
create or replace function public.asignacion_valida(persona text, org text) returns boolean
language sql stable security definer set search_path = '' as $$
 select persona is null or persona=auth.uid()::text or exists (
  select 1 from public.membresias m where m.usuario_id=persona and m.organizacion_id=org
  and m.revocado_en is null and (m.vence is null or m.vence >= (now() at time zone 'America/Bogota')::date)
 )
$$;
commit;
