import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Estado } from '../components/Estado';
import { useQuery } from '../hooks/useQuery';
import { fecha, soles } from '../lib/types';
import { cambiarEstado, pedidos } from '../services/pedidos';
import { abrirConversacion } from '../services/social';

type Pedido = { id: number; buyer_id: string; seller_id: string; product_id: number | null; product_name: string; unit_price: number; quantity: number; note: string | null; status: string; created_at: string; comprador: { full_name: string } | null; vendedor: { full_name: string } | null };

export default function Pedidos() {
  const { uid } = useAuth();
  const nav = useNavigate();
  const q = useQuery<Pedido[]>(pedidos, [uid]);
  const cambiar = async (id: number, estado: string) => {
    const { error } = await cambiarEstado(id, estado);
    if (error) alert(error.message);
    q.reload();
  };
  const chat = async (otro: string) => {
    const r = await abrirConversacion(otro);
    r.error ? alert(r.error.message) : nav(`/chat/${r.data}`);
  };
  const tarjeta = (p: Pedido, vendo: boolean) => {
    const boton = (texto: string, estado: string) => <button className="btn2" onClick={() => cambiar(p.id, estado)}>{texto}</button>;
    return <div key={p.id} className="caja">
      <h3>{p.quantity} × {p.product_name}</h3>
      <p>{vendo ? `De: ${p.comprador?.full_name}` : `A: ${p.vendedor?.full_name}`} · {fecha(p.created_at)}</p>
      <p><span className="precio">{soles(p.unit_price * p.quantity)}</span> Estado: <b>{p.status}</b></p>
      {p.note && <p>Nota: {p.note}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {vendo && p.status === 'pendiente' && <>{boton('Aceptar', 'aceptado')}{boton('Rechazar', 'rechazado')}</>}
        {vendo && p.status === 'aceptado' && <>{boton('Marcar entregado', 'entregado')}{boton('Cancelar', 'cancelado')}</>}
        {!vendo && p.status === 'pendiente' && boton('Cancelar pedido', 'cancelado')}
        <button className="btn2" onClick={() => chat(vendo ? p.buyer_id : p.seller_id)}>Abrir chat</button>
      </div>
    </div>;
  };
  const recibidos = q.data?.filter(p => p.seller_id === uid) ?? [];
  const hechos = q.data?.filter(p => p.buyer_id === uid) ?? [];
  return <>
    <h1>Pedidos</h1>
    <Estado q={q} />
    <h2>Recibidos</h2>
    {recibidos.length ? recibidos.map(p => tarjeta(p, true)) : <p>No has recibido pedidos.</p>}
    <h2>Mis compras</h2>
    {hechos.length ? hechos.map(p => tarjeta(p, false)) : <p>No has hecho pedidos. <Link className="underline" to="/catalogo">Ver productos</Link></p>}
  </>;
}
