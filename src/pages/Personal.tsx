import * as personal from '../services/personal';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { fecha, soles, type Product } from '../lib/types';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { Productos } from '../components/Productos';
import { useQuery } from '../hooks/useQuery';

export function Favoritos() {
  const { uid } = useAuth();
  const q = useQuery<{ products: Product | null }[]>(personal.favoritos, [uid]);
  const items = q.data?.flatMap(f => (f.products ? [f.products] : [])) ?? [];
  return <><h1>Favoritos</h1><Estado q={q} vacio="Aún no guardas productos." /><Productos items={items} /></>;
}

type Item = { id: number; label: string; quantity: number; done: boolean; products: { price: number } | null };
export function Lista() {
  const { uid } = useAuth();
  const q = useQuery<Item[]>(personal.lista, [uid]);
  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; error ? alert(error.message) : q.reload(); };
  const total = q.data?.filter(i => !i.done).reduce((s, i) => s + Number(i.products?.price ?? 0) * i.quantity, 0) ?? 0;
  return <>
    <h1>Lista de compras</h1>
    <Form button="Agregar" onSave={async d => { const { error } = await personal.agregarALista(d.label, Number(d.quantity)); if (!error) q.reload(); return error; }}>
      <input name="label" required maxLength={100} placeholder="Qué necesitas" />
      <input name="quantity" type="number" min="1" step="1" defaultValue="1" aria-label="Cantidad" required />
    </Form>
    <Estado q={q} vacio="Tu lista está vacía." />
    {q.data?.map(i => <div key={i.id} className="caja flex items-center gap-3">
      <input type="checkbox" checked={i.done} aria-label={`Comprado: ${i.label}`} onChange={() => run(personal.marcarComprado(i.id, !i.done))} />
      <span className={`flex-1 ${i.done ? 'line-through' : ''}`}>{i.quantity} × {i.label}{i.products && ` · ${soles(i.products.price)} c/u`}</span>
      <button className="btn2" onClick={() => run(personal.quitarDeLista(i.id))}>Quitar</button>
    </div>)}
    <p><b>Total estimado pendiente: {soles(total)}</b></p>
  </>;
}

type Alerta = { product_id: number; target: number; products: { name: string; price: number } | null };
export function Alertas() {
  const { uid } = useAuth();
  const q = useQuery<Alerta[]>(personal.alertas, [uid]);
  return <>
    <h1>Alertas de precios</h1>
    <Estado q={q} vacio="Crea una alerta desde la página de un producto." />
    {q.data?.map(a => <div key={a.product_id} className="caja">
      <Link to={`/producto/${a.product_id}`}><h3>{a.products?.name ?? 'Producto no disponible'}</h3></Link>
      <p>Avisar a {soles(a.target)}{a.products && ` · hoy ${soles(a.products.price)}`}{a.products && Number(a.products.price) <= Number(a.target) && ' · ya cumple tu precio'}</p>
      <button className="btn2" onClick={async () => { const { error } = await personal.borrarAlerta(a.product_id); error ? alert(error.message) : q.reload(); }}>Eliminar</button>
    </div>)}
  </>;
}

type Aviso = { id: number; body: string; link: string | null; read: boolean; created_at: string };
export function Avisos() {
  const { uid } = useAuth();
  const q = useQuery<Aviso[]>(personal.avisos, [uid]);
  return <>
    <h1>Notificaciones</h1>
    <button className="btn2 mb-3" onClick={async () => { await personal.marcarLeidos(); q.reload(); }}>Marcar todo como leído</button>
    <Estado q={q} vacio="No tienes notificaciones." />
    {q.data?.map(n => <Link key={n.id} to={n.link ?? '/'} className={`caja block ${n.read ? 'opacity-70' : 'border-l-8 border-l-limon'}`}>{n.body}<small className="block">{fecha(n.created_at)}</small></Link>)}
  </>;
}
