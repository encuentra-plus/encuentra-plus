-- Funciones, disparadores, permisos y RLS
create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from admins a join profiles p on p.id=a.user_id where a.user_id=auth.uid() and not p.suspended) $$;
create function is_active() returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id=auth.uid() and not suspended) $$;
create function seller_ok(uid uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists(select 1 from profiles where id=uid and not suspended) $$;

-- Perfil automático al registrarse (solo se aceptan tipos de cuenta normales)
create function on_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare n text := btrim(coalesce(new.raw_user_meta_data->>'full_name',''));
        t text := new.raw_user_meta_data->>'account_type';
begin
  insert into profiles(id, full_name, account_type)
  values (new.id, case when char_length(n) between 2 and 80 then n else 'Usuario' end,
          case when t in ('comprador','vendedor','negocio') then t::account_type else 'comprador' end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function on_new_user();

create function touch_product() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
create trigger touch before update on products for each row execute function touch_product();

create function on_price() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.price = old.price then return new; end if;
  insert into price_history(product_id, price) values (new.id, new.price);
  if tg_op = 'UPDATE' and new.price < old.price and not new.hidden then
    insert into notifications(user_id, body, link)
    select user_id, new.name || ' bajó a S/ ' || new.price, '/producto/' || new.id
    from price_alerts where product_id = new.id and new.price <= target and old.price > target;
  end if;
  return new;
end $$;
create trigger price_changed after insert or update of price on products for each row execute function on_price();

create function on_comment() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(user_id, body, link)
  select u, 'Tienes una nueva respuesta', '/' || case p.kind when 'consulta' then 'consultas' else 'publicaciones' end
  from posts p, lateral (select p.author_id u union select c.author_id from comments c where c.id = new.parent_id) x
  where p.id = new.post_id and u <> new.author_id;
  return new;
end $$;
create trigger commented after insert on comments for each row execute function on_comment();

create function on_message() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(user_id, body, link)
  select case when user_a = new.sender_id then user_b else user_a end, 'Tienes un mensaje nuevo', '/chat/' || id
  from conversations where id = new.conversation_id;
  return new;
end $$;
create trigger messaged after insert on messages for each row execute function on_message();

create function on_campaign() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(user_id, body, link) select id, 'Novedad: ' || new.title, '/' from profiles where not suspended;
  return new;
end $$;
create trigger campaign_created after insert on campaigns for each row when (new.active) execute function on_campaign();

create function log_activity() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into activity(user_id, action, entity, entity_id)
  values (auth.uid(), tg_op, tg_table_name, to_jsonb(new)->>'id');
  return new;
end $$;
create trigger log after insert or update on products for each row execute function log_activity();
create trigger log after insert on posts for each row execute function log_activity();
create trigger log after insert on reports for each row execute function log_activity();

-- Acciones con permisos especiales
create function start_conversation(other uuid) returns bigint language plpgsql security definer set search_path = public as $$
declare cid bigint;
begin
  if not is_active() or other = auth.uid() or not seller_ok(other) then raise exception 'No permitido'; end if;
  insert into conversations(user_a, user_b) values (least(auth.uid(), other), greatest(auth.uid(), other))
  on conflict (user_a, user_b) do update set user_a = excluded.user_a returning id into cid;
  return cid;
end $$;
create function admin_suspend(target uuid, value boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() or target = auth.uid() then raise exception 'No permitido'; end if;
  update profiles set suspended = value where id = target;
end $$;
create function admin_hide(kind text, target bigint, value boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'No permitido'; end if;
  if kind = 'product' then update products set hidden = value where id = target;
  elsif kind = 'post' then update posts set hidden = value where id = target;
  else raise exception 'Tipo no válido'; end if;
end $$;
create function admin_stats() returns json language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'No permitido'; end if;
  return json_build_object('usuarios',(select count(*) from profiles),'productos',(select count(*) from products),
    'agotados',(select count(*) from products where stock=0),'publicaciones',(select count(*) from posts),
    'mensajes',(select count(*) from messages),'reportes pendientes',(select count(*) from reports where status='pendiente'));
end $$;

-- Permisos mínimos: primero se quita todo y luego se concede columna por columna
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function is_admin(), is_active(), seller_ok(uuid) to anon, authenticated;
grant execute on function start_conversation(uuid), admin_suspend(uuid,boolean), admin_hide(text,bigint,boolean), admin_stats() to authenticated;

grant usage on schema public to anon, authenticated;
grant select on profiles, businesses, categories, products, price_history, posts, comments, campaigns to anon, authenticated;
grant select on admins, conversations, messages, favorites, list_items, price_alerts, notifications, reports, activity to authenticated;
grant update (full_name, account_type, zone, bio) on profiles to authenticated;
grant insert (name, description, address, hours, whatsapp), update (name, description, address, hours, whatsapp) on businesses to authenticated;
grant insert (category_id, name, description, price, stock, image_url), update (category_id, name, description, price, stock, image_url), delete on products to authenticated;
grant insert (kind, title, body), delete on posts to authenticated;
grant insert (post_id, parent_id, body), delete on comments to authenticated;
grant insert (conversation_id, body) on messages to authenticated;
grant insert (product_id), delete on favorites to authenticated;
grant insert (product_id, label, quantity), update (quantity, done), delete on list_items to authenticated;
grant insert (product_id, target), update (product_id, target), delete on price_alerts to authenticated;
grant update (read) on notifications to authenticated;
grant insert (target_type, target_id, reason), update (status) on reports to authenticated;
grant insert (title, body, active), update (active), delete on campaigns to authenticated;

do $$ declare t text; begin
  foreach t in array array['profiles','admins','businesses','categories','products','price_history','posts','comments','conversations','messages','favorites','list_items','price_alerts','notifications','reports','campaigns','activity']
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;

create policy ver on profiles for select using (true);
create policy editar on profiles for update using (id = auth.uid() and not suspended) with check (id = auth.uid());
create policy ver on admins for select using (user_id = auth.uid());
create policy ver on businesses for select using (seller_ok(owner_id) or owner_id = auth.uid() or is_admin());
create policy crear on businesses for insert with check (owner_id = auth.uid() and is_active());
create policy editar on businesses for update using (owner_id = auth.uid() and is_active());
create policy ver on categories for select using (true);
create policy ver on products for select using ((not hidden and seller_ok(seller_id)) or seller_id = auth.uid() or is_admin());
create policy crear on products for insert with check (seller_id = auth.uid() and is_active()
  and exists(select 1 from profiles where id = auth.uid() and account_type <> 'comprador'));
create policy editar on products for update using (seller_id = auth.uid() and is_active());
create policy borrar on products for delete using (seller_id = auth.uid() and is_active() and not hidden);
create policy ver on price_history for select using (exists(select 1 from products p where p.id = product_id));
create policy ver on posts for select using ((not hidden and seller_ok(author_id)) or author_id = auth.uid() or is_admin());
create policy crear on posts for insert with check (author_id = auth.uid() and is_active());
create policy borrar on posts for delete using (author_id = auth.uid() and is_active() and not hidden);
create policy ver on comments for select using (exists(select 1 from posts p where p.id = post_id) and (seller_ok(author_id) or is_admin()));
create policy crear on comments for insert with check (author_id = auth.uid() and is_active() and exists(select 1 from posts p where p.id = post_id and not p.hidden));
create policy borrar on comments for delete using ((author_id = auth.uid() and is_active()) or is_admin());
create policy ver on conversations for select using (auth.uid() in (user_a, user_b));
create policy ver on messages for select using (exists(select 1 from conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
create policy crear on messages for insert with check (sender_id = auth.uid() and is_active()
  and exists(select 1 from conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
create policy propio on favorites using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy propio on list_items using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy propio on price_alerts using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy ver on notifications for select using (user_id = auth.uid());
create policy leer on notifications for update using (user_id = auth.uid());
create policy ver on reports for select using (reporter_id = auth.uid() or is_admin());
create policy crear on reports for insert with check (reporter_id = auth.uid() and is_active());
create policy resolver on reports for update using (is_admin());
create policy ver on campaigns for select using (active or is_admin());
create policy crear on campaigns for insert with check (is_admin());
create policy editar on campaigns for update using (is_admin());
create policy borrar on campaigns for delete using (is_admin());
create policy ver on activity for select using (is_admin());
