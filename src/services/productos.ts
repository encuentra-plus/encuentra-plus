import { supabase } from '../lib/supabase';

const CON_VENDEDOR = '*, profiles!products_seller_id_fkey(full_name, zone)';
const literal = (t: string) => t.replace(/[%_\\]/g, '\\$&');

export type Filtros = { q?: string; cat?: string; max?: string; stock?: string; orden?: string };
export type ProductoDatos = { name: string; category_id: number; price: number; stock: number; description: string; image_url?: string };

export const categorias = () => supabase.from('categories').select('*').order('id');
export const recientes = () => supabase.from('products').select(CON_VENDEDOR).order('created_at', { ascending: false }).limit(9);
export function buscar(f: Filtros) {
  let s = supabase.from('products').select(CON_VENDEDOR);
  if (f.q) s = s.ilike('name', `%${literal(f.q)}%`);
  if (f.cat) s = s.eq('category_id', Number(f.cat));
  if (f.max) s = s.lte('price', Number(f.max));
  if (f.stock) s = s.gt('stock', 0);
  const [columna, ascendente] = f.orden === 'barato' ? (['price', true] as const) : f.orden === 'caro' ? (['price', false] as const) : (['created_at', false] as const);
  return s.order(columna, { ascending: ascendente }).limit(60);
}
export const comparables = (texto: string) => supabase.from('products').select(CON_VENDEDOR).ilike('compare_key', `%${literal(texto.toLowerCase())}%`).order('price').limit(200);
export const porId = (id: number) => supabase.from('products').select(CON_VENDEDOR).eq('id', id).maybeSingle();
export const deVendedor = (id: string) => supabase.from('products').select(CON_VENDEDOR).eq('seller_id', id).order('created_at', { ascending: false });
export const historial = (id: number) => supabase.from('price_history').select('price, recorded_at').eq('product_id', id).order('recorded_at');
export const crear = (d: ProductoDatos) => supabase.from('products').insert(d);
export const editar = (id: number, d: ProductoDatos) => supabase.from('products').update(d).eq('id', id);
export const eliminar = (id: number) => supabase.from('products').delete().eq('id', id);
export async function subirFoto(uid: string, file: File) {
  const ruta = `${uid}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
  const { error } = await supabase.storage.from('productos').upload(ruta, file);
  return { error, url: supabase.storage.from('productos').getPublicUrl(ruta).data.publicUrl };
}
