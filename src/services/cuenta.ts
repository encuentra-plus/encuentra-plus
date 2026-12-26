import { supabase } from '../lib/supabase';

export type NegocioDatos = { name: string; description: string; address: string; hours: string; logo_url?: string };
export type PerfilDatos = { full_name: string; account_type: string; zone: string; bio: string };

export const sesionActual = () => supabase.auth.getSession();
export const alCambiarSesion = (fn: (uid: string | null) => void) => {
  const { data } = supabase.auth.onAuthStateChange((_evento, s) => fn(s?.user.id ?? null));
  return () => data.subscription.unsubscribe();
};
export const ingresar = (email: string, password: string) => supabase.auth.signInWithPassword({ email, password });
export const registrar = (email: string, password: string, full_name: string, account_type: string) =>
  supabase.auth.signUp({ email, password, options: { data: { full_name, account_type }, emailRedirectTo: location.origin } });
export const recuperar = (email: string) => supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/nueva-clave` });
export const cambiarClave = (password: string) => supabase.auth.updateUser({ password });
export const salir = () => supabase.auth.signOut();

export const perfil = (id: string) => supabase.from('profiles').select('*').eq('id', id).maybeSingle();
export const esAdmin = (id: string) => supabase.from('admins').select('user_id').eq('user_id', id).maybeSingle();
export const guardarPerfil = (id: string, d: PerfilDatos) => supabase.from('profiles').update(d).eq('id', id);
export const negocio = (owner: string) => supabase.from('businesses').select('*').eq('owner_id', owner).maybeSingle();
export const tiendas = () => supabase.from('businesses').select('*').order('name').limit(200);
export const crearNegocio = (d: NegocioDatos) => supabase.from('businesses').insert(d);
export const editarNegocio = (owner: string, d: NegocioDatos) => supabase.from('businesses').update(d).eq('owner_id', owner);
