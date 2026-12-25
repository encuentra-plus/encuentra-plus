import { supabase } from '../lib/supabase';

export const esFavorito = (id: number) => supabase.from('favorites').select('product_id').eq('product_id', id).maybeSingle();
export const favoritos = () => supabase.from('favorites').select('products(*, profiles!products_seller_id_fkey(full_name, zone))');
export const marcarFavorito = (id: number, activo: boolean) => activo
  ? supabase.from('favorites').insert({ product_id: id })
  : supabase.from('favorites').delete().eq('product_id', id);

export const lista = () => supabase.from('list_items').select('*, products(price)').order('id');
export const agregarALista = (label: string, quantity = 1, product_id: number | null = null) => supabase.from('list_items').insert({ label, quantity, product_id });
export const marcarComprado = (id: number, done: boolean) => supabase.from('list_items').update({ done }).eq('id', id);
export const quitarDeLista = (id: number) => supabase.from('list_items').delete().eq('id', id);

export const alertas = () => supabase.from('price_alerts').select('product_id, target, products(name, price)');
export const guardarAlerta = (product_id: number, target: number) => supabase.from('price_alerts').upsert({ product_id, target }, { onConflict: 'user_id,product_id' });
export const borrarAlerta = (product_id: number) => supabase.from('price_alerts').delete().eq('product_id', product_id);

export const avisos = () => supabase.from('notifications').select('*').order('id', { ascending: false }).limit(50);
export const sinLeer = () => supabase.from('notifications').select('id').eq('read', false).limit(100);
export const marcarLeidos = () => supabase.from('notifications').update({ read: true }).eq('read', false);
