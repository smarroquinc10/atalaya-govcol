-- BORRADOR PARA REVISIÓN. No aplicar antes del convenio de tratamiento.
-- El aprovisionamiento de usuarios y membresías se hace por un servicio confiable.
-- Ningún cliente puede elegirse un rol ni reactivar una membresía revocada.
begin;
create table public.terminos_usuario (
  id text primary key,
  usuario_id text not null references public.usuarios(id),
  cartera_id text not null references public.carteras(id),
  datos jsonb not null,
  actualizado_en timestamptz not null default now()
);

create function public.rol_organizacion(org text) returns text
language sql stable security definer set search_path = '' as $$
  select m.rol from public.membresias m
  where m.organizacion_id = org and m.usuario_id = auth.uid()::text
    and m.revocado_en is null and (m.vence is null or m.vence >= current_date)
$$;
revoke all on function public.rol_organizacion(text) from public;
grant execute on function public.rol_organizacion(text) to authenticated;

do $$ declare tabla text; begin
  foreach tabla in array array['usuarios','organizaciones','membresias','casos','carteras',
    'revisiones_usuario','bitacora','terminos_usuario','procesos','fuentes','fuentes_proceso',
    'actuaciones','observaciones','consultas','novedades'] loop
    execute format('alter table public.%I enable row level security', tabla);
    execute format('revoke all on public.%I from anon, authenticated', tabla);
  end loop;
end $$;

grant select on public.usuarios, public.organizaciones, public.membresias, public.casos,
  public.carteras, public.revisiones_usuario, public.bitacora, public.terminos_usuario to authenticated;
grant insert, update on public.carteras, public.revisiones_usuario, public.terminos_usuario to authenticated;
create policy usuario_propio on public.usuarios for select to authenticated
  using (id = auth.uid()::text);
create policy organizacion_miembro on public.organizaciones for select to authenticated
  using (public.rol_organizacion(id) is not null);
create policy membresia_visible on public.membresias for select to authenticated
  using (usuario_id=auth.uid()::text or public.rol_organizacion(organizacion_id) in
    ('administrador','socio','jefe_juridico','administrador_entidad','director_legal','docente_supervisor'));

create policy cartera_visible on public.carteras for select to authenticated using (
  usuario_id=auth.uid()::text or (
    public.rol_organizacion(organizacion_id) is not null and (
      responsable_id=auth.uid()::text or suplente_id=auth.uid()::text or
      public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico') or
      (not reservado and public.rol_organizacion(organizacion_id) in
        ('administrador','administrador_entidad','director_legal','docente_supervisor','auditor','secretario_tecnico'))
    )
  )
);
-- Solo gestores y propietarios independientes escriben carteras por esta vía.
create policy cartera_insertar on public.carteras for insert to authenticated with check (
  (usuario_id=auth.uid()::text and organizacion_id is null and exists
    (select 1 from public.usuarios where id=auth.uid()::text and rol='abogado_independiente')) or
  (usuario_id is null and public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico'))
);
create policy cartera_actualizar on public.carteras for update to authenticated
  using (public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico'))
  with check (public.rol_organizacion(organizacion_id) in ('socio','jefe_juridico'));
create policy caso_visible on public.casos for select to authenticated using (
  exists(select 1 from public.carteras c where c.caso_id=casos.id)
);
create policy terminos_propios on public.terminos_usuario for all to authenticated
  using (usuario_id=auth.uid()::text and exists(select 1 from public.carteras c where c.id=cartera_id))
  with check (usuario_id=auth.uid()::text and exists(select 1 from public.carteras c where c.id=cartera_id));
create policy revision_visible on public.revisiones_usuario for select to authenticated
  using (usuario_id=auth.uid()::text);
-- Las revisiones y su bitácora deberán escribirse atómicamente mediante RPC.
-- Sin política de escritura no se permite eludir la bitácora desde REST.
create policy bitacora_propia on public.bitacora for select to authenticated
  using (usuario_id=auth.uid()::text);
create index procesos_despacho on public.procesos(despacho);
create index procesos_especialidad on public.procesos(especialidad);
create index observaciones_fecha on public.observaciones(fecha_actuacion);
commit;
