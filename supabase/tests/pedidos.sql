-- Se ejecuta después de permisos.sql (solo en PostgreSQL local)
reset role;
update profiles set suspended = false; update products set hidden = false, stock = 4;
set role authenticated;
set test.uid='00000000-0000-0000-0000-00000000000b';
select create_order(1, 2, 'hola') as pedido;
select expect_fail($q$select create_order(1, 99)$q$);
select expect_fail($q$update orders set unit_price = 0$q$);
select expect_fail($q$select set_order_status(1,'aceptado')$q$);
set test.uid='00000000-0000-0000-0000-00000000000c';
select count(*) as tercero_no_ve from orders;
select expect_fail($q$select set_order_status(1,'cancelado')$q$);
set test.uid='00000000-0000-0000-0000-00000000000a';
select set_order_status(1,'aceptado');
select stock as debe_ser_2 from products where id = 1;
select set_order_status(1,'cancelado');
select stock as debe_ser_4 from products where id = 1;
