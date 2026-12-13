-- Versión correctiva: no modifica la migración ya revisada.
begin;
create or replace function public.caso_asociable(caso text) returns boolean
language sql stable security definer set search_path = '' as $$
 select caso is null or exists (
  select 1 from public.carteras c where c.caso_id=caso and
   (c.usuario_id=auth.uid()::text or public.rol_organizacion(c.organizacion_id) in ('socio','jefe_juridico'))
 );
$$;
create or replace function public.asignacion_valida(persona text, org text) returns boolean
language sql stable security definer set search_path = '' as $$
 select persona is null or persona=auth.uid()::text or exists (
  select 1 from public.membresias m where m.usuario_id=persona and m.organizacion_id=org
   and m.revocado_en is null and (m.vence is null or m.vence>=current_date)
 );
$$;
revoke all on function public.caso_asociable(text),public.asignacion_valida(text,text) from public;
grant execute on function public.caso_asociable(text),public.asignacion_valida(text,text) to authenticated;
drop policy if exists cartera_insertar on public.carteras;
create policy cartera_insertar on public.carteras for insert to authenticated with check (
 ((usuario_id=auth.uid()::text and organizacion_id is null and exists
   (select 1 from public.usuarios where id=auth.uid()::text and rol='abogado_independiente')) or
  (usuario_id is null and public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico')))
 and public.caso_asociable(caso_id)
 and public.asignacion_valida(responsable_id,organizacion_id)
 and public.asignacion_valida(suplente_id,organizacion_id)
);
drop policy if exists cartera_actualizar on public.carteras;
create policy cartera_actualizar on public.carteras for update to authenticated
 using (public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico'))
 with check (usuario_id is null and public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico')
  and public.caso_asociable(caso_id)
  and public.asignacion_valida(responsable_id,organizacion_id)
  and public.asignacion_valida(suplente_id,organizacion_id));
drop policy if exists caso_visible on public.casos;
create policy caso_visible on public.casos for select to authenticated using (
 exists(select 1 from public.carteras c where c.caso_id=casos.id
  and (c.usuario_id=auth.uid()::text or public.rol_organizacion(c.organizacion_id) is not null))
);
create or replace function public.conservar_propietario_cartera() returns trigger
language plpgsql set search_path = '' as $$
begin
 if new.usuario_id is distinct from old.usuario_id
    or new.organizacion_id is distinct from old.organizacion_id then
  raise exception 'No se puede cambiar el propietario de una cartera';
 end if;
 return new;
end;
$$;
drop trigger if exists conservar_propietario on public.carteras;
create trigger conservar_propietario before update on public.carteras
 for each row execute function public.conservar_propietario_cartera();
commit;
