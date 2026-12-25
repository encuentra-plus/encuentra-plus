export type Profile = { id: string; full_name: string; account_type: 'comprador' | 'vendedor' | 'negocio'; zone: string | null; bio: string | null; suspended: boolean };
export type Product = { id: number; seller_id: string; category_id: number; name: string; compare_key: string; description: string | null; price: number; stock: number; image_url: string | null; hidden: boolean; profiles?: { full_name: string; zone: string | null } };
export type Category = { id: number; name: string };
export const soles = (n: number) => `S/ ${Number(n).toFixed(2)}`;
export const fecha = (s: string) => new Date(s).toLocaleDateString('es-PE');
