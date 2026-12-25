\set ON_ERROR_STOP 1
insert into auth.users values ('00000000-0000-0000-0000-00000000000a','{"full_name":"Vende","account_type":"vendedor"}'),
 ('00000000-0000-0000-0000-00000000000b','{"full_name":"Compra","account_type":"admin"}'),
 ('00000000-0000-0000-0000-00000000000c','{"full_name":"Jefa"}');
insert into admins values ('00000000-0000-0000-0000-00000000000c');
create function expect_fail(q text) returns void language plpgsql as $$
begin begin execute q; exception when others then raise notice 'BLOQUEADO ok: %', q; return; end;
raise exception 'DEBIO FALLAR: %', q; end $$;
grant execute on function expect_fail(text) to authenticated;
set role authenticated;
set test.uid='00000000-0000-0000-0000-00000000000a';
insert into products(category_id,name,price,stock) values (1,'Arroz 5 kg',22,4);
set test.uid='00000000-0000-0000-0000-00000000000b';
select account_type as debe_ser_comprador from profiles where id=auth.uid();
insert into price_alerts(product_id,target) values (1,20);
insert into price_alerts(product_id,target) values (1,21) on conflict (user_id,product_id) do update set product_id=excluded.product_id,target=excluded.target;
select expect_fail($q$insert into admins values (auth.uid())$q$);
select expect_fail($q$update profiles set suspended=false$q$);
select expect_fail($q$select admin_stats()$q$);
select expect_fail($q$insert into products(category_id,name,price) values (1,'xx',1)$q$);
update products set price=1; select price as sigue_22 from products;
select start_conversation('00000000-0000-0000-0000-00000000000a');
insert into messages(conversation_id,body) values (1,'hola');
insert into posts(kind,title,body) values ('consulta','Donde hay','arroz?');
insert into comments(post_id,body) values (1,'yo');
insert into reports(target_type,target_id,reason) values ('product','1','precio falso');
set test.uid='00000000-0000-0000-0000-00000000000a';
update products set price=20 where id=1;
select count(*) as historial_2 from price_history;
set test.uid='00000000-0000-0000-0000-00000000000b';
select body from notifications;
set test.uid='00000000-0000-0000-0000-00000000000c';
select count(*) as admin_no_lee_chat from messages;
select admin_stats();
select admin_hide('product',1,true);
select admin_suspend('00000000-0000-0000-0000-00000000000a',true);
set test.uid='00000000-0000-0000-0000-00000000000b';
select count(*) as oculto_0 from products;
