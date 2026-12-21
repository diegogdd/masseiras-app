-- Controle de lote de farinha (rode uma vez no SQL Editor do Supabase)
alter table usuarios drop constraint if exists usuarios_perfil_check;
alter table usuarios add constraint usuarios_perfil_check check(perfil in('operador','lider','admin','farinha','transpaleteira','gestor','almox'));
-- pos 1 = fundo do drive, pos 6 = frente
create table if not exists alm_bags(id serial primary key, rua int not null check(rua between 1 and 13), andar int not null check(andar between 1 and 3), pos int not null check(pos between 1 and 6), moinho text not null, lote text not null, entrada_em timestamptz not null default now(), saida_em timestamptz, turno_saida text);
create unique index if not exists alm_bags_vaga on alm_bags(rua,andar,pos) where saida_em is null;
create table if not exists alm_lotes(moinho text, lote text, saldo boolean not null, turno text, informado_em timestamptz not null default now(), primary key(moinho,lote));
alter table alm_bags enable row level security; alter table alm_lotes enable row level security;

-- AJUSTE AQUI os horários de turno, se forem outros
create or replace function alm_turno(t timestamptz) returns text language sql stable as $$
  select case when h>='05:30' and h<'13:45' then '1º turno' when h>='13:45' and h<'21:55' then '2º turno' else '3º turno' end
  from (select (t at time zone 'America/Sao_Paulo')::time h) x $$;

create or replace function alm_estado(p_token uuid) returns json language plpgsql security definer set search_path=public as $$
begin perform sess(p_token,array['almox','farinha','lider']);
  return json_build_object(
    'moinhos',(select coalesce(json_agg(nome order by nome),'[]') from moinhos where ativo),
    'bags',(select coalesce(json_agg(x order by x.entrada_em),'[]') from (select b.id,b.rua,b.andar,b.pos,b.moinho,b.lote,b.entrada_em,l.saldo from alm_bags b left join alm_lotes l using(moinho,lote) where b.saida_em is null) x)); end $$;

create or replace function alm_entrar(p_token uuid, p_rua int, p_andar int, p_moinho text, p_lote text) returns void language plpgsql security definer set search_path=public as $$
declare n int; begin perform sess(p_token,array['almox']);
  if coalesce(trim(p_lote),'')='' or coalesce(p_moinho,'')='' then raise exception 'Informe moinho e lote'; end if;
  perform pg_advisory_xact_lock(7700, p_rua*10+p_andar);
  select coalesce(max(pos),0)+1 into n from alm_bags where rua=p_rua and andar=p_andar and saida_em is null;
  if n>6 then raise exception 'Este andar está cheio'; end if;
  insert into alm_bags(rua,andar,pos,moinho,lote) values(p_rua,p_andar,n,p_moinho,upper(trim(p_lote))); end $$;

-- p_excluir: o almox apaga um cadastro errado; senão é retirada pela ponte
create or replace function alm_sair(p_token uuid, p_id int, p_excluir boolean default false) returns void language plpgsql security definer set search_path=public as $$
declare b alm_bags; begin perform sess(p_token,array[case when p_excluir then 'almox' else 'farinha' end]);
  select * into b from alm_bags where id=p_id and saida_em is null;
  if not found then raise exception 'Este bag já saiu'; end if;
  perform pg_advisory_xact_lock(7700, b.rua*10+b.andar);
  if exists(select 1 from alm_bags where rua=b.rua and andar=b.andar and saida_em is null and pos>b.pos) then raise exception 'Há bag na frente: retire primeiro o da frente'; end if;
  if p_excluir then delete from alm_bags where id=p_id; return; end if;
  if not exists(select 1 from alm_lotes where moinho=b.moinho and lote=b.lote and saldo) then raise exception 'Lote sem liberação do líder'; end if;
  update alm_bags set saida_em=now(), turno_saida=alm_turno(now()) where id=p_id and saida_em is null; end $$;

create or replace function alm_saldo(p_token uuid, p_moinho text, p_lote text, p_saldo boolean) returns void language plpgsql security definer set search_path=public as $$
declare s sessions; begin s:=sess(p_token,array['lider']);
  if s.turno not in('1º turno','2º turno') then raise exception 'Somente líder do 1º ou 2º turno informa saldo'; end if;
  insert into alm_lotes(moinho,lote,saldo,turno) values(p_moinho,p_lote,p_saldo,s.turno)
  on conflict(moinho,lote) do update set saldo=p_saldo, turno=s.turno, informado_em=now(); end $$;

create or replace function alm_consumo(p_token uuid, p_data date) returns json language plpgsql security definer set search_path=public as $$
declare s sessions; begin s:=sess(p_token,array['lider']);
  return (select coalesce(json_agg(x order by x.saida_em desc),'[]') from (select rua,andar,moinho,lote,saida_em from alm_bags where turno_saida=s.turno and data_producao(s.turno,saida_em)=coalesce(p_data,data_producao(s.turno))) x); end $$;
