import { supabase } from '../lib/supabase';

export const pedidos = () => supabase.from('orders')
  .select('*, comprador:profiles!orders_buyer_id_fkey(full_name), vendedor:profiles!orders_seller_id_fkey(full_name)')
  .order('id', { ascending: false }).limit(100);
export const crearPedido = (product: number, qty: number, note: string) => supabase.rpc('create_order', { product, qty, note });
export const cambiarEstado = (order_id: number, new_status: string) => supabase.rpc('set_order_status', { order_id, new_status });
