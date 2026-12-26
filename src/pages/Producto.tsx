import * as productos from '../services/productos';
import { crearPedido } from '../services/pedidos';
import * as personal from '../services/personal';
import * as social from '../services/social';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth';
import { fecha, soles, type Product } from '../lib/types';
import { Estado } from '../components/Estado';
import { Form } from '../components/Form';
import { useQuery } from '../hooks/useQuery';

function Historial({ datos }: { datos: { price: number; recorded_at: string }[] }) {
  const v = datos.map(d => Number(d.price)), min = Math.min(...v), max = Math.max(...v);
  const pts = v.map((y, i) => [10 + (i * 280) / Math.max(1, v.length - 1), max === min ? 50 : 90 - ((y - min) * 80) / (max - min)]);
  return <div className="caja">
    <svg viewBox="0 0 300 100" role="img" aria-label="Evolución del precio" className="w-full max-w-md">
      <polyline points={pts.join(' ')} fill="none" className="stroke-hoja" strokeWidth="3" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" className="fill-limon" />)}
    </svg>
    {datos.map((d, i) => <p key={i} className="flex justify-between"><span>{fecha(d.recorded_at)}</span><b>{soles(d.price)}</b></p>)}
  </div>;
}

export default function Producto() {
  const id = Number(useParams().id);
  const { uid } = useAuth();
  const nav = useNavigate();
  const [aviso, setAviso] = useState('');
  const q = useQuery<Product>(() => productos.porId(id), [id]);
  const hist = useQuery<{ price: number; recorded_at: string }[]>(() => productos.historial(id), [id]);
  const fav = useQuery<{ product_id: number }>(() => personal.esFavorito(id), [id, uid]);
  const p = q.data;
  if (!p) return <><Estado q={q} />{!q.loading && <p>Este producto no está disponible.</p>}</>;
  const sesion = () => { if (!uid) nav('/ingresar'); return Boolean(uid); };
  const hecho = (e: { message: string } | null, ok: string) => setAviso(e ? e.message : ok);
  return <>
    {p.image_url && <img src={p.image_url} alt={p.name} className="mb-3 max-h-96 w-full rounded-xl object-contain" />}
    <h1>{p.name}</h1>
    <p className="inline-block rounded bg-limon px-3 font-display text-3xl font-extrabold">{soles(p.price)}</p>
    <p className="mt-2">{p.stock > 0 ? `${p.stock} disponibles` : 'Agotado'} · <Link className="underline" to={`/perfil/${p.seller_id}`}>{p.profiles?.full_name}</Link></p>
    <p className="my-2 whitespace-pre-line">{p.description}</p>
    <div className="flex flex-wrap gap-2">
      <button className="btn2" onClick={async () => { if (!sesion()) return;
        const r = await personal.marcarFavorito(id, !fav.data);
        hecho(r.error, fav.data ? 'Quitado de favoritos' : 'Guardado en favoritos'); fav.reload(); }}>{fav.data ? '★ Quitar favorito' : '☆ Favorito'}</button>
      <button className="btn2" onClick={async () => { if (!sesion()) return;
        const r = await personal.agregarALista(p.name, 1, id); hecho(r.error, 'Agregado a tu lista'); }}>Agregar a mi lista</button>
      {p.seller_id !== uid && <button className="btn" onClick={async () => { if (!sesion()) return;
        const r = await social.abrirConversacion(p.seller_id); r.error ? setAviso(r.error.message) : nav(`/chat/${r.data}`); }}>Escribir al vendedor</button>}
    </div>
    <p role="status" className="my-2">{aviso}</p>
    <h2>Historial de precios</h2>
    <Estado q={hist} />
    {hist.data?.length ? <Historial datos={hist.data} /> : null}
    {uid && p.seller_id !== uid && p.stock > 0 && <>
      <h2>Hacer pedido</h2>
      <Form button="Enviar pedido" onSave={async f => {
        const { error } = await crearPedido(id, Number(f.qty), f.note);
        if (!error) nav('/pedidos');
        return error;
      }}>
        <label>Cantidad<input name="qty" type="number" min="1" max={p.stock} step="1" defaultValue="1" required /></label>
        <textarea name="note" maxLength={500} placeholder="Nota: color, hora de recojo, etc." />
        <p className="text-sm">El pago y la entrega se coordinan por el chat. Aquí no se cobra.</p>
      </Form>
    </>}
    {uid && <>
      <h2>Alerta de precio</h2>
      <Form button="Avisarme" onSave={async d => (await personal.guardarAlerta(id, Number(d.target))).error}>
        <input name="target" type="number" step="0.01" min="0.01" required placeholder="Avisarme si baja a (S/)" />
      </Form>
      <h2>Reportar</h2>
      <Form button="Enviar reporte" onSave={async d => (await social.reportar('product', String(id), d.reason)).error}>
        <textarea name="reason" required minLength={5} maxLength={500} placeholder="¿Qué pasa con este producto?" />
      </Form>
    </>}
  </>;
}
