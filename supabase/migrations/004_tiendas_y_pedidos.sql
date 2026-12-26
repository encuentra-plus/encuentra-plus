-- Logo de tienda, pedidos dentro de la web y sin WhatsApp público
alter table businesses drop column whatsapp;
alter table businesses add column logo_url text check (logo_url ~ '^https://');
grant insert (logo_url), update (logo_url) on businesses to authenticated;

create table orders (
  id bigint generated always as identity primary key,
  buyer_id uuid not null references profiles on delete cascade,
  seller_id uuid not null references profiles on delete cascade,
  product_id bigint references products on delete set null,
  product_name text not null,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity between 1 and 1000),
  note text check (char_length(note) <= 500),
  status text not null default 'pendiente' check (status in ('pendiente','aceptado','rechazado','entregado','cancelado')),
  created_at timestamptz not null default now()
);
create index on orders (seller_id, created_at desc);
create index on orders (buyer_id, created_at desc);
alter table orders enable row level security;
revoke all on orders from anon, authenticated;
grant select on orders to authenticated;
create policy ver on orders for select using (auth.uid() in (buyer_id, seller_id));

-- El precio y el vendedor los pone la base de datos, no el comprador
create function create_order(product bigint, qty integer, note text default null) returns bigint
language plpgsql security definer set search_path = public as $$
declare p products; oid bigint;
begin
  select * into p from products where id = product and not hidden;
  if p.id is null or not is_active() or not seller_ok(p.seller_id) or p.seller_id = auth.uid() then raise exception 'No permitido'; end if;
  if qty is null or qty < 1 or qty > p.stock then raise exception 'No hay stock suficiente'; end if;
  insert into orders(buyer_id, seller_id, product_id, product_name, unit_price, quantity, note)
  values (auth.uid(), p.seller_id, p.id, p.name, p.price, qty, nullif(btrim(note),'')) returning id into oid;
  insert into notifications(user_id, body, link) values (p.seller_id, 'Nuevo pedido: ' || qty || ' × ' || p.name, '/pedidos');
  return oid;
end $$;

create function set_order_status(order_id bigint, new_status text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders; vende boolean;
begin
  select * into o from orders where id = order_id for update;
  if o.id is null or not is_active() or auth.uid() is null or auth.uid() not in (o.buyer_id, o.seller_id) then raise exception 'No permitido'; end if;
  vende := auth.uid() = o.seller_id;
  if not coalesce((vende and o.status = 'pendiente' and new_status in ('aceptado','rechazado'))
      or (vende and o.status = 'aceptado' and new_status in ('entregado','cancelado'))
      or (not vende and o.status = 'pendiente' and new_status = 'cancelado'), false) then
    raise exception 'Cambio no permitido';
  end if;
  if new_status = 'aceptado' then
    update products set stock = stock - o.quantity where id = o.product_id and stock >= o.quantity;
    if not found then raise exception 'No hay stock suficiente'; end if;
  elsif new_status = 'cancelado' and o.status = 'aceptado' then
    update products set stock = stock + o.quantity where id = o.product_id;
  end if;
  update orders set status = new_status where id = o.id;
  insert into notifications(user_id, body, link)
  values (case when vende then o.buyer_id else o.seller_id end, 'Pedido de ' || o.product_name || ': ' || new_status, '/pedidos');
end $$;
revoke execute on function create_order(bigint,integer,text), set_order_status(bigint,text) from public, anon;
grant execute on function create_order(bigint,integer,text), set_order_status(bigint,text) to authenticated;
