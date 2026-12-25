import { supabase } from '../lib/supabase';

export const publicaciones = (kind: string) => supabase.from('posts').select('*, profiles(full_name), comments(*, profiles(full_name))')
  .eq('kind', kind).order('created_at', { ascending: false }).order('id', { referencedTable: 'comments' }).limit(30);
export const publicar = (kind: string, title: string, body: string) => supabase.from('posts').insert({ kind, title, body });
export const comentar = (post_id: number, parent_id: number | null, body: string) => supabase.from('comments').insert({ post_id, parent_id, body });
export const borrar = (tabla: 'posts' | 'comments', id: number) => supabase.from(tabla).delete().eq('id', id);
export const reportar = (target_type: 'product' | 'post' | 'user', target_id: string, reason: string) =>
  supabase.from('reports').insert({ target_type, target_id, reason });

export const conversaciones = () => supabase.from('conversations')
  .select('id, user_a, a:profiles!conversations_user_a_fkey(full_name), b:profiles!conversations_user_b_fkey(full_name)').order('id', { ascending: false });
export const abrirConversacion = (other: string) => supabase.rpc('start_conversation', { other });
export const mensajes = (id: number) => supabase.from('messages').select('*').eq('conversation_id', id).order('created_at', { ascending: false }).limit(100);
export const enviarMensaje = (conversation_id: number, body: string) => supabase.from('messages').insert({ conversation_id, body });

/** Escucha registros nuevos en vivo. Devuelve la función para dejar de escuchar. */
export function alInsertar(tabla: 'messages' | 'notifications', filtro: string, fn: () => void) {
  const canal = supabase.channel(`${tabla}-${filtro}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: tabla, filter: filtro }, fn).subscribe();
  return () => { supabase.removeChannel(canal); };
}
