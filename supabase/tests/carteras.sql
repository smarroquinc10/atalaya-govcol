-- Datos ficticios; ejecutar en una base desechable con las migraciones de cuentas.
insert into public.usuarios(id,nombre,correo,rol) values
 ('00000000-0000-0000-0000-000000000001','Persona ficticia uno','uno@example.com','abogado_independiente'),
 ('00000000-0000-0000-0000-000000000002','Persona ficticia dos','dos@example.com','abogado_independiente');
insert into public.casos values ('caso-ajeno','Caso ficticio ajeno'),('caso-propio','Caso ficticio propio');
insert into public.procesos(id,radicado,despacho,jurisdiccion,especialidad,alias)
 select i,'0000000000002099'||lpad(i::text,5,'0')||'00','Despacho ficticio','civil','civil','Ejemplo' from generate_series(1,4) i;
insert into public.carteras(id,proceso_id,usuario_id,caso_id,instancia,reservado) values
 ('ajena',1,'00000000-0000-0000-0000-000000000002','caso-ajeno','primera',false),
 ('propia',2,'00000000-0000-0000-0000-000000000001','caso-propio','primera',false);
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$ begin
 if exists(select 1 from public.casos where id='caso-ajeno') then raise exception 'Caso ajeno visible'; end if;
 begin
  insert into public.carteras(id,proceso_id,usuario_id,caso_id,instancia,reservado) values
   ('ataque',3,auth.uid()::text,'caso-ajeno','primera',false);
  raise exception 'Se permitió asociar un caso ajeno';
 exception when insufficient_privilege then null;
 end;
 begin
  insert into public.carteras(id,proceso_id,usuario_id,responsable_id,instancia,reservado) values
   ('responsable-ajeno',3,auth.uid()::text,'00000000-0000-0000-0000-000000000002','primera',false);
  raise exception 'Se permitió asignar un responsable ajeno';
 exception when insufficient_privilege then null;
 end;
 insert into public.carteras(id,proceso_id,usuario_id,caso_id,responsable_id,instancia,reservado) values
  ('permitida',3,auth.uid()::text,'caso-propio',auth.uid()::text,'primera',false);
 if not exists(select 1 from public.carteras where id='permitida') then raise exception 'No se guardó la cartera propia'; end if;
end $$;
reset role;
-- Un gestor solo asigna miembros activos de su organización, también al actualizar.
insert into public.organizaciones values ('org-propia','Organización ficticia','firma'),('org-ajena','Otra organización ficticia','firma');
insert into public.usuarios(id,nombre,correo,rol) values
 ('00000000-0000-0000-0000-000000000003','Gestor ficticio','gestor@example.com','socio'),
 ('00000000-0000-0000-0000-000000000004','Miembro ficticio','miembro@example.com','asociado'),
 ('00000000-0000-0000-0000-000000000005','Miembro vencido','vencido@example.com','asociado');
insert into public.membresias(id,organizacion_id,usuario_id,rol,vence) values
 ('gestor','org-propia','00000000-0000-0000-0000-000000000003','socio',null),
 ('activo','org-propia','00000000-0000-0000-0000-000000000004','asociado',null),
 ('vencido','org-propia','00000000-0000-0000-0000-000000000005','asociado',current_date-1);
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$ begin
 insert into public.carteras(id,proceso_id,organizacion_id,responsable_id,instancia,reservado) values
  ('equipo',4,'org-propia','00000000-0000-0000-0000-000000000004','primera',false);
 begin
  update public.carteras set suplente_id='00000000-0000-0000-0000-000000000005' where id='equipo';
  raise exception 'Se permitió asignar un miembro vencido';
 exception when insufficient_privilege then null;
 end;
 begin
  update public.carteras set responsable_id='00000000-0000-0000-0000-000000000002' where id='equipo';
  raise exception 'Se permitió asignar una persona de otra organización';
 exception when insufficient_privilege then null;
 end;
 begin
  update public.carteras set caso_id='caso-ajeno' where id='equipo';
  raise exception 'Se permitió cambiar a caso ajeno';
 exception when insufficient_privilege then null;
 end;
 if not exists(select 1 from public.carteras where id='equipo' and suplente_id is null) then raise exception 'Asignación activa perdida'; end if;
end $$;
reset role;

-- El propietario es inmutable incluso para quien puede modificar ambos espacios.
reset role;
do $$
declare rechazado boolean;
begin
 rechazado := false;
 begin
  update public.carteras set usuario_id='00000000-0000-0000-0000-000000000003', organizacion_id=null where id='equipo';
 exception when raise_exception then rechazado := true;
 end;
 if not rechazado then raise exception 'Se permitió reasignar usuario_id'; end if;
 rechazado := false;
 begin
  update public.carteras set organizacion_id='org-ajena' where id='equipo';
 exception when raise_exception then rechazado := true;
 end;
 if not rechazado then raise exception 'Se permitió reasignar organizacion_id'; end if;
 if not exists(select 1 from public.carteras where id='equipo' and usuario_id is null and organizacion_id='org-propia') then
  raise exception 'El propietario original no se conservó';
 end if;
end $$;
