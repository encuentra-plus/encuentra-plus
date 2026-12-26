import { supabase } from '../lib/supabase';

export const estadisticas = () => supabase.rpc('admin_stats');
export const listar = (tabla: 'profiles' | 'products' | 'posts' | 'reports' | 'campaigns' | 'activity') =>
  supabase.from(tabla).select(tabla === 'profiles' ? '*, businesses(*)' : '*').order('created_at', { ascending: false }).limit(100);
export const suspender = (target: string, value: boolean) => supabase.rpc('admin_suspend', { target, value });
export const ocultar = (kind: 'product' | 'post', target: number, value: boolean) => supabase.rpc('admin_hide', { kind, target, value });
export const resolverReporte = (id: number) => supabase.from('reports').update({ status: 'resuelto' }).eq('id', id);
export const campanasActivas = () => supabase.from('campaigns').select('*').eq('active', true).order('id', { ascending: false }).limit(3);
export const crearCampana = (title: string, body: string) => supabase.from('campaigns').insert({ title, body });
export const activarCampana = (id: number, active: boolean) => supabase.from('campaigns').update({ active }).eq('id', id);
export const borrarCampana = (id: number) => supabase.from('campaigns').delete().eq('id', id);
