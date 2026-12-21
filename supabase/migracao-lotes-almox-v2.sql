-- Rode depois de migracao-lotes-almox.sql
-- Acesso único do almoxarifado, sem turno. Senha padrão: almox123
delete from usuarios where perfil='almox';
insert into usuarios(nome,perfil,turno,senha_hash) values('Almoxarifado','almox',null,extensions.crypt('almox123',extensions.gen_salt('bf')));

create or replace function login_almox(p_senha text) returns json language plpgsql security definer set search_path=public as $$
declare u usuarios; t uuid; begin
  select * into u from usuarios where perfil='almox' and senha_hash=extensions.crypt(p_senha,senha_hash) limit 1;
  if not found then raise exception 'Senha incorreta'; end if;
  insert into sessions(perfil,turno) values('almox',null) returning token into t;
  return json_build_object('token',t,'perfil','almox','turno',null,'nome',u.nome); end $$;

create or replace function alm_estado(p_token uuid) returns json language plpgsql security definer set search_path=public as $$
begin perform sess(p_token,array['almox','farinha','lider']);
  return json_build_object(
    'moinhos',(select coalesce(json_agg(nome order by nome),'[]') from moinhos where ativo),
    'usados',(select coalesce(json_agg(x),'[]') from (select distinct moinho,lote from alm_bags where saida_em is not null) x),
    'bags',(select coalesce(json_agg(x order by x.entrada_em),'[]') from (select b.id,b.rua,b.andar,b.pos,b.moinho,b.lote,b.entrada_em,l.saldo from alm_bags b left join alm_lotes l using(moinho,lote) where b.saida_em is null) x)); end $$;
