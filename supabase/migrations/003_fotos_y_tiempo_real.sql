-- Solo en Supabase: fotos de productos y mensajes en vivo
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos','productos', true, 2097152, array['image/jpeg','image/png','image/webp']);
create policy "subir fotos propias" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_active());
alter publication supabase_realtime add table public.messages, public.notifications;
